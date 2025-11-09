
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any

from celery.utils.log import get_task_logger
from pymongo import UpdateOne

from app.core.celery_app import celery_app
from app.db.database import get_database
from app.services.integrations import get_integration_service
from app.models.integration import IntegrationProvider

logger = get_task_logger(__name__)

# Default sync windows for different providers (in days)
DEFAULT_SYNC_WINDOWS = {
    IntegrationProvider.GMAIL: 7,
    IntegrationProvider.GOOGLE_CALENDAR: 30,
    IntegrationProvider.NOTION: 30,
    IntegrationProvider.SLACK: 7,
}

@celery_app.task(bind=True, max_retries=3, default_retry_delay=300)
async def sync_all_integrations(self, provider: Optional[str] = None, user_id: Optional[str] = None):
    """
    Sync data from all connected integrations.
    
    Args:
        provider: Optional provider name to sync (e.g., 'gmail', 'notion')
        user_id: Optional user ID to sync for a specific user
    """
    try:
        db = await get_database()
        
        # Build query for active integrations
        query = {"status": "connected"}
        if provider:
            query["provider"] = provider
        if user_id:
            query["user_id"] = user_id
        
        # Get all active integrations
        integrations = db["integrations"].find(query)
        
        tasks = []
        async for integration in integrations:
            # Skip if this integration was synced recently (within the last 30 minutes)
            last_sync = integration.get("last_sync")
            if last_sync and (datetime.utcnow() - last_sync) < timedelta(minutes=30):
                logger.debug(f"Skipping recently synced integration: {integration['_id']}")
                continue
            
            # Queue a sync task for this integration
            tasks.append(
                sync_integration.apply_async(
                    args=[str(integration["_id"])],
                    queue=f"sync_{integration['provider']}"  # Dedicated queue per provider
                )
            )
        
        return {
            "status": "queued",
            "tasks_queued": len(tasks),
            "provider": provider,
            "user_id": user_id
        }
        
    except Exception as e:
        logger.error(f"Error in sync_all_integrations: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=300 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3, default_retry_delay=300)
async def sync_integration(self, integration_id: str, full_sync: bool = False):
    """
    Sync data for a single integration.
    
    Args:
        integration_id: The ID of the integration to sync
        full_sync: If True, perform a full sync instead of an incremental one
    """
    try:
        db = await get_database()
        
        # Get the integration
        integration = await db["integrations"].find_one({"_id": integration_id})
        if not integration:
            logger.error(f"Integration not found: {integration_id}")
            return {"status": "error", "message": "Integration not found"}
        
        # Get the appropriate service for this integration
        service = get_integration_service(integration["provider"])
        if not service:
            logger.error(f"No service found for provider: {integration['provider']}")
            return {"status": "error", "message": "Unsupported provider"}
        
        # Calculate sync window
        sync_window_days = DEFAULT_SYNC_WINDOWS.get(
            integration["provider"],
            7  # Default to 7 days
        )
        
        sync_window = {
            "start": datetime.utcnow() - timedelta(days=sync_window_days),
            "end": datetime.utcnow()
        }
        
        # Update the last sync attempt time
        await db["integrations"].update_one(
            {"_id": integration_id},
            {"$set": {"last_sync_attempt": datetime.utcnow()}}
        )
        
        try:
            # Sync data from the integration
            result = await service.sync_data(
                user_id=integration["user_id"],
                integration=integration,
                sync_window=sync_window,
                full_sync=full_sync
            )
            
            # Update the last successful sync time
            await db["integrations"].update_one(
                {"_id": integration_id},
                {
                    "$set": {
                        "last_sync": datetime.utcnow(),
                        "sync_status": "success",
                        "sync_error": None,
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            
            logger.info(
                f"Successfully synced {integration['provider']} integration: "
                f"{result.get('items_processed', 0)} items processed"
            )
            
            return {
                "status": "success",
                "integration_id": str(integration_id),
                "provider": integration["provider"],
                "user_id": integration["user_id"],
                **result
            }
            
        except Exception as sync_error:
            logger.error(
                f"Error syncing {integration['provider']} integration: {str(sync_error)}",
                exc_info=True
            )
            
            # Update the sync error
            await db["integrations"].update_one(
                {"_id": integration_id},
                {
                    "$set": {
                        "sync_status": "error",
                        "sync_error": str(sync_error),
                        "updated_at": datetime.utcnow()
                    },
                    "$inc": {"sync_retry_count": 1}
                }
            )
            
            # If we've retried too many times, mark as needing attention
            if self.request.retries >= self.max_retries:
                await db["integrations"].update_one(
                    {"_id": integration_id},
                    {"$set": {"needs_attention": True}}
                )
            
            raise  # This will trigger a retry
            
    except Exception as e:
        logger.error(f"Error in sync_integration: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=300 * (self.request.retries + 1))

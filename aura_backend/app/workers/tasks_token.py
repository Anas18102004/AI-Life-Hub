
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any

from celery.utils.log import get_task_logger
from pymongo import UpdateOne

from app.core.celery_app import celery_app
from app.db.database import get_database
from app.services.integrations import refresh_provider_token

logger = get_task_logger(__name__)

@celery_app.task(bind=True, max_retries=3, default_retry_delay=60)
async def refresh_expiring_tokens(self):
    """
    Refresh OAuth tokens that are about to expire.
    
    This task runs every 15 minutes and refreshes tokens that will expire
    within the next 20 minutes.
    """
    try:
        db = await get_database()
        now = datetime.utcnow()
        
        # Find integrations with tokens expiring soon
        expiring = db["integrations"].find({
            "expires_at": {"$lt": now + timedelta(minutes=20)},
            "status": "connected",
            "refresh_token": {"$exists": True, "$ne": None}
        })
        
        updates = []
        async for integration in expiring:
            try:
                # Attempt to refresh the token
                updated_integration = await refresh_provider_token(integration)
                
                # Schedule update
                updates.append(UpdateOne(
                    {"_id": integration["_id"]},
                    {"$set": {
                        "access_token": updated_integration["access_token"],
                        "refresh_token": updated_integration.get("refresh_token"),
                        "expires_at": updated_integration["expires_at"],
                        "updated_at": datetime.utcnow()
                    }}
                ))
                
                logger.info(f"Refreshed token for {integration['provider']} integration: {integration['_id']}")
                
            except Exception as e:
                logger.error(
                    f"Failed to refresh token for integration {integration['_id']}: {str(e)}",
                    exc_info=True
                )
                
                # Mark as needing reauthentication
                updates.append(UpdateOne(
                    {"_id": integration["_id"]},
                    {"$set": {
                        "status": "reauth_required",
                        "last_error": str(e),
                        "updated_at": datetime.utcnow()
                    }}
                ))
        
        # Batch update all integrations
        if updates:
            await db["integrations"].bulk_write(updates, ordered=False)
            
        return {"status": "success", "updated": len(updates)}
        
    except Exception as e:
        logger.error(f"Error in refresh_expiring_tokens: {str(e)}", exc_info=True)
        # Retry with exponential backoff
        raise self.retry(exc=e, countdown=60 * self.request.retries)

@celery_app.task(bind=True, max_retries=3)
async def revoke_token(self, integration_id: str):
    """
    Revoke an OAuth token and mark the integration as disconnected.
    
    Args:
        integration_id: The ID of the integration to revoke
    """
    try:
        db = await get_database()
        integration = await db["integrations"].find_one({"_id": integration_id})
        
        if not integration:
            logger.error(f"Integration not found: {integration_id}")
            return {"status": "error", "message": "Integration not found"}
        
        # Call the provider's revoke endpoint if available
        try:
            # This would call the appropriate OAuth provider's revoke endpoint
            # await revoke_provider_token(integration)
            pass
        except Exception as e:
            logger.warning(f"Failed to revoke token with provider: {str(e)}")
        
        # Mark as disconnected
        await db["integrations"].update_one(
            {"_id": integration_id},
            {"$set": {
                "status": "disconnected",
                "disconnected_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }}
        )
        
        logger.info(f"Revoked token for integration: {integration_id}")
        return {"status": "success", "integration_id": str(integration_id)}
        
    except Exception as e:
        logger.error(f"Error in revoke_token: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=60 * self.request.retries)

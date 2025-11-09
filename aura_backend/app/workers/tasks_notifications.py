"""
Background tasks for sending notifications to users.
"""
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Union

from celery.utils.log import get_task_logger
from pymongo import UpdateOne

from app.core.celery_app import celery_app
from app.db.database import get_database
from app.services.push_service import push_service
from app.core.config import settings

logger = get_task_logger(__name__)

@celery_app.task(bind=True, max_retries=3)
async def send_notification(
    self,
    user_id: str,
    title: str,
    message: str,
    notification_type: str = "info",
    data: Optional[Dict[str, Any]] = None,
    priority: str = "normal",
    ttl_seconds: int = 86400,  # 24 hours
    require_interaction: bool = False
):
    """
    Send a notification to a user across all their devices.
    
    Args:
        user_id: The ID of the user to notify
        title: Notification title
        message: Notification message
        notification_type: Type of notification (e.g., 'info', 'alert', 'reminder')
        data: Additional data to include with the notification
        priority: Notification priority ('normal' or 'high')
        ttl_seconds: Time to live for the notification in seconds
        require_interaction: Whether the notification requires user interaction
    """
    try:
        db = await get_database()
        
        # Get user's devices with push tokens
        devices = await db["devices"].find({
            "user_id": user_id,
            "push_token": {"$exists": True, "$ne": None}
        }).to_list(None)
        
        if not devices:
            logger.warning(f"No devices found with push tokens for user: {user_id}")
            return {"status": "skipped", "reason": "No devices with push tokens"}
        
        # Create notification record
        notification = {
            "user_id": user_id,
            "type": notification_type,
            "title": title,
            "message": message,
            "data": data or {},
            "status": "pending",
            "priority": priority,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Save notification to database
        result = await db["notifications"].insert_one(notification)
        notification_id = str(result.inserted_id)
        
        # Prepare push notification payload
        payload = {
            "notification_id": notification_id,
            "type": notification_type,
            "title": title,
            "body": message,
            "data": data or {},
            "priority": priority,
            "require_interaction": require_interaction
        }
        
        # Send to each device
        sent_count = 0
        for device in devices:
            try:
                push_result = await push_service.send_notification(
                    target_device_id=device["push_token"],
                    title=title,
                    body=message,
                    payload=payload,
                    priority=priority,
                    ttl_seconds=ttl_seconds
                )
                
                if push_result.get("success"):
                    sent_count += 1
                
                # Update notification status for this device
                await db["notifications"].update_one(
                    {"_id": result.inserted_id},
                    {
                        "$push": {
                            "delivery_attempts": {
                                "device_id": device["device_id"],
                                "status": "sent" if push_result.get("success") else "failed",
                                "error": push_result.get("error"),
                                "timestamp": datetime.utcnow()
                            }
                        },
                        "$set": {
                            "status": "sent" if sent_count > 0 else "failed",
                            "updated_at": datetime.utcnow()
                        }
                    }
                )
                
            except Exception as e:
                logger.error(
                    f"Error sending notification to device {device['device_id']}: {str(e)}",
                    exc_info=True
                )
        
        logger.info(f"Sent notification to {sent_count}/{len(devices)} devices for user {user_id}")
        
        return {
            "status": "success" if sent_count > 0 else "partial",
            "notification_id": notification_id,
            "sent_count": sent_count,
            "total_devices": len(devices)
        }
        
    except Exception as e:
        logger.error(f"Error in send_notification: {str(e)}", exc_info=True)
        
        # Update notification status if it was created
        if 'notification_id' in locals():
            await db["notifications"].update_one(
                {"_id": result.inserted_id},
                {
                    "$set": {
                        "status": "failed",
                        "error": str(e),
                        "updated_at": datetime.utcnow()
                    }
                }
            )
        
        raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3)
async def send_reminder(
    self,
    user_id: str,
    reminder_id: str,
    title: str,
    message: str,
    scheduled_time: datetime,
    data: Optional[Dict[str, Any]] = None
):
    """
    Send a scheduled reminder to a user.
    
    Args:
        user_id: The ID of the user to remind
        reminder_id: Unique ID for the reminder
        title: Reminder title
        message: Reminder message
        scheduled_time: When to send the reminder
        data: Additional data to include with the reminder
    """
    try:
        db = await get_database()
        
        # Check if reminder was already sent or cancelled
        existing = await db["reminders"].find_one({"_id": reminder_id})
        
        if existing:
            if existing.get("status") in ["sent", "cancelled"]:
                logger.info(f"Reminder {reminder_id} already {existing['status']}")
                return {
                    "status": existing["status"],
                    "reminder_id": reminder_id,
                    "reason": f"Reminder already {existing['status']}"
                }
        
        # Create or update reminder record
        reminder = {
            "_id": reminder_id,
            "user_id": user_id,
            "title": title,
            "message": message,
            "scheduled_time": scheduled_time,
            "data": data or {},
            "status": "pending",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        await db["reminders"].update_one(
            {"_id": reminder_id},
            {"$set": reminder},
            upsert=True
        )
        
        # If the scheduled time is in the future, schedule the notification
        now = datetime.utcnow()
        if scheduled_time > now:
            # Calculate delay in seconds
            delay = (scheduled_time - now).total_seconds()
            
            # Schedule the notification
            send_notification.apply_async(
                args=[user_id, title, message],
                kwargs={
                    "notification_type": "reminder",
                    "data": {"reminder_id": reminder_id, **(data or {})}
                },
                countdown=delay,
                queue="notifications"
            )
            
            logger.info(f"Scheduled reminder {reminder_id} for {scheduled_time}")
            
            return {
                "status": "scheduled",
                "reminder_id": reminder_id,
                "scheduled_time": scheduled_time.isoformat()
            }
        else:
            # Send immediately if scheduled time has passed
            result = await send_notification(
                user_id=user_id,
                title=title,
                message=message,
                notification_type="reminder",
                data={"reminder_id": reminder_id, **(data or {})}
            )
            
            # Update reminder status
            await db["reminders"].update_one(
                {"_id": reminder_id},
                {
                    "$set": {
                        "status": "sent" if result.get("status") == "success" else "failed",
                        "notification_id": result.get("notification_id"),
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            
            return {
                "status": result.get("status"),
                "reminder_id": reminder_id,
                "notification_id": result.get("notification_id")
            }
            
    except Exception as e:
        logger.error(f"Error in send_reminder: {str(e)}", exc_info=True)
        
        # Update reminder status if it was created
        if 'reminder_id' in locals():
            await db["reminders"].update_one(
                {"_id": reminder_id},
                {
                    "$set": {
                        "status": "failed",
                        "error": str(e),
                        "updated_at": datetime.utcnow()
                    }
                }
            )
        
        raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3)
async def process_notification_ack(
    self,
    notification_id: str,
    device_id: str,
    status: str,
    timestamp: Optional[datetime] = None
):
    """
    Process a notification acknowledgment from a device.
    
    Args:
        notification_id: The ID of the notification
        device_id: The ID of the device that acknowledged the notification
        status: The acknowledgment status ('delivered', 'opened', 'dismissed', 'failed')
        timestamp: When the acknowledgment occurred (defaults to now)
    """
    try:
        db = await get_database()
        timestamp = timestamp or datetime.utcnow()
        
        # Update the notification's delivery status
        result = await db["notifications"].update_one(
            {"_id": notification_id, "delivery_attempts.device_id": device_id},
            {
                "$set": {
                    "delivery_attempts.$.status": status,
                    "delivery_attempts.$.updated_at": timestamp,
                    "updated_at": timestamp
                }
            }
        )
        
        if result.matched_count == 0:
            logger.warning(f"No matching notification/device found: {notification_id}/{device_id}")
            return {"status": "not_found"}
        
        # If this was a 'delivered' ack, update the overall status
        if status == "delivered":
            await db["notifications"].update_one(
                {"_id": notification_id},
                {"$set": {"status": "delivered", "updated_at": timestamp}}
            )
        
        logger.info(f"Processed {status} ack for notification {notification_id} from device {device_id}")
        
        return {"status": "success"}
        
    except Exception as e:
        logger.error(f"Error in process_notification_ack: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))

import asyncio
import json
import logging
from typing import Dict, List, Optional, Any, Union
from datetime import datetime, timedelta
import httpx

from app.core.config import settings
from app.db.sdk_repository import sdk_repository
from app.models.sdk import PushNotification, DevicePlatform

logger = logging.getLogger(__name__)

class PushService:
    """Service for sending push notifications to devices"""
    
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=30.0)
        self.retry_attempts = 3
        self.retry_delay = 2  # seconds
    
    async def send_notification(
        self,
        notification: PushNotification,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send a push notification to a device"""
        # Get device info
        if not user_id:
            # Try to find user_id from device_id if not provided
            device = await sdk_repository.devices.find_one({"device_id": notification.target_device_id})
            if not device:
                return {"success": False, "error": "Device not found"}
            user_id = device["user_id"]
        
        # Get device details
        device = await sdk_repository.get_device(user_id, notification.target_device_id)
        if not device:
            return {"success": False, "error": "Device not found"}
        
        # Check if device has push token
        push_token = device.get("push_token")
        if not push_token:
            return {"success": False, "error": "No push token available for device"}
        
        # Prepare notification payload
        payload = self._prepare_payload(notification, device["platform"])
        
        # Send notification using appropriate service
        if device["platform"] == DevicePlatform.IOS:
            return await self._send_apns_notification(push_token, payload)
        elif device["platform"] == DevicePlatform.ANDROID:
            return await self._send_fcm_notification(push_token, payload)
        else:
            return {"success": False, "error": f"Unsupported platform: {device['platform']}"}
    
    def _prepare_payload(
        self,
        notification: PushNotification,
        platform: str
    ) -> Dict[str, Any]:
        """Prepare notification payload for the target platform"""
        if platform == DevicePlatform.IOS:
            return {
                "aps": {
                    "alert": {
                        "title": notification.title,
                        "body": notification.body
                    },
                    "sound": "default",
                    "badge": 1,
                    "mutable-content": 1
                },
                "aura": notification.payload
            }
        else:  # Android
            return {
                "to": notification.target_device_id,
                "priority": notification.priority,
                "ttl": f"{notification.ttl_seconds}s",
                "data": {
                    "title": notification.title,
                    "body": notification.body,
                    **notification.payload
                },
                "notification": {
                    "title": notification.title,
                    "body": notification.body,
                    "sound": "default"
                }
            }
    
    async def _send_apns_notification(
        self,
        device_token: str,
        payload: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Send notification via APNs (Apple Push Notification Service)"""
        # In a real implementation, you would use the Apple Push Notification service
        # This is a simplified example
        headers = {
            "apns-push-type": "alert",
            "apns-priority": "10",  # Immediate delivery
            "apns-topic": settings.APPLE_BUNDLE_ID,
            "authorization": f"bearer {self._generate_apns_token()}"
        }
        
        url = f"{settings.APNS_URL}/3/device/{device_token}"
        
        for attempt in range(self.retry_attempts):
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        url,
                        headers=headers,
                        json=payload,
                        timeout=10.0
                    )
                
                if response.status_code == 200:
                    return {"success": True, "message": "Notification sent successfully"}
                
                error_info = response.json()
                logger.error(f"APNs error: {error_info}")
                
                if response.status_code == 410 or \
                   (response.status_code == 400 and error_info.get("reason") == "BadDeviceToken"):
                    # Token is no longer valid, mark device as inactive
                    await self._handle_invalid_token(device_token)
                    return {
                        "success": False,
                        "error": "Invalid device token",
                        "should_retry": False
                    }
                
                # If we have more attempts left, wait and retry
                if attempt < self.retry_attempts - 1:
                    await asyncio.sleep(self.retry_delay * (attempt + 1))
                
            except Exception as e:
                logger.error(f"Error sending APNs notification: {e}")
                if attempt == self.retry_attempts - 1:
                    return {
                        "success": False,
                        "error": str(e),
                        "should_retry": True
                    }
                await asyncio.sleep(self.retry_delay * (attempt + 1))
        
        return {
            "success": False,
            "error": "Failed to send notification after multiple attempts",
            "should_retry": True
        }
    
    async def _send_fcm_notification(
        self,
        device_token: str,
        payload: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Send notification via Firebase Cloud Messaging"""
        headers = {
            "Authorization": f"key={settings.FCM_SERVER_KEY}",
            "Content-Type": "application/json"
        }
        
        # Update the token in the payload
        payload["to"] = device_token
        
        for attempt in range(self.retry_attempts):
            try:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://fcm.googleapis.com/fcm/send",
                        headers=headers,
                        json=payload,
                        timeout=10.0
                    )
                
                result = response.json()
                
                if response.status_code == 200 and "message_id" in result:
                    return {
                        "success": True,
                        "message_id": result["message_id"],
                        "message": "Notification sent successfully"
                    }
                
                error = result.get("error")
                logger.error(f"FCM error: {error}")
                
                # Check for invalid token errors
                if error in ["InvalidRegistration", "NotRegistered"]:
                    await self._handle_invalid_token(device_token)
                    return {
                        "success": False,
                        "error": "Invalid device token",
                        "should_retry": False
                    }
                
                # If we have more attempts left, wait and retry
                if attempt < self.retry_attempts - 1:
                    await asyncio.sleep(self.retry_delay * (attempt + 1))
                
            except Exception as e:
                logger.error(f"Error sending FCM notification: {e}")
                if attempt == self.retry_attempts - 1:
                    return {
                        "success": False,
                        "error": str(e),
                        "should_retry": True
                    }
                await asyncio.sleep(self.retry_delay * (attempt + 1))
        
        return {
            "success": False,
            "error": "Failed to send notification after multiple attempts",
            "should_retry": True
        }
    
    async def _handle_invalid_token(self, device_token: str):
        """Handle invalid device tokens by marking them as inactive"""
        # Find and update the device record
        await sdk_repository.devices.update_one(
            {"push_token": device_token},
            {"$set": {"push_token": None, "updated_at": datetime.utcnow()}}
        )
    
    def _generate_apns_token(self) -> str:
        """Generate an APNs authentication token"""
        # In a real implementation, you would generate a JWT for APNs
        # This is a simplified example
        import jwt
        import time
        
        now = int(time.time())
        payload = {
            "iss": settings.APPLE_TEAM_ID,
            "iat": now
        }
        
        with open(settings.APPLE_AUTH_KEY_PATH, 'r') as key_file:
            private_key = key_file.read()
        
        return jwt.encode(
            payload,
            private_key,
            algorithm='ES256',
            headers={"kid": settings.APPLE_KEY_ID}
        )

# Singleton instance
push_service = PushService()

import logging
import time
import hmac
import hashlib
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, List

from fastapi import APIRouter, Depends, HTTPException, Request, WebSocket, status
from fastapi.responses import JSONResponse

from app.config import settings
from app.core.security import get_current_user
from app.core.sdk_websocket import websocket_manager, websocket_connection
from app.db.sdk_repository import sdk_repository
from app.models.sdk import (
    DeviceRegister, DeviceUnregister, SessionSyncEvent, 
    WakeWordEvent, ButtonPressEvent, NotificationAckEvent,
    WebhookResponse, PushNotification, SDKEventType
)
from app.models.user import UserInDB
import asyncio
import json

router = APIRouter()
logger = logging.getLogger(__name__)

# Middleware for SDK authentication
async def verify_sdk_request(request: Request):
    """Verify SDK requests using HMAC signature or JWT"""
    # Skip verification in development if disabled
    if settings.DEBUG and settings.SKIP_AUTH:
        return
    
    # Check for JWT token (for web clients)
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        # This will be handled by FastAPI's security dependencies
        return
    
    # Check for SDK key and signature
    sdk_key = request.headers.get("X-RunAnywhere-Key")
    signature = request.headers.get("X-Signature")
    timestamp = request.headers.get("X-Timestamp")
    
    if not all([sdk_key, signature, timestamp]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing required authentication headers"
        )
    
    # Verify timestamp (prevent replay attacks)
    try:
        request_time = datetime.fromisoformat(timestamp)
        if (datetime.utcnow() - request_time) > timedelta(minutes=5):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Request timestamp too old"
            )
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid timestamp format"
        )
    
    # Verify SDK key
    if sdk_key != settings.SDK_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid SDK key"
        )
    
    # Verify HMAC signature
    body = await request.body()
    expected_signature = hmac.new(
        settings.SDK_SECRET_KEY.encode(),
        body + timestamp.encode(),
        hashlib.sha256
    ).hexdigest()
    
    if not hmac.compare_digest(signature, expected_signature):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid signature"
        )

# WebSocket endpoint for real-time updates
@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: str,
    device_id: str,
    token: str = None
):
    """WebSocket endpoint for real-time updates"""
    # Authenticate the WebSocket connection
    try:
        # In a real implementation, verify the token
        # For now, we'll just accept any connection in debug mode
        if not settings.DEBUG and not token:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return
    except Exception as e:
        logger.error(f"WebSocket auth error: {e}")
        await websocket.close(code=status.WS_1011_INTERNAL_ERROR)
        return
    
    # Accept the connection and manage its lifecycle
    async with websocket_connection(websocket, user_id, device_id):
        try:
            while True:
                # Keep the connection alive
                # In a real implementation, you might want to handle incoming messages
                # or ping/pong for keepalive
                await asyncio.sleep(30)
                await websocket.send_json({"type": "ping", "timestamp": datetime.utcnow().isoformat()})
        except Exception as e:
            logger.error(f"WebSocket error: {e}")

# Device Registration
@router.post("/sdk/register-device", response_model=WebhookResponse)
async def register_device(
    device_data: DeviceRegister,
    request: Request
):
    """Register or update a device"""
    try:
        # Verify the request
        await verify_sdk_request(request)
        
        # Register the device
        device = await sdk_repository.register_device(device_data.dict())
        
        # Notify other devices about the new registration
        await websocket_manager.broadcast_to_user(
            device_data.user_id,
            {
                "event_type": "device.registered",
                "device_id": device_data.device_id,
                "timestamp": datetime.utcnow().isoformat()
            }
        )
        
        return {
            "success": True,
            "message": "Device registered successfully",
            "data": {"device_id": device["device_id"]}
        }
    except HTTPException as he:
        raise
    except Exception as e:
        logger.error(f"Device registration failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/sdk/unregister-device", response_model=WebhookResponse)
async def unregister_device(
    device_data: DeviceUnregister,
    request: Request
):
    """Unregister a device"""
    try:
        await verify_sdk_request(request)
        
        result = await sdk_repository.unregister_device(
            user_id=device_data.user_id,
            device_id=device_data.device_id
        )
        
        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Device not found"
            )
        
        return {
            "success": True,
            "message": "Device unregistered successfully"
        }
    except HTTPException as he:
        raise
    except Exception as e:
        logger.error(f"Device unregistration failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

# Session Sync
@router.post("/sdk/sync", response_model=WebhookResponse)
async def sync_session(
    event: SessionSyncEvent,
    request: Request
):
    """Synchronize session state between devices"""
    try:
        await verify_sdk_request(request)
        
        # Update or create the session
        session = await sdk_repository.create_or_update_session(
            user_id=event.user_id,
            device_id=event.device_id,
            session_data={
                "session_id": event.session_id,
                "context": event.context.dict() if event.context else {}
            },
            client_event_id=event.client_event_id
        )
        
        # Broadcast the update to all connected clients
        await websocket_manager.broadcast_to_user(
            event.user_id,
            {
                "event_type": "session.updated",
                "session_id": session.session_id,
                "device_id": event.device_id,
                "context": event.context.dict() if event.context else {},
                "timestamp": datetime.utcnow().isoformat()
            }
        )
        
        return {
            "success": True,
            "message": "Session synchronized",
            "data": {"session_id": session.session_id}
        }
    except HTTPException as he:
        raise
    except Exception as e:
        logger.error(f"Session sync failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

# Webhook for SDK events
@router.post("/sdk/webhook", response_model=WebhookResponse)
async def sdk_webhook(
    request: Request
):
    """Handle incoming SDK events (wake word, button presses, etc.)"""
    try:
        # Verify the request first
        await verify_sdk_request(request)
        
        # Parse the event data
        raw_body = await request.body()
        event_data = json.loads(raw_body)
        event_type = event_data.get("type")
        
        if not event_type:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing event type"
            )
        
        # Route to appropriate handler
        if event_type == SDKEventType.WAKE_WORD:
            event = WakeWordEvent(**event_data)
            return await _handle_wake_word(event)
        elif event_type == SDKEventType.BUTTON_PRESS:
            event = ButtonPressEvent(**event_data)
            return await _handle_button_press(event)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported event type: {event_type}"
            )
    except HTTPException as he:
        raise
    except Exception as e:
        logger.error(f"Webhook processing failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

async def _handle_wake_word(event: WakeWordEvent) -> WebhookResponse:
    """Handle wake word events"""
    # Broadcast to all connected web clients
    await websocket_manager.broadcast_to_user(
        event.user_id,
        {
            "event_type": "wake_word.detected",
            "device_id": event.device_id,
            "payload": event.payload,
            "timestamp": event.timestamp.isoformat()
        }
    )
    
    # In a real implementation, you might want to trigger additional actions here
    # For example, start a new agent session, open the mic, etc.
    
    return {
        "success": True,
        "message": "Wake word processed"
    }

async def _handle_button_press(event: ButtonPressEvent) -> WebhookResponse:
    """Handle button press events"""
    # Broadcast to all connected clients
    await websocket_manager.broadcast_to_user(
        event.user_id,
        {
            "event_type": "button.pressed",
            "device_id": event.device_id,
            "payload": event.payload,
            "timestamp": event.timestamp.isoformat()
        }
    )
    
    # Handle specific button actions
    action = event.payload.get("action")
    if action == "open_chat":
        # Trigger chat UI to open on other devices
        await websocket_manager.broadcast_to_user(
            event.user_id,
            {
                "event_type": "ui.action",
                "action": "open_chat",
                "source_device": event.device_id,
                "timestamp": datetime.utcnow().isoformat()
            }
        )
    
    return {
        "success": True,
        "message": "Button press processed"
    }

# Notification Acknowledgement
@router.post("/sdk/notification-ack", response_model=WebhookResponse)
async def notification_ack(
    ack: NotificationAckEvent,
    request: Request
):
    """Handle notification delivery/read receipts"""
    try:
        await verify_sdk_request(request)
        
        # In a real implementation, you would update the notification status in your database
        # For example:
        # await notification_repository.update_status(
        #     notification_id=ack.notification_id,
        #     status=ack.status,
        #     device_id=ack.device_id
        # )
        
        logger.info(
            f"Notification {ack.notification_id} {ack.status} "
            f"by device {ack.device_id}"
        )
        
        return {
            "success": True,
            "message": f"Notification {ack.status} acknowledged"
        }
    except HTTPException as he:
        raise
    except Exception as e:
        logger.error(f"Notification ack failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

# Push Notification Endpoint (for internal use)
@router.post("/sdk/send-push", response_model=WebhookResponse)
async def send_push(
    notification: PushNotification,
    current_user: UserInDB = Depends(get_current_user)
):
    """Send a push notification to a device (internal use)"""
    try:
        # For now, just broadcast via WebSocket
        # In production, integrate with FCM/APNS
        await websocket_manager.broadcast_to_user(
            current_user.id,
            {
                "event_type": "push_notification",
                "notification": notification.dict(),
                "timestamp": datetime.utcnow().isoformat()
            }
        )
        
        return {
            "success": True,
            "message": "Push notification sent via WebSocket",
            "data": {"method": "websocket"}
        }
    except Exception as e:
        logger.error(f"Push notification failed: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

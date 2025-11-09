from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from bson import ObjectId
import logging

from app.config import settings
from app.db.database import db
from app.models.sdk import (
    SDKSession, DevicePlatform, DeviceCapability, SessionContext
)

logger = logging.getLogger(__name__)

class SDKRepository:
    """Repository for SDK-related database operations"""
    
    @property
    def sessions(self):
        """Lazy load sessions collection"""
        return db.db.sdk_sessions
    
    @property
    def devices(self):
        """Lazy load devices collection"""
        return db.db.sdk_devices
    
    # Device Management
    
    async def register_device(
        self,
        device_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Register or update a device"""
        device_id = device_data["device_id"]
        user_id = device_data["user_id"]
        
        # Store push token (in production, encrypt this)
        # For now, we'll store it as-is for development
        pass
        
        update_data = {
            **device_data,
            "updated_at": datetime.utcnow(),
            "last_seen": datetime.utcnow()
        }
        
        # Set created_at if this is a new device
        update_data.setdefault("created_at", datetime.utcnow())
        
        result = await self.devices.update_one(
            {"device_id": device_id, "user_id": user_id},
            {"$set": update_data},
            upsert=True
        )
        
        # Get the updated/inserted document
        device = await self.devices.find_one({"device_id": device_id, "user_id": user_id})
        return device
    
    async def unregister_device(self, user_id: str, device_id: str) -> bool:
        """Remove a device"""
        result = await self.devices.delete_one({
            "user_id": user_id,
            "device_id": device_id
        })
        
        # Clean up any active sessions for this device
        await self.sessions.delete_many({
            "user_id": user_id,
            "device_id": device_id
        })
        
        return result.deleted_count > 0
    
    async def get_device(self, user_id: str, device_id: str) -> Optional[Dict]:
        """Get device details"""
        device = await self.devices.find_one({
            "user_id": user_id,
            "device_id": device_id
        })
        return device
    
    async def get_user_devices(self, user_id: str) -> List[Dict]:
        """Get all devices for a user"""
        cursor = self.devices.find({"user_id": user_id})
        devices = [device async for device in cursor]
        return devices
    
    # Session Management
    
    async def create_or_update_session(
        self,
        user_id: str,
        device_id: str,
        session_data: Dict[str, Any],
        client_event_id: str
    ) -> SDKSession:
        """Create or update an SDK session"""
        now = datetime.utcnow()
        session_id = session_data.get("session_id")
        context = session_data.get("context", {})
        
        # Check for existing session with this ID
        query = {"user_id": user_id, "device_id": device_id}
        if session_id:
            query["session_id"] = session_id
        
        # Check if we've already processed this event
        existing = await self.sessions.find_one({
            **query,
            "client_event_ids": client_event_id
        })
        
        if existing:
            return SDKSession(**existing)
        
        # Prepare update
        update = {
            "$set": {
                "context": context,
                "last_active": now,
                "updated_at": now
            },
            "$addToSet": {"client_event_ids": client_event_id}
        }
        
        # If this is a new session, set created_at
        if not session_id or not await self.sessions.find_one(query):
            update["$setOnInsert"] = {
                "session_id": session_id or str(ObjectId()),
                "created_at": now,
                "client_event_ids": [client_event_id]
            }
        
        # Perform upsert
        result = await self.sessions.update_one(
            query,
            update,
            upsert=True
        )
        
        # Get the updated/inserted document
        session = await self.sessions.find_one(query)
        return SDKSession(**session)
    
    async def get_session(
        self,
        user_id: str,
        session_id: str
    ) -> Optional[SDKSession]:
        """Get a session by ID"""
        session = await self.sessions.find_one({
            "user_id": user_id,
            "session_id": session_id
        })
        
        return SDKSession(**session) if session else None
    
    async def get_user_sessions(
        self,
        user_id: str,
        active_within: Optional[int] = None
    ) -> List[SDKSession]:
        """Get all sessions for a user, optionally filtered by activity"""
        query = {"user_id": user_id}
        
        if active_within:
            cutoff = datetime.utcnow() - timedelta(seconds=active_within)
            query["last_active"] = {"$gt": cutoff}
        
        cursor = self.sessions.find(query).sort("last_active", -1)
        return [SDKSession(**doc) async for doc in cursor]
    
    async def delete_session(self, user_id: str, session_id: str) -> bool:
        """Delete a session"""
        result = await self.sessions.delete_one({
            "user_id": user_id,
            "session_id": session_id
        })
        
        return result.deleted_count > 0
    
    async def cleanup_old_sessions(self, max_age_days: int = 30):
        """Remove old sessions"""
        cutoff = datetime.utcnow() - timedelta(days=max_age_days)
        
        result = await self.sessions.delete_many({
            "last_active": {"$lt": cutoff}
        })
        
        logger.info(f"Cleaned up {result.deleted_count} old sessions")
        return result.deleted_count

# Singleton instance
sdk_repository = SDKRepository()

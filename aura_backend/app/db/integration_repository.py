from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from bson import ObjectId
import logging

from app.models.integration import (
    IntegrationInDB,
    IntegrationCreate,
    IntegrationUpdate,
    IntegrationProvider,
    IntegrationStatus
)
from app.db.database import db
from app.core.crypto import crypto_service

logger = logging.getLogger(__name__)

class IntegrationRepository:
    """Repository for integration database operations"""
    
    @property
    def collection(self):
        """Lazy load integrations collection"""
        return db.db.integrations
    
    @property
    def oauth_states(self):
        """Lazy load oauth_states collection"""
        return db.db.oauth_states
    
    async def create_integration(
        self, 
        user_id: str, 
        provider: IntegrationProvider,
        provider_user_id: str,
        access_token: str,
        refresh_token: Optional[str],
        expires_at: Optional[datetime],
        scopes: List[str],
        meta: Optional[Dict[str, Any]] = None
    ) -> IntegrationInDB:
        """Create a new integration"""
        now = datetime.utcnow()
        
        # Encrypt tokens
        access_token_enc = crypto_service.encrypt(access_token)
        refresh_token_enc = crypto_service.encrypt(refresh_token) if refresh_token else None
        
        integration_data = {
            "user_id": user_id,
            "provider": provider,
            "provider_user_id": provider_user_id,
            "access_token_enc": access_token_enc,
            "refresh_token_enc": refresh_token_enc,
            "expires_at": expires_at,
            "scopes": scopes,
            "status": IntegrationStatus.CONNECTED,
            "meta": meta or {},
            "created_at": now,
            "updated_at": now,
            "last_sync": None,
            "failure_count": 0
        }
        
        # Check if integration already exists
        existing = await self.collection.find_one({
            "user_id": user_id,
            "provider": provider,
            "provider_user_id": provider_user_id
        })
        
        if existing:
            # Update existing integration
            result = await self.collection.update_one(
                {"_id": existing["_id"]},
                {"$set": {
                    "access_token_enc": access_token_enc,
                    "refresh_token_enc": refresh_token_enc,
                    "expires_at": expires_at,
                    "scopes": scopes,
                    "status": IntegrationStatus.CONNECTED,
                    "updated_at": now,
                    "failure_count": 0
                }}
            )
            integration_id = existing["_id"]
        else:
            # Create new integration
            result = await self.collection.insert_one(integration_data)
            integration_id = result.inserted_id
        
        return await self.get_integration(integration_id, user_id)
    
    async def get_integration(
        self, 
        integration_id: str, 
        user_id: str
    ) -> Optional[IntegrationInDB]:
        """Get integration by ID"""
        integration = await self.collection.find_one({
            "_id": ObjectId(integration_id),
            "user_id": user_id
        })
        
        if not integration:
            return None
            
        integration["_id"] = str(integration["_id"])
        return IntegrationInDB(**integration)
    
    async def get_user_integrations(
        self, 
        user_id: str,
        provider: Optional[IntegrationProvider] = None
    ) -> List[IntegrationInDB]:
        """Get all integrations for a user"""
        query = {"user_id": user_id}
        if provider:
            query["provider"] = provider
            
        cursor = self.collection.find(query).sort("created_at", -1)
        integrations = []
        
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            integrations.append(IntegrationInDB(**doc))
            
        return integrations
    
    async def update_integration(
        self, 
        integration_id: str, 
        user_id: str,
        update_data: Dict[str, Any]
    ) -> Optional[IntegrationInDB]:
        """Update integration"""
        # Don't allow updating protected fields
        update_data.pop("user_id", None)
        update_data.pop("provider", None)
        update_data.pop("provider_user_id", None)
        
        update_data["updated_at"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(integration_id), "user_id": user_id},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            return None
            
        return await self.get_integration(integration_id, user_id)
    
    async def update_tokens(
        self,
        integration_id: str,
        access_token_enc: bytes,
        refresh_token_enc: Optional[bytes],
        expires_at: Optional[datetime]
    ) -> bool:
        """Update integration tokens"""
        update_data = {
            "access_token_enc": access_token_enc,
            "updated_at": datetime.utcnow()
        }
        
        if refresh_token_enc is not None:
            update_data["refresh_token_enc"] = refresh_token_enc
            
        if expires_at is not None:
            update_data["expires_at"] = expires_at
        
        result = await self.collection.update_one(
            {"_id": ObjectId(integration_id)},
            {
                "$set": update_data,
                "$setOnInsert": {"last_updated": datetime.utcnow()}
            },
            upsert=False
        )
        
        return result.modified_count > 0
    
    async def delete_integration(
        self, 
        integration_id: str, 
        user_id: str
    ) -> bool:
        """Delete an integration"""
        result = await self.collection.delete_one({
            "_id": ObjectId(integration_id),
            "user_id": user_id
        })
        
        return result.deleted_count > 0
    
    async def create_oauth_state(
        self,
        state: str,
        user_id: str,
        provider: IntegrationProvider,
        redirect_uri: str,
        code_verifier: Optional[str] = None,
        expires_in: int = 300  # 5 minutes
    ) -> bool:
        """Create OAuth state for CSRF protection"""
        expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
        
        await self.oauth_states.insert_one({
            "state": state,
            "user_id": user_id,
            "provider": provider,
            "redirect_uri": redirect_uri,
            "code_verifier": code_verifier,
            "created_at": datetime.utcnow(),
            "expires_at": expires_at
        })
        
        return True
    
    async def get_oauth_state(self, state: str) -> Optional[Dict[str, Any]]:
        """Get and delete OAuth state"""
        # Find and remove the state to prevent replay attacks
        state_doc = await self.oauth_states.find_one_and_delete({
            "state": state,
            "expires_at": {"$gt": datetime.utcnow()}
        })
        
        # Clean up expired states
        await self.oauth_states.delete_many({
            "expires_at": {"$lt": datetime.utcnow()}
        })
        
        return state_doc
    
    async def get_expiring_tokens(self, minutes: int = 30) -> List[IntegrationInDB]:
        """Get tokens that will expire soon"""
        cursor = self.collection.find({
            "expires_at": {
                "$lt": datetime.utcnow() + timedelta(minutes=minutes),
                "$gt": datetime.utcnow()
            },
            "refresh_token_enc": {"$ne": None},
            "status": IntegrationStatus.CONNECTED
        })
        
        integrations = []
        async for doc in cursor:
            doc["_id"] = str(doc["_id"])
            integrations.append(IntegrationInDB(**doc))
            
        return integrations
    
    async def mark_failed_refresh(
        self, 
        integration_id: str,
        max_failures: int = 3
    ) -> bool:
        """Increment failure count and update status if needed"""
        # Get current failure count
        integration = await self.collection.find_one({"_id": ObjectId(integration_id)})
        if not integration:
            return False
            
        failure_count = integration.get("failure_count", 0) + 1
        
        update = {
            "$set": {
                "failure_count": failure_count,
                "updated_at": datetime.utcnow()
            }
        }
        
        if failure_count >= max_failures:
            update["$set"]["status"] = IntegrationStatus.REAUTH_REQUIRED
        
        result = await self.collection.update_one(
            {"_id": ObjectId(integration_id)},
            update
        )
        
        return result.modified_count > 0

# Singleton instance
integration_repository = IntegrationRepository()

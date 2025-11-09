from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, List, Tuple
from urllib.parse import urlencode, urljoin
import httpx
from pydantic import BaseModel, HttpUrl
from datetime import datetime, timedelta
import logging

from app.models.integration import IntegrationProvider, IntegrationInDB
from app.core.crypto import crypto_service

logger = logging.getLogger(__name__)

class OAuthTokenResponse(BaseModel):
    """Standardized OAuth token response"""
    access_token: str
    token_type: str
    expires_in: Optional[int] = None
    refresh_token: Optional[str] = None
    scope: Optional[str] = None
    id_token: Optional[str] = None

class ProviderConfig(BaseModel):
    """Base configuration for OAuth providers"""
    client_id: str
    client_secret: str
    auth_url: HttpUrl
    token_url: HttpUrl
    redirect_uri: HttpUrl
    scopes: List[str]
    
    class Config:
        arbitrary_types_allowed = True

class OAuthProvider(ABC):
    """Base class for OAuth providers"""
    
    def __init__(self, config: Dict[str, Any]):
        self.config = self.get_provider_config(config)
    
    @abstractmethod
    def get_provider_config(self, config: Dict[str, Any]) -> ProviderConfig:
        """Return provider-specific configuration"""
        pass
    
    def get_authorization_url(
        self, 
        state: str, 
        code_challenge: Optional[str] = None,
        code_challenge_method: str = "S256"
    ) -> str:
        """Generate OAuth authorization URL"""
        params = {
            "client_id": self.config.client_id,
            "response_type": "code",
            "redirect_uri": str(self.config.redirect_uri),
            "state": state,
            "scope": " ".join(self.config.scopes),
            "access_type": "offline",
            "prompt": "consent"
        }
        
        if code_challenge:
            params.update({
                "code_challenge": code_challenge,
                "code_challenge_method": code_challenge_method
            })
        
        return f"{self.config.auth_url}?{urlencode(params)}"
    
    async def exchange_code(
        self, 
        code: str, 
        code_verifier: Optional[str] = None
    ) -> OAuthTokenResponse:
        """Exchange authorization code for access token"""
        data = {
            "client_id": self.config.client_id,
            "client_secret": self.config.client_secret,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": str(self.config.redirect_uri),
        }
        
        if code_verifier:
            data["code_verifier"] = code_verifier
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                str(self.config.token_url),
                data=data,
                headers={"Accept": "application/json"}
            )
            
            if response.status_code != 200:
                error = response.json()
                logger.error(f"OAuth token exchange failed: {error}")
                raise ValueError(f"OAuth token exchange failed: {error.get('error_description', 'Unknown error')}")
            
            return OAuthTokenResponse(**response.json())
    
    async def refresh_token(self, refresh_token: str) -> OAuthTokenResponse:
        """Refresh access token using refresh token"""
        data = {
            "client_id": self.config.client_id,
            "client_secret": self.config.client_secret,
            "refresh_token": refresh_token,
            "grant_type": "refresh_token",
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                str(self.config.token_url),
                data=data,
                headers={"Accept": "application/json"}
            )
            
            if response.status_code != 200:
                error = response.json()
                logger.error(f"Token refresh failed: {error}")
                raise ValueError(f"Token refresh failed: {error.get('error_description', 'Unknown error')}")
            
            return OAuthTokenResponse(**response.json())
    
    def get_encrypted_tokens(
        self, 
        token_response: OAuthTokenResponse
    ) -> Tuple[bytes, Optional[bytes], Optional[datetime]]:
        """Encrypt tokens for storage"""
        access_token_enc = crypto_service.encrypt(token_response.access_token)
        refresh_token_enc = None
        expires_at = None
        
        if token_response.refresh_token:
            refresh_token_enc = crypto_service.encrypt(token_response.refresh_token)
        
        if token_response.expires_in:
            expires_at = datetime.utcnow() + timedelta(seconds=token_response.expires_in)
        
        return access_token_enc, refresh_token_enc, expires_at
    
    @abstractmethod
    async def get_user_info(self, access_token: str) -> Dict[str, Any]:
        """Get user information from provider"""
        pass
    
    @abstractmethod
    async def revoke_token(self, token: str) -> bool:
        """Revoke access/refresh token"""
        pass
    
    @classmethod
    def get_provider_class(cls, provider: IntegrationProvider) -> 'OAuthProvider':
        """Get provider class by name"""
        if provider == IntegrationProvider.GMAIL:
            from .google import GoogleOAuthProvider
            return GoogleOAuthProvider
        elif provider == IntegrationProvider.NOTION:
            from .notion import NotionOAuthProvider
            return NotionOAuthProvider
        elif provider == IntegrationProvider.SLACK:
            from .slack import SlackOAuthProvider
            return SlackOAuthProvider
        # Add other providers as needed
        else:
            raise ValueError(f"Unsupported provider: {provider}")

class IntegrationService(ABC):
    """Base class for integration services"""
    
    def __init__(self, integration: IntegrationInDB):
        self.integration = integration
        self.access_token = self._decrypt_token(integration.access_token_enc)
        self.refresh_token = (
            self._decrypt_token(integration.refresh_token_enc) 
            if integration.refresh_token_enc else None
        )
    
    def _decrypt_token(self, encrypted_token: bytes) -> str:
        """Decrypt token from storage"""
        token = crypto_service.decrypt(encrypted_token)
        if not token:
            raise ValueError("Failed to decrypt token")
        return token
    
    @abstractmethod
    async def sync(self) -> Dict[str, Any]:
        """Sync data from the provider"""
        pass
    
    @classmethod
    def get_service_class(cls, provider: IntegrationProvider) -> 'IntegrationService':
        """Get service class by provider"""
        if provider in [
            IntegrationProvider.GMAIL, 
            IntegrationProvider.GOOGLE_CALENDAR, 
            IntegrationProvider.GOOGLE_DRIVE
        ]:
            from .google import GoogleService
            return GoogleService
        elif provider == IntegrationProvider.NOTION:
            from .notion import NotionService
            return NotionService
        elif provider == IntegrationProvider.SLACK:
            from .slack import SlackService
            return SlackService
        # Add other providers as needed
        else:
            raise ValueError(f"Unsupported provider: {provider}")

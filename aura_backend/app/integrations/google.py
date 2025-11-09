from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime, timedelta
import httpx
from pydantic import HttpUrl
import logging

from app.models.integration import IntegrationProvider
from app.integrations.base import (
    OAuthProvider, ProviderConfig, OAuthTokenResponse, IntegrationService
)
from app.config import settings

logger = logging.getLogger(__name__)

class GoogleOAuthConfig(ProviderConfig):
    """Google OAuth configuration"""
    auth_url: HttpUrl = "https://accounts.google.com/o/oauth2/v2/auth"
    token_url: HttpUrl = "https://oauth2.googleapis.com/token"
    userinfo_url: HttpUrl = "https://www.googleapis.com/oauth2/v3/userinfo"
    revoke_url: HttpUrl = "https://oauth2.googleapis.com/revoke"
    
    def __init__(self, **data):
        # Set default scopes based on provider type if not specified
        if 'scopes' not in data:
            data['scopes'] = [
                'openid',
                'https://www.googleapis.com/auth/userinfo.email',
                'https://www.googleapis.com/auth/userinfo.profile'
            ]
        super().__init__(**data)

class GoogleOAuthProvider(OAuthProvider):
    """Google OAuth provider implementation"""
    
    def get_provider_config(self, config: Dict[str, Any]) -> GoogleOAuthConfig:
        """Get Google OAuth configuration"""
        return GoogleOAuthConfig(**config)
    
    async def get_user_info(self, access_token: str) -> Dict[str, Any]:
        """Get user information from Google"""
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            # Get user info
            response = await client.get(
                str(self.config.userinfo_url),
                headers=headers
            )
            
            if response.status_code != 200:
                error = response.json()
                logger.error(f"Failed to get Google user info: {error}")
                raise ValueError("Failed to get user info from Google")
            
            user_info = response.json()
            return {
                "provider_user_id": user_info["sub"],
                "email": user_info["email"],
                "name": user_info.get("name", ""),
                "picture": user_info.get("picture", "")
            }
    
    async def revoke_token(self, token: str) -> bool:
        """Revoke access/refresh token"""
        params = {"token": token}
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                str(self.config.revoke_url),
                params=params
            )
            
            return response.status_code == 200

class GoogleService(IntegrationService):
    """Base Google service implementation"""
    
    BASE_API_URL = "https://www.googleapis.com"
    
    def __init__(self, integration: Any):
        super().__init__(integration)
        self.session = self._create_session()
    
    def _create_session(self) -> httpx.AsyncClient:
        """Create authenticated HTTP client"""
        return httpx.AsyncClient(
            base_url=self.BASE_API_URL,
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            timeout=30.0
        )
    
    async def _refresh_token_if_needed(self) -> bool:
        """Refresh access token if expired or about to expire"""
        if not self.integration.expires_at:
            return True
            
        # Refresh if token expires in less than 5 minutes
        if self.integration.expires_at < datetime.utcnow() + timedelta(minutes=5):
            if not self.refresh_token:
                raise ValueError("Token expired and no refresh token available")
                
            # Get provider class and refresh token
            provider_class = OAuthProvider.get_provider_class(self.integration.provider)
            provider = provider_class({
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": f"{settings.API_URL}/integrations/google/oauth/callback"
            })
            
            try:
                token_response = await provider.refresh_token(self.refresh_token)
                
                # Update integration with new tokens
                from app.db import integration_repository
                await integration_repository.update_tokens(
                    self.integration.id,
                    *provider.get_encrypted_tokens(token_response)
                )
                
                # Update local tokens
                self.access_token = token_response.access_token
                if token_response.refresh_token:
                    self.refresh_token = token_response.refresh_token
                
                # Update session with new token
                self.session = self._create_session()
                return True
                
            except Exception as e:
                logger.error(f"Failed to refresh token: {e}")
                raise
                
        return True
    
    async def _make_request(
        self, 
        method: str, 
        url: str, 
        **kwargs
    ) -> Dict[str, Any]:
        """Make authenticated request with token refresh"""
        await self._refresh_token_if_needed()
        
        try:
            response = await self.session.request(method, url, **kwargs)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as e:
            logger.error(f"Google API error: {e.response.text}")
            raise
    
    async def sync(self) -> Dict[str, Any]:
        """Base sync implementation - should be overridden by specific services"""
        return {"status": "success", "message": "Sync not implemented for this service"}

class GmailService(GoogleService):
    """Gmail service implementation"""
    
    async def sync(self) -> Dict[str, Any]:
        """Sync emails from Gmail"""
        try:
            # Get recent emails
            response = await self._make_request(
                "GET",
                "/gmail/v1/users/me/messages",
                params={"maxResults": 10, "labelIds": ["INBOX"], "q": "is:unread"}
            )
            
            messages = response.get("messages", [])
            results = []
            
            # Get full message details for each email
            for msg in messages:
                msg_id = msg["id"]
                try:
                    msg_data = await self._make_request(
                        "GET",
                        f"/gmail/v1/users/me/messages/{msg_id}",
                        params={"format": "metadata", "metadataHeaders": ["From", "Subject"]}
                    )
                    
                    # Extract relevant data
                    headers = {h["name"]: h["value"] for h in msg_data.get("payload", {}).get("headers", [])}
                    results.append({
                        "id": msg_id,
                        "subject": headers.get("Subject", "(No Subject)"),
                        "from": headers.get("From", "Unknown"),
                        "snippet": msg_data.get("snippet", ""),
                        "internalDate": msg_data.get("internalDate")
                    })
                except Exception as e:
                    logger.error(f"Failed to fetch message {msg_id}: {e}")
            
            return {
                "status": "success",
                "count": len(results),
                "emails": results
            }
            
        except Exception as e:
            logger.error(f"Gmail sync failed: {e}")
            return {
                "status": "error",
                "message": str(e)
            }

class GoogleCalendarService(GoogleService):
    """Google Calendar service implementation"""
    
    async def sync(self) -> Dict[str, Any]:
        """Sync calendar events"""
        try:
            # Get upcoming events
            time_min = datetime.utcnow().isoformat() + "Z"  # Current time in UTC
            time_max = (datetime.utcnow() + timedelta(days=7)).isoformat() + "Z"  # One week from now
            
            response = await self._make_request(
                "GET",
                "/calendar/v3/calendars/primary/events",
                params={
                    "timeMin": time_min,
                    "timeMax": time_max,
                    "singleEvents": True,
                    "orderBy": "startTime",
                    "maxResults": 10
                }
            )
            
            events = []
            for item in response.get("items", []):
                start = item["start"].get("dateTime", item["start"].get("date"))
                end = item["end"].get("dateTime", item["end"].get("date"))
                
                events.append({
                    "id": item["id"],
                    "summary": item.get("summary", "(No Title)"),
                    "description": item.get("description", ""),
                    "start": start,
                    "end": end,
                    "location": item.get("location", ""),
                    "status": item.get("status", "confirmed")
                })
            
            return {
                "status": "success",
                "count": len(events),
                "events": events
            }
            
        except Exception as e:
            logger.error(f"Calendar sync failed: {e}")
            return {
                "status": "error",
                "message": str(e)
            }

class GoogleDriveService(GoogleService):
    """Google Drive service implementation"""
    
    async def sync(self) -> Dict[str, Any]:
        """Sync recent files from Google Drive"""
        try:
            # Get recent files
            response = await self._make_request(
                "GET",
                "/drive/v3/files",
                params={
                    "pageSize": 10,
                    "fields": "files(id,name,mimeType,modifiedTime,size,webViewLink)",
                    "orderBy": "modifiedTime desc",
                    "q": "trashed=false"
                }
            )
            
            files = []
            for item in response.get("files", []):
                files.append({
                    "id": item["id"],
                    "name": item["name"],
                    "type": item.get("mimeType", ""),
                    "modified_time": item.get("modifiedTime", ""),
                    "size": item.get("size", "0"),
                    "url": item.get("webViewLink", "#")
                })
            
            return {
                "status": "success",
                "count": len(files),
                "files": files
            }
            
        except Exception as e:
            logger.error(f"Drive sync failed: {e}")
            return {
                "status": "error",
                "message": str(e)
            }

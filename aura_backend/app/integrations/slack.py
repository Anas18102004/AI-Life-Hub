from typing import Dict, Any, List, Optional, Union
import httpx
from pydantic import HttpUrl
import logging
from datetime import datetime, timedelta

from app.models.integration import IntegrationProvider
from app.integrations.base import (
    OAuthProvider, ProviderConfig, OAuthTokenResponse, IntegrationService
)
from app.config import settings

logger = logging.getLogger(__name__)

class SlackOAuthConfig(ProviderConfig):
    """Slack OAuth configuration"""
    auth_url: HttpUrl = "https://slack.com/oauth/v2/authorize"
    token_url: HttpUrl = "https://slack.com/api/oauth.v2.access"
    api_base_url: HttpUrl = "https://slack.com/api"
    
    def __init__(self, **data):
        if 'scopes' not in data:
            data['scopes'] = [
                'channels:history',
                'channels:read',
                'chat:write',
                'users:read',
                'users:read.email'
            ]
        super().__init__(**data)

class SlackOAuthProvider(OAuthProvider):
    """Slack OAuth provider implementation"""
    
    def get_provider_config(self, config: Dict[str, Any]) -> SlackOAuthConfig:
        """Get Slack OAuth configuration"""
        return SlackOAuthConfig(**config)
    
    def get_authorization_url(self, state: str, **kwargs) -> str:
        """Generate Slack OAuth URL"""
        params = {
            "client_id": self.config.client_id,
            "scope": ",".join(self.config.scopes),
            "state": state,
            "redirect_uri": str(self.config.redirect_uri),
            "user_scope": ""  # User-specific scopes if needed
        }
        return f"{self.config.auth_url}?{super()._build_query_string(params)}"
    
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
            "redirect_uri": str(self.config.redirect_uri)
        }
        
        headers = {
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                str(self.config.token_url),
                data=data,
                headers=headers
            )
            
            result = response.json()
            
            if not result.get("ok", False):
                error = result.get("error", "Unknown error")
                logger.error(f"Slack OAuth token exchange failed: {error}")
                raise ValueError(f"OAuth token exchange failed: {error}")
            
            # Extract token data
            token_data = {
                "access_token": result.get("access_token"),
                "token_type": result.get("token_type"),
                "expires_in": result.get("expires_in"),
                "refresh_token": result.get("refresh_token"),
                "scope": result.get("scope"),
                "team": result.get("team", {}).get("name"),
                "team_id": result.get("team", {}).get("id"),
                "authed_user": result.get("authed_user", {})
            }
            
            return OAuthTokenResponse(**token_data)
    
    async def get_user_info(self, access_token: str) -> Dict[str, Any]:
        """Get user information from Slack"""
        headers = {
            "Authorization": f"Bearer {access_token}"
        }
        
        async with httpx.AsyncClient() as client:
            # Get user identity
            response = await client.get(
                f"{self.config.api_base_url}/users.identity",
                headers=headers
            )
            
            if not response.status_code == 200:
                error = response.json().get("error", "Unknown error")
                raise ValueError(f"Failed to get user info from Slack: {error}")
            
            identity = response.json()
            
            # Get user profile
            user_id = identity.get("user", {}).get("id")
            if not user_id:
                raise ValueError("No user ID in Slack response")
            
            profile_response = await client.get(
                f"{self.config.api_base_url}/users.profile.get",
                headers=headers,
                params={"user": user_id}
            )
            
            if not profile_response.status_code == 200:
                error = profile_response.json().get("error", "Unknown error")
                raise ValueError(f"Failed to get user profile from Slack: {error}")
            
            profile = profile_response.json().get("profile", {})
            
            return {
                "provider_user_id": user_id,
                "email": profile.get("email", ""),
                "name": profile.get("real_name", ""),
                "display_name": profile.get("display_name", ""),
                "avatar_url": profile.get("image_512", profile.get("image_192", "")),
                "meta": {
                    "team_id": identity.get("team", {}).get("id"),
                    "team_name": identity.get("team", {}).get("name")
                }
            }
    
    async def refresh_token(self, refresh_token: str) -> OAuthTokenResponse:
        """Refresh access token using refresh token"""
        data = {
            "client_id": self.config.client_id,
            "client_secret": self.config.client_secret,
            "refresh_token": refresh_token,
            "grant_type": "refresh_token"
        }
        
        headers = {
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.config.api_base_url}/tooling.tokens.rotate",
                data=data,
                headers=headers
            )
            
            result = response.json()
            
            if not result.get("ok", False):
                error = result.get("error", "Unknown error")
                logger.error(f"Slack token refresh failed: {error}")
                raise ValueError(f"Token refresh failed: {error}")
            
            return OAuthTokenResponse(
                access_token=result["access_token"],
                token_type=result.get("token_type", "Bearer"),
                expires_in=result.get("expires_in"),
                refresh_token=result.get("refresh_token"),
                scope=result.get("scope")
            )
    
    async def revoke_token(self, token: str) -> bool:
        """Revoke access/refresh token"""
        data = {
            "token": token,
            "client_id": self.config.client_id,
            "client_secret": self.config.client_secret
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.config.api_base_url}/auth.revoke",
                data=data
            )
            
            result = response.json()
            return result.get("ok", False)

class SlackService(IntegrationService):
    """Slack service implementation"""
    
    API_BASE_URL = "https://slack.com/api"
    
    def __init__(self, integration: Any):
        super().__init__(integration)
        self.client = self._create_client()
    
    def _create_client(self) -> httpx.AsyncClient:
        """Create authenticated HTTP client"""
        return httpx.AsyncClient(
            base_url=self.API_BASE_URL,
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Content-Type": "application/json; charset=utf-8"
            },
            timeout=30.0
        )
    
    async def _make_request(
        self, 
        method: str, 
        endpoint: str, 
        **kwargs
    ) -> Dict[str, Any]:
        """Make authenticated request to Slack API"""
        try:
            response = await self.client.request(method, endpoint, **kwargs)
            result = response.json()
            
            if not result.get("ok", False):
                error = result.get("error", "Unknown error")
                logger.error(f"Slack API error: {error}")
                raise ValueError(f"Slack API error: {error}")
                
            return result
            
        except httpx.HTTPStatusError as e:
            logger.error(f"HTTP error: {e.response.text}")
            raise
    
    async def _refresh_token_if_needed(self) -> bool:
        """Refresh access token if expired or about to expire"""
        if not self.integration.expires_at:
            return True
            
        # Refresh if token expires in less than 5 minutes
        if self.integration.expires_at < datetime.utcnow() + timedelta(minutes=5):
            if not self.refresh_token:
                raise ValueError("Token expired and no refresh token available")
                
            try:
                provider = SlackOAuthProvider({
                    "client_id": settings.SLACK_CLIENT_ID,
                    "client_secret": settings.SLACK_CLIENT_SECRET,
                    "redirect_uri": f"{settings.API_URL}/integrations/slack/oauth/callback"
                })
                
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
                
                # Update client with new token
                self.client = self._create_client()
                return True
                
            except Exception as e:
                logger.error(f"Failed to refresh token: {e}")
                raise
                
        return True
    
    async def sync(self) -> Dict[str, Any]:
        """Sync data from Slack"""
        try:
            await self._refresh_token_if_needed()
            
            # Get user's channels
            channels_response = await self._make_request(
                "GET",
                "/conversations.list",
                params={
                    "types": "public_channel,private_channel,im,mpim",
                    "exclude_archived": "true",
                    "limit": 50
                }
            )
            
            channels = channels_response.get("channels", [])
            recent_messages = []
            
            # Get recent messages from each channel
            for channel in channels[:5]:  # Limit to first 5 channels
                channel_id = channel["id"]
                channel_name = channel.get("name", "Direct Message")
                
                try:
                    messages_response = await self._make_request(
                        "GET",
                        "/conversations.history",
                        params={
                            "channel": channel_id,
                            "limit": 5
                        }
                    )
                    
                    messages = messages_response.get("messages", [])
                    
                    # Get user info for message authors
                    user_ids = {msg.get("user") for msg in messages if msg.get("user")}
                    users = {}
                    
                    for user_id in user_ids:
                        try:
                            user_response = await self._make_request(
                                "GET",
                                "/users.info",
                                params={"user": user_id}
                            )
                            user = user_response.get("user", {})
                            users[user_id] = {
                                "name": user.get("real_name", user.get("name", "Unknown")),
                                "avatar": user.get("profile", {}).get("image_72", "")
                            }
                        except Exception as e:
                            logger.error(f"Failed to fetch user {user_id}: {e}")
                            users[user_id] = {"name": "Unknown", "avatar": ""}
                    
                    # Format messages
                    for msg in messages:
                        user_id = msg.get("user", "")
                        user = users.get(user_id, {"name": "Unknown", "avatar": ""})
                        
                        recent_messages.append({
                            "id": msg.get("ts", ""),
                            "channel_id": channel_id,
                            "channel_name": channel_name,
                            "user_id": user_id,
                            "user_name": user["name"],
                            "user_avatar": user["avatar"],
                            "text": msg.get("text", ""),
                            "ts": float(msg.get("ts", 0)),
                            "thread_ts": msg.get("thread_ts"),
                            "reactions": msg.get("reactions", [])
                        })
                    
                except Exception as e:
                    logger.error(f"Failed to fetch messages for channel {channel_id}: {e}")
            
            # Sort messages by timestamp (newest first)
            recent_messages.sort(key=lambda x: x["ts"], reverse=True)
            
            return {
                "status": "success",
                "channels_count": len(channels),
                "messages_count": len(recent_messages),
                "recent_messages": recent_messages[:20]  # Return up to 20 most recent messages
            }
            
        except Exception as e:
            logger.error(f"Slack sync failed: {e}", exc_info=True)
            return {
                "status": "error",
                "message": str(e)
            }

from typing import Dict, Any, List, Optional
import httpx
from pydantic import HttpUrl
import logging

from app.models.integration import IntegrationProvider
from app.integrations.base import (
    OAuthProvider, ProviderConfig, OAuthTokenResponse, IntegrationService
)
from app.config import settings

logger = logging.getLogger(__name__)

class NotionOAuthConfig(ProviderConfig):
    """Notion OAuth configuration"""
    auth_url: HttpUrl = "https://api.notion.com/v1/oauth/authorize"
    token_url: HttpUrl = "https://api.notion.com/v1/oauth/token"
    api_base_url: HttpUrl = "https://api.notion.com/v1"
    
    def __init__(self, **data):
        if 'scopes' not in data:
            data['scopes'] = [
                'read:user',
                'read:page',
                'write:page',
                'read:database',
                'write:database'
            ]
        super().__init__(**data)

class NotionOAuthProvider(OAuthProvider):
    """Notion OAuth provider implementation"""
    
    def get_provider_config(self, config: Dict[str, Any]) -> NotionOAuthConfig:
        """Get Notion OAuth configuration"""
        return NotionOAuthConfig(**config)
    
    async def exchange_code(
        self, 
        code: str, 
        code_verifier: Optional[str] = None
    ) -> OAuthTokenResponse:
        """Exchange authorization code for access token"""
        data = {
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": str(self.config.redirect_uri),
        }
        
        # Notion uses HTTP Basic Auth for client credentials
        auth = (self.config.client_id, self.config.client_secret)
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                str(self.config.token_url),
                data=data,
                auth=auth,
                headers={"Accept": "application/json"}
            )
            
            if response.status_code != 200:
                error = response.json()
                logger.error(f"Notion OAuth token exchange failed: {error}")
                raise ValueError(
                    f"OAuth token exchange failed: {error.get('error_description', 'Unknown error')}"
                )
            
            # Notion returns workspace information in the token response
            token_data = response.json()
            workspace = token_data.get("workspace_name", "Unknown Workspace")
            
            # Store workspace info in the token response for later use
            return OAuthTokenResponse(
                **{
                    **token_data,
                    "meta": {"workspace_name": workspace}
                }
            )
    
    async def get_user_info(self, access_token: str) -> Dict[str, Any]:
        """Get user information from Notion"""
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Notion-Version": "2022-06-28",
            "Accept": "application/json"
        }
        
        async with httpx.AsyncClient() as client:
            # Get current user
            response = await client.get(
                f"{self.config.api_base_url}/users/me",
                headers=headers
            )
            
            if response.status_code != 200:
                error = response.json()
                logger.error(f"Failed to get Notion user info: {error}")
                raise ValueError("Failed to get user info from Notion")
            
            user_info = response.json()
            return {
                "provider_user_id": user_info["id"],
                "email": user_info.get("person", {}).get("email", ""),
                "name": user_info.get("name", ""),
                "avatar_url": user_info.get("avatar_url", ""),
                "meta": {
                    "workspace": user_info.get("bot", {}).get("workspace_name", "")
                }
            }
    
    async def revoke_token(self, token: str) -> bool:
        """Notion doesn't have a token revocation endpoint"""
        return True

class NotionService(IntegrationService):
    """Notion service implementation"""
    
    API_VERSION = "2022-06-28"
    BASE_URL = "https://api.notion.com/v1"
    
    def __init__(self, integration: Any):
        super().__init__(integration)
        self.client = self._create_client()
    
    def _create_client(self) -> httpx.AsyncClient:
        """Create authenticated HTTP client"""
        return httpx.AsyncClient(
            base_url=self.BASE_URL,
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Notion-Version": self.API_VERSION,
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            timeout=30.0
        )
    
    async def _make_request(
        self, 
        method: str, 
        endpoint: str, 
        **kwargs
    ) -> Dict[str, Any]:
        """Make authenticated request to Notion API"""
        try:
            response = await self.client.request(method, endpoint, **kwargs)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as e:
            error_data = e.response.json()
            logger.error(f"Notion API error: {error_data}")
            raise
    
    async def sync(self) -> Dict[str, Any]:
        """Sync data from Notion"""
        try:
            # Get recent pages
            search_response = await self._make_request(
                "POST",
                "/search",
                json={
                    "sort": {
                        "direction": "descending",
                        "timestamp": "last_edited_time"
                    },
                    "page_size": 10
                }
            )
            
            # Process pages
            pages = []
            for result in search_response.get("results", []):
                if result.get("object") != "page":
                    continue
                
                # Get page details
                page_id = result["id"]
                try:
                    page = await self._make_request(
                        "GET",
                        f"/pages/{page_id}"
                    )
                    
                    # Get page content (basic text extraction)
                    content = await self._get_page_content(page_id)
                    
                    pages.append({
                        "id": page_id,
                        "title": self._extract_page_title(page),
                        "url": page.get("url", "#"),
                        "last_edited_time": page.get("last_edited_time", ""),
                        "content_preview": content[:200] + ("..." if len(content) > 200 else "")
                    })
                except Exception as e:
                    logger.error(f"Failed to fetch page {page_id}: {e}")
            
            return {
                "status": "success",
                "count": len(pages),
                "pages": pages
            }
            
        except Exception as e:
            logger.error(f"Notion sync failed: {e}")
            return {
                "status": "error",
                "message": str(e)
            }
    
    def _extract_page_title(self, page_data: Dict[str, Any]) -> str:
        """Extract page title from Notion page data"""
        title_property = page_data.get("properties", {}).get("title")
        if not title_property or "title" not in title_property:
            return "Untitled"
        
        title_parts = [
            text["plain_text"]
            for text in title_property["title"]
            if "plain_text" in text
        ]
        
        return "".join(title_parts) or "Untitled"
    
    async def _get_page_content(self, page_id: str) -> str:
        """Extract text content from a Notion page"""
        try:
            # Get page blocks
            blocks = await self._make_request(
                "GET",
                f"/blocks/{page_id}/children",
                params={"page_size": 20}  # Limit to first 20 blocks for performance
            )
            
            return self._extract_text_from_blocks(blocks.get("results", []))
            
        except Exception as e:
            logger.error(f"Failed to get page content: {e}")
            return ""
    
    def _extract_text_from_blocks(self, blocks: List[Dict[str, Any]]) -> str:
        """Recursively extract text from Notion blocks"""
        text_parts = []
        
        for block in blocks:
            block_type = block.get("type")
            block_data = block.get(block_type, {})
            
            # Extract text from the block
            if "rich_text" in block_data and block_data["rich_text"]:
                text = "".join([rt["plain_text"] for rt in block_data["rich_text"]])
                if text:
                    text_parts.append(text)
            
            # Handle nested blocks (e.g., toggles, bulleted lists)
            if "children" in block and block["has_children"]:
                try:
                    # Note: In a real implementation, you'd need to fetch child blocks
                    # This is a simplified version
                    pass
                except Exception as e:
                    logger.debug(f"Failed to process child blocks: {e}")
        
        return "\n".join(text_parts)

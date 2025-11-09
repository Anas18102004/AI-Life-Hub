import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import HttpUrl

from app.config import settings
from app.core.security import get_current_user
from app.db.integration_repository import integration_repository
from app.integrations.base import OAuthProvider, IntegrationService
from app.models.integration import (
    IntegrationProvider,
    IntegrationInDB,
    IntegrationCreate,
    IntegrationUpdate,
    IntegrationStatus,
    OAuthStartResponse,
    OAuthCallbackRequest,
    IntegrationListResponse,
    IntegrationSyncResponse
)
from app.models.user import UserInDB
from app.core.crypto import generate_pkce_pair, generate_state_token

router = APIRouter()
logger = logging.getLogger(__name__)

# Provider configurations
PROVIDER_CONFIGS = {
    IntegrationProvider.GMAIL: {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "redirect_uri": f"{settings.API_URL}/api/v1/integrations/oauth/callback/google",
        "scopes": [
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile"
        ]
    },
    IntegrationProvider.GOOGLE_CALENDAR: {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "redirect_uri": f"{settings.API_URL}/api/v1/integrations/oauth/callback/google",
        "scopes": [
            "https://www.googleapis.com/auth/calendar.events.readonly",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile"
        ]
    },
    IntegrationProvider.GOOGLE_DRIVE: {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "redirect_uri": f"{settings.API_URL}/api/v1/integrations/oauth/callback/google",
        "scopes": [
            "https://www.googleapis.com/auth/drive.metadata.readonly",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile"
        ]
    },
    IntegrationProvider.NOTION: {
        "client_id": settings.NOTION_CLIENT_ID,
        "client_secret": settings.NOTION_CLIENT_SECRET,
        "redirect_uri": f"{settings.API_URL}/api/v1/integrations/oauth/callback/notion",
        "scopes": [
            "read:user",
            "read:page",
            "read:database"
        ]
    },
    IntegrationProvider.SLACK: {
        "client_id": settings.SLACK_CLIENT_ID,
        "client_secret": settings.SLACK_CLIENT_SECRET,
        "redirect_uri": f"{settings.API_URL}/api/v1/integrations/oauth/callback/slack",
        "scopes": [
            "channels:history",
            "channels:read",
            "users:read",
            "users:read.email"
        ]
    },
    # Add other providers as needed
}

@router.get("/providers", response_model=Dict[str, Any])
async def list_providers():
    """List all available integration providers"""
    return {
        "providers": [
            {
                "id": provider.value,
                "name": provider.name.replace("_", " ").title(),
                "scopes": config["scopes"],
                "auth_url": f"/api/v1/integrations/oauth/start/{provider.value}",
                "icon": f"/static/icons/{provider.value}.svg"
            }
            for provider, config in PROVIDER_CONFIGS.items()
        ]
    }

@router.get("/oauth/start/{provider}", response_model=OAuthStartResponse)
async def start_oauth_flow(
    provider: IntegrationProvider,
    request: Request,
    current_user: UserInDB = Depends(get_current_user),
    redirect_uri: Optional[HttpUrl] = None,
    use_pkce: bool = True
):
    """Start OAuth flow for the specified provider"""
    if provider not in PROVIDER_CONFIGS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Provider {provider} is not supported"
        )
    
    # Generate state and PKCE code verifier/challenge
    state = generate_state_token()
    code_verifier = None
    code_challenge = None
    
    if use_pkce:
        code_verifier, code_challenge = generate_pkce_pair()
    
    # Use provided redirect_uri or default from config
    final_redirect_uri = str(redirect_uri) if redirect_uri else PROVIDER_CONFIGS[provider]["redirect_uri"]
    
    # Store state in database
    await integration_repository.create_oauth_state(
        state=state,
        user_id=current_user.id,
        provider=provider,
        redirect_uri=final_redirect_uri,
        code_verifier=code_verifier
    )
    
    # Get provider class and initialize
    provider_class = OAuthProvider.get_provider_class(provider)
    oauth_provider = provider_class(PROVIDER_CONFIGS[provider])
    
    # Generate authorization URL
    auth_url = oauth_provider.get_authorization_url(
        state=state,
        code_challenge=code_challenge if use_pkce else None
    )
    
    return {
        "auth_url": auth_url,
        "state": state,
        "provider": provider,
        "redirect_uri": final_redirect_uri
    }

@router.get("/oauth/callback/{provider}", response_class=RedirectResponse)
async def oauth_callback(
    provider: IntegrationProvider,
    code: str,
    state: str,
    error: Optional[str] = None,
    error_description: Optional[str] = None,
    current_user: UserInDB = Depends(get_current_user)
):
    """OAuth callback endpoint - handles the redirect from the provider"""
    # Check for errors
    if error:
        error_msg = f"OAuth error: {error}"
        if error_description:
            error_msg += f" - {error_description}"
        logger.error(error_msg)
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/integrations?error={error_msg}"
        )
    
    # Verify state
    state_data = await integration_repository.get_oauth_state(state)
    if not state_data:
        logger.error(f"Invalid or expired state: {state}")
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/integrations?error=Invalid or expired state"
        )
    
    # Verify the state belongs to the current user
    if str(state_data["user_id"]) != str(current_user.id):
        logger.error(f"State user ID mismatch: {state_data['user_id']} != {current_user.id}")
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/integrations?error=Invalid state"
        )
    
    try:
        # Get provider class and initialize
        provider_class = OAuthProvider.get_provider_class(provider)
        oauth_provider = provider_class(PROVIDER_CONFIGS[provider])
        
        # Exchange code for tokens
        token_response = await oauth_provider.exchange_code(
            code=code,
            code_verifier=state_data.get("code_verifier")
        )
        
        # Get user info from provider
        user_info = await oauth_provider.get_user_info(token_response.access_token)
        
        # Encrypt and store tokens
        access_token_enc, refresh_token_enc, expires_at = oauth_provider.get_encrypted_tokens(token_response)
        
        # Create or update integration
        integration = await integration_repository.create_integration(
            user_id=current_user.id,
            provider=provider,
            provider_user_id=user_info["provider_user_id"],
            access_token=token_response.access_token,
            refresh_token=token_response.refresh_token,
            expires_at=expires_at,
            scopes=token_response.scope.split() if token_response.scope else [],
            meta={
                "email": user_info.get("email", ""),
                "name": user_info.get("name", ""),
                "avatar_url": user_info.get("avatar_url", ""),
                **user_info.get("meta", {})
            }
        )
        
        # Redirect back to frontend with success
        redirect_url = f"{settings.FRONTEND_URL}/integrations?success=true&provider={provider.value}"
        return RedirectResponse(url=redirect_url)
        
    except Exception as e:
        logger.error(f"OAuth callback failed: {str(e)}", exc_info=True)
        return RedirectResponse(
            url=f"{settings.FRONTEND_URL}/integrations?error={str(e)}"
        )

@router.get("/", response_model=IntegrationListResponse)
async def list_integrations(
    current_user: UserInDB = Depends(get_current_user),
    provider: Optional[IntegrationProvider] = None
):
    """List all integrations for the current user"""
    integrations = await integration_repository.get_user_integrations(
        user_id=current_user.id,
        provider=provider
    )
    
    return {"integrations": integrations}

@router.get("/{integration_id}", response_model=IntegrationInDB)
async def get_integration(
    integration_id: str,
    current_user: UserInDB = Depends(get_current_user)
):
    """Get integration by ID"""
    integration = await integration_repository.get_integration(integration_id, current_user.id)
    if not integration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integration not found"
        )
    
    return integration

@router.post("/{integration_id}/sync", response_model=IntegrationSyncResponse)
async def sync_integration(
    integration_id: str,
    current_user: UserInDB = Depends(get_current_user)
):
    """Trigger a manual sync for an integration"""
    integration = await integration_repository.get_integration(integration_id, current_user.id)
    if not integration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integration not found"
        )
    
    try:
        # Get the appropriate service class
        service_class = IntegrationService.get_service_class(integration.provider)
        service = service_class(integration)
        
        # Perform the sync
        result = await service.sync()
        
        # Update last sync time
        await integration_repository.update_integration(
            integration_id=integration_id,
            user_id=current_user.id,
            update_data={"last_sync": datetime.utcnow()}
        )
        
        return {
            "status": "success",
            "data": result
        }
        
    except Exception as e:
        logger.error(f"Sync failed for integration {integration_id}: {str(e)}", exc_info=True)
        
        # Update failure count
        await integration_repository.mark_failed_refresh(integration_id)
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sync failed: {str(e)}"
        )

@router.delete("/{integration_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_integration(
    integration_id: str,
    current_user: UserInDB = Depends(get_current_user)
):
    """Delete an integration"""
    integration = await integration_repository.get_integration(integration_id, current_user.id)
    if not integration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Integration not found"
        )
    
    # Revoke tokens if the provider supports it
    try:
        provider_class = OAuthProvider.get_provider_class(integration.provider)
        provider = provider_class(PROVIDER_CONFIGS[integration.provider])
        
        # Try to revoke both access and refresh tokens
        await provider.revoke_token(integration.access_token_enc)
        if integration.refresh_token_enc:
            await provider.revoke_token(integration.refresh_token_enc)
    except Exception as e:
        logger.warning(f"Failed to revoke tokens for integration {integration_id}: {str(e)}")
    
    # Delete the integration
    await integration_repository.delete_integration(integration_id, current_user.id)
    
    return None

# Webhook endpoints for providers
@router.post("/webhook/{provider}")
async def handle_webhook(
    provider: IntegrationProvider,
    request: Request,
    raw_body: bytes
):
    """Handle incoming webhooks from providers"""
    # Verify webhook signature if needed
    signature = request.headers.get("X-Hub-Signature-256") or \
                request.headers.get("X-Slack-Signature") or \
                request.headers.get("X-Goog-Channel-Token")
    
    # Process the webhook based on provider
    # This is a simplified example - actual implementation would be provider-specific
    try:
        if provider == IntegrationProvider.SLACK:
            # Verify Slack signature
            pass
        elif provider in [
            IntegrationProvider.GMAIL, 
            IntegrationProvider.GOOGLE_CALENDAR,
            IntegrationProvider.GOOGLE_DRIVE
        ]:
            # Verify Google Pub/Sub message
            pass
        
        # Process the webhook
        # In a real implementation, you would:
        # 1. Parse the webhook payload
        # 2. Find the relevant integration
        # 3. Trigger appropriate actions based on the webhook event
        
        return {"status": "success"}
        
    except Exception as e:
        logger.error(f"Webhook processing failed: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook payload"
        )

# Background task for refreshing tokens
async def refresh_expiring_tokens():
    """Background task to refresh expiring tokens"""
    logger.info("Starting token refresh job")
    
    # Get tokens that will expire soon
    integrations = await integration_repository.get_expiring_tokens(minutes=30)
    
    for integration in integrations:
        try:
            # Get provider class and refresh token
            provider_class = OAuthProvider.get_provider_class(integration.provider)
            provider = provider_class(PROVIDER_CONFIGS[integration.provider])
            
            # Refresh the token
            token_response = await provider.refresh_token(integration.refresh_token)
            
            # Update the integration with new tokens
            await integration_repository.update_tokens(
                integration_id=integration.id,
                *provider.get_encrypted_tokens(token_response)
            )
            
            logger.info(f"Refreshed token for {integration.provider} integration {integration.id}")
            
        except Exception as e:
            logger.error(
                f"Failed to refresh token for {integration.provider} integration {integration.id}: {str(e)}",
                exc_info=True
            )
            
            # Mark as needing reauthentication after multiple failures
            await integration_repository.mark_failed_refresh(integration.id)
    
    logger.info("Completed token refresh job")

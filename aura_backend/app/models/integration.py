from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field, validator
from bson import ObjectId

class IntegrationStatus(str, Enum):
    CONNECTED = "connected"
    REAUTH_REQUIRED = "reauth_required"
    DISCONNECTED = "disconnected"

class IntegrationProvider(str, Enum):
    GMAIL = "gmail"
    GOOGLE_CALENDAR = "google_calendar"
    GOOGLE_DRIVE = "google_drive"
    NOTION = "notion"
    SLACK = "slack"
    TRELLO = "trello"
    ZOOM = "zoom"
    TWILIO = "twilio"

class OAuthState(BaseModel):
    """Temporary OAuth state for CSRF protection"""
    state: str
    user_id: str
    provider: IntegrationProvider
    redirect_uri: str
    code_verifier: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime = Field(default_factory=lambda: datetime.utcnow().timestamp() + 300)  # 5 min expiry

class IntegrationBase(BaseModel):
    """Base model for integration data"""
    provider: IntegrationProvider
    scopes: List[str] = Field(default_factory=list)
    meta: Dict[str, Any] = Field(default_factory=dict)

class IntegrationCreate(IntegrationBase):
    """Model for creating a new integration"""
    provider_user_id: str
    access_token: str
    refresh_token: Optional[str] = None
    expires_at: Optional[datetime] = None

class IntegrationUpdate(BaseModel):
    """Model for updating an integration"""
    status: Optional[IntegrationStatus] = None
    last_sync: Optional[datetime] = None
    failure_count: Optional[int] = None
    meta: Optional[Dict[str, Any]] = None
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    expires_at: Optional[datetime] = None

class IntegrationInDB(IntegrationBase):
    """Database model for integration"""
    id: str = Field(..., alias="_id")
    user_id: str
    provider_user_id: str
    status: IntegrationStatus = IntegrationStatus.CONNECTED
    access_token_enc: bytes
    refresh_token_enc: Optional[bytes] = None
    expires_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_sync: Optional[datetime] = None
    failure_count: int = 0

    class Config:
        json_encoders = {ObjectId: str}
        allow_population_by_field_name = True

class IntegrationResponse(IntegrationInDB):
    """Response model for integration data"""
    is_connected: bool = Field(False, exclude=True)
    
    @validator('is_connected', pre=True, always=True)
    def check_connected(cls, v, values):
        return values.get('status') == IntegrationStatus.CONNECTED and (
            not values.get('expires_at') or 
            values['expires_at'] > datetime.utcnow()
        )

class OAuthStartResponse(BaseModel):
    """Response model for OAuth start endpoint"""
    auth_url: str
    state: str

class OAuthCallbackRequest(BaseModel):
    """Request model for OAuth callback"""
    code: str
    state: str

class IntegrationListResponse(BaseModel):
    """Response model for list of integrations"""
    integrations: List[IntegrationResponse]
    total: int

class IntegrationSyncResponse(BaseModel):
    """Response model for integration sync"""
    success: bool
    message: str
    synced_items: Optional[int] = None
    last_sync: Optional[datetime] = None

def get_required_scopes(provider: IntegrationProvider) -> List[str]:
    """Get required OAuth scopes for each provider"""
    SCOPES = {
        IntegrationProvider.GMAIL: [
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/gmail.send"
        ],
        IntegrationProvider.GOOGLE_CALENDAR: [
            "https://www.googleapis.com/auth/calendar.events"
        ],
        IntegrationProvider.GOOGLE_DRIVE: [
            "https://www.googleapis.com/auth/drive.readonly"
        ],
        IntegrationProvider.NOTION: [
            "integration.read",
            "integration.write"
        ],
        IntegrationProvider.SLACK: [
            "channels:history",
            "chat:write"
        ],
        IntegrationProvider.ZOOM: [
            "meeting:write:admin",
            "user:read:admin"
        ]
    }
    return SCOPES.get(provider, [])

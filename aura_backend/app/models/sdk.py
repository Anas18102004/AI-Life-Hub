from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional, Any, Literal
from pydantic import BaseModel, Field, HttpUrl, validator
from bson import ObjectId

class DevicePlatform(str, Enum):
    IOS = "ios"
    ANDROID = "android"
    WEB = "web"
    DESKTOP = "desktop"

class DeviceCapability(str, Enum):
    WAKE_WORD = "wake_word"
    TTS_PLAYBACK = "tts_playback"
    NOTIFICATIONS = "notifications"
    SCREEN_READER = "screen_reader"
    VOICE_INPUT = "voice_input"

class SDKEventType(str, Enum):
    WAKE_WORD = "wake_word"
    BUTTON_PRESS = "button_press"
    SESSION_SYNC = "session_sync"
    NOTIFICATION_ACK = "notification_ack"
    DEVICE_REGISTER = "device_register"
    DEVICE_UNREGISTER = "device_unregister"

class DeviceRegister(BaseModel):
    device_id: str
    user_id: str
    platform: DevicePlatform
    push_token: Optional[str] = None
    sdk_version: str
    capabilities: List[DeviceCapability] = []
    device_info: Dict[str, Any] = {}

class DeviceUnregister(BaseModel):
    device_id: str
    user_id: str

class SessionContext(BaseModel):
    last_command: Optional[str] = None
    current_screen: Optional[str] = None
    active_tasks: List[str] = Field(default_factory=list)
    last_audio_url: Optional[HttpUrl] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)

class SDKEventBase(BaseModel):
    client_event_id: str
    user_id: str
    device_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = Field(default_factory=dict)

class WakeWordEvent(SDKEventBase):
    event_type: Literal[SDKEventType.WAKE_WORD] = SDKEventType.WAKE_WORD
    payload: Dict[str, Any] = Field(
        ...,
        example={"wake_word": "Hey AURA", "confidence": 0.98}
    )

class ButtonPressEvent(SDKEventBase):
    event_type: Literal[SDKEventType.BUTTON_PRESS] = SDKEventType.BUTTON_PRESS
    payload: Dict[str, Any] = Field(
        ...,
        example={"button_id": "quick_reply_1", "action": "confirm"}
    )

class SessionSyncEvent(SDKEventBase):
    event_type: Literal[SDKEventType.SESSION_SYNC] = SDKEventType.SESSION_SYNC
    session_id: Optional[str] = None
    context: SessionContext

class NotificationAckEvent(SDKEventBase):
    event_type: Literal[SDKEventType.NOTIFICATION_ACK] = SDKEventType.NOTIFICATION_ACK
    notification_id: str
    status: str  # delivered, clicked, etc.

class SDKSession(BaseModel):
    id: str = Field(..., alias="_id")
    session_id: Optional[str] = None
    user_id: str
    device_id: str
    context: Dict[str, Any]
    last_active: datetime
    client_event_ids: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        json_encoders = {ObjectId: str}
        allow_population_by_field_name = True

class PushNotification(BaseModel):
    target_device_id: str
    title: str
    body: str
    payload: Dict[str, Any]
    ttl_seconds: int = 86400  # 24 hours
    priority: str = "high"  # or "normal"
    collapse_key: Optional[str] = None

class WebhookResponse(BaseModel):
    success: bool
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None
    server_time: datetime = Field(default_factory=datetime.utcnow)

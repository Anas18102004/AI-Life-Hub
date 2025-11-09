from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
from bson import ObjectId
from enum import Enum

class EventStatus(str, Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class CalendarEventBase(BaseModel):
    """Base model for calendar events"""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    date: str  # YYYY-MM-DD
    start_time: Optional[str] = None  # HH:MM
    end_time: Optional[str] = None  # HH:MM
    location: Optional[str] = None
    status: EventStatus = EventStatus.SCHEDULED
    metadata: Optional[Dict[str, Any]] = None

class CalendarEventCreate(CalendarEventBase):
    """Model for creating a calendar event"""
    pass

class CalendarEventUpdate(BaseModel):
    """Model for updating a calendar event"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    location: Optional[str] = None
    status: Optional[EventStatus] = None
    metadata: Optional[Dict[str, Any]] = None

class CalendarEventInDB(CalendarEventBase):
    """Model for calendar event in database"""
    id: str = Field(..., alias="_id")
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {ObjectId: str}
        allow_population_by_field_name = True

class CalendarEventResponse(CalendarEventInDB):
    """Response model for calendar event"""
    pass

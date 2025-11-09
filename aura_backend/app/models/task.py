from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, validator
from bson import ObjectId
from enum import Enum

class TaskStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"

class TaskBase(BaseModel):
    """Base model for task data"""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    date: str  # YYYY-MM-DD
    time: Optional[str] = None  # HH:MM (24h format)
    status: TaskStatus = TaskStatus.PENDING
    metadata: Optional[Dict[str, Any]] = None

class TaskCreate(TaskBase):
    """Model for creating a new task"""
    pass

class TaskUpdate(BaseModel):
    """Model for updating a task"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=1000)
    date: Optional[str] = None
    time: Optional[str] = None
    status: Optional[TaskStatus] = None
    metadata: Optional[Dict[str, Any]] = None
    
    class Config:
        extra = "forbid"  # Don't allow extra fields

class TaskInDB(TaskBase):
    """Model for task data in database"""
    id: str = Field(..., alias="_id")
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {ObjectId: str}
        allow_population_by_field_name = True

class TaskResponse(TaskInDB):
    """Response model for task data"""
    pass

class TaskGroupedResponse(BaseModel):
    """Response model for grouped tasks"""
    today: List[TaskResponse] = []
    upcoming: List[TaskResponse] = []
    completed: List[TaskResponse] = []

# Validators
@validator('date')
def validate_date(cls, v):
    try:
        datetime.strptime(v, '%Y-%m-%d')
        return v
    except ValueError:
        raise ValueError('Date must be in YYYY-MM-DD format')

@validator('time')
def validate_time(cls, v):
    if v is None:
        return v
    try:
        datetime.strptime(v, '%H:%M')
        return v
    except ValueError:
        raise ValueError('Time must be in HH:MM format (24h)')

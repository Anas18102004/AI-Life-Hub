from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from bson import ObjectId

class NoteBase(BaseModel):
    """Base model for notes"""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    tags: List[str] = Field(default_factory=list)
    metadata: Optional[Dict[str, Any]] = None

class NoteCreate(NoteBase):
    """Model for creating a note"""
    pass

class NoteUpdate(BaseModel):
    """Model for updating a note"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    tags: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None

class NoteInDB(NoteBase):
    """Model for note in database"""
    id: str = Field(..., alias="_id")
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {ObjectId: str}
        allow_population_by_field_name = True

class NoteResponse(NoteInDB):
    """Response model for note"""
    pass

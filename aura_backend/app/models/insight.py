from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional
from pydantic import BaseModel, Field, HttpUrl
from bson import ObjectId

class InsightPeriod(str, Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    YEARLY = "yearly"

class DateRange(BaseModel):
    start: datetime
    end: datetime

class InsightMetrics(BaseModel):
    tasks_completed: int = 0
    total_tasks: int = 0
    productivity_score: float = 0.0
    active_integrations: int = 0
    avg_response_time: float = 0.0  # in seconds
    voice_interactions: int = 0

class InsightBase(BaseModel):
    user_id: str
    period: InsightPeriod
    date_range: DateRange
    metrics: InsightMetrics
    ai_summary: Optional[str] = None
    audio_url: Optional[HttpUrl] = None

class InsightCreate(InsightBase):
    pass

class InsightUpdate(BaseModel):
    metrics: Optional[Dict[str, Any]] = None
    ai_summary: Optional[str] = None
    audio_url: Optional[str] = None

class InsightInDB(InsightBase):
    id: str = Field(..., alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        json_encoders = {ObjectId: str}
        allow_population_by_field_name = True

class InsightResponse(InsightInDB):
    pass

class InsightStatsResponse(BaseModel):
    productivity_score: float
    tasks_completed: int
    task_completion_rate: float
    active_integrations: int
    voice_interactions: int
    avg_response_time: float
    period: str

class InsightHistoryResponse(BaseModel):
    data: List[Dict[str, Any]]
    total: int
    page: int
    page_size: int
    has_more: bool

class InsightSummaryResponse(BaseModel):
    summary: str
    audio_url: Optional[str] = None

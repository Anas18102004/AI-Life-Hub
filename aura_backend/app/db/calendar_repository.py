from datetime import datetime
from typing import List, Optional
from bson import ObjectId

from app.models.calendar import CalendarEventCreate, CalendarEventUpdate, CalendarEventInDB
from app.db.database import db

class CalendarRepository:
    """Repository for calendar event database operations"""
    
    @property
    def collection(self):
        """Lazy load collection"""
        return db.db.calendar_events
    
    async def create_event(self, user_id: str, event_data: CalendarEventCreate) -> CalendarEventInDB:
        """Create a new calendar event"""
        now = datetime.utcnow()
        event_dict = event_data.dict()
        event_dict.update({
            "user_id": user_id,
            "created_at": now,
            "updated_at": now
        })
        
        result = await self.collection.insert_one(event_dict)
        return await self.get_event_by_id(str(result.inserted_id), user_id)
    
    async def get_event_by_id(self, event_id: str, user_id: str) -> Optional[CalendarEventInDB]:
        """Get an event by ID"""
        event = await self.collection.find_one({
            "_id": ObjectId(event_id),
            "user_id": user_id
        })
        
        if not event:
            return None
            
        event["_id"] = str(event["_id"])
        return CalendarEventInDB(**event)
    
    async def get_user_events(self, user_id: str, date: Optional[str] = None) -> List[CalendarEventInDB]:
        """Get all events for a user, optionally filtered by date"""
        query = {"user_id": user_id}
        if date:
            query["date"] = date
            
        events = await self.collection.find(query).sort("date", 1).to_list(length=100)
        
        for event in events:
            event["_id"] = str(event["_id"])
            
        return [CalendarEventInDB(**event) for event in events]
    
    async def update_event(self, event_id: str, user_id: str, event_data: CalendarEventUpdate) -> Optional[CalendarEventInDB]:
        """Update an event"""
        update_data = event_data.dict(exclude_unset=True)
        
        if not update_data:
            return await self.get_event_by_id(event_id, user_id)
            
        update_data["updated_at"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(event_id), "user_id": user_id},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            return None
            
        return await self.get_event_by_id(event_id, user_id)
    
    async def delete_event(self, event_id: str, user_id: str) -> bool:
        """Delete an event"""
        result = await self.collection.delete_one({
            "_id": ObjectId(event_id),
            "user_id": user_id
        })
        
        return result.deleted_count > 0

calendar_repository = CalendarRepository()

from datetime import datetime
from typing import List, Optional
from bson import ObjectId

from app.models.note import NoteCreate, NoteUpdate, NoteInDB
from app.db.database import db

class NoteRepository:
    """Repository for note database operations"""
    
    @property
    def collection(self):
        """Lazy load collection"""
        return db.db.notes
    
    async def create_note(self, user_id: str, note_data: NoteCreate) -> NoteInDB:
        """Create a new note"""
        now = datetime.utcnow()
        note_dict = note_data.dict()
        note_dict.update({
            "user_id": user_id,
            "created_at": now,
            "updated_at": now
        })
        
        result = await self.collection.insert_one(note_dict)
        return await self.get_note_by_id(str(result.inserted_id), user_id)
    
    async def get_note_by_id(self, note_id: str, user_id: str) -> Optional[NoteInDB]:
        """Get a note by ID"""
        note = await self.collection.find_one({
            "_id": ObjectId(note_id),
            "user_id": user_id
        })
        
        if not note:
            return None
            
        note["_id"] = str(note["_id"])
        return NoteInDB(**note)
    
    async def get_user_notes(self, user_id: str, limit: int = 50) -> List[NoteInDB]:
        """Get all notes for a user"""
        notes = await self.collection.find(
            {"user_id": user_id}
        ).sort("updated_at", -1).limit(limit).to_list(length=limit)
        
        for note in notes:
            note["_id"] = str(note["_id"])
            
        return [NoteInDB(**note) for note in notes]
    
    async def update_note(self, note_id: str, user_id: str, note_data: NoteUpdate) -> Optional[NoteInDB]:
        """Update a note"""
        update_data = note_data.dict(exclude_unset=True)
        
        if not update_data:
            return await self.get_note_by_id(note_id, user_id)
            
        update_data["updated_at"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(note_id), "user_id": user_id},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            return None
            
        return await self.get_note_by_id(note_id, user_id)
    
    async def delete_note(self, note_id: str, user_id: str) -> bool:
        """Delete a note"""
        result = await self.collection.delete_one({
            "_id": ObjectId(note_id),
            "user_id": user_id
        })
        
        return result.deleted_count > 0

note_repository = NoteRepository()

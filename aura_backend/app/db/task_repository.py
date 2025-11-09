from datetime import datetime, timedelta
from typing import List, Optional, Dict, Any
from bson import ObjectId

from app.models.task import TaskCreate, TaskUpdate, TaskInDB, TaskStatus
from app.db.database import db
from app.config import settings

class TaskRepository:
    """Repository for task database operations"""
    
    @property
    def collection(self):
        """Lazy load collection"""
        return db.db.tasks
    
    async def create_task(self, user_id: str, task_data: TaskCreate) -> TaskInDB:
        """Create a new task"""
        now = datetime.utcnow()
        task_dict = task_data.dict()
        task_dict.update({
            "user_id": user_id,
            "created_at": now,
            "updated_at": now
        })
        
        result = await self.collection.insert_one(task_dict)
        return await self.get_task_by_id(str(result.inserted_id), user_id)
    
    async def get_task_by_id(self, task_id: str, user_id: str) -> Optional[TaskInDB]:
        """Get a task by ID"""
        task = await self.collection.find_one({
            "_id": ObjectId(task_id),
            "user_id": user_id
        })
        
        if not task:
            return None
            
        task["_id"] = str(task["_id"])
        return TaskInDB(**task)
    
    async def update_task(
        self, 
        task_id: str, 
        user_id: str, 
        task_data: TaskUpdate
    ) -> Optional[TaskInDB]:
        """Update a task"""
        update_data = task_data.dict(exclude_unset=True)
        
        if not update_data:
            return await self.get_task_by_id(task_id, user_id)
            
        update_data["updated_at"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(task_id), "user_id": user_id},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            return None
            
        return await self.get_task_by_id(task_id, user_id)
    
    async def delete_task(self, task_id: str, user_id: str) -> bool:
        """Delete a task"""
        result = await self.collection.delete_one({
            "_id": ObjectId(task_id),
            "user_id": user_id
        })
        
        return result.deleted_count > 0
    
    async def get_user_tasks_grouped(self, user_id: str) -> Dict[str, List[Dict]]:
        """Get all user tasks grouped by status"""
        now = datetime.utcnow()
        today_start = datetime(now.year, now.month, now.day)
        today_end = today_start + timedelta(days=1)
        
        # Get all user tasks
        cursor = self.collection.find({"user_id": user_id})
        tasks = await cursor.to_list(length=200)  # Limit to 200 tasks per user
        
        # Initialize result
        result = {
            "today": [],
            "upcoming": [],
            "completed": []
        }
        
        for task in tasks:
            task["_id"] = str(task["_id"])
            task_doc = TaskInDB(**task)
            
            if task_doc.status == TaskStatus.COMPLETED:
                result["completed"].append(task_doc.dict())
                continue
                
            task_date = datetime.strptime(task_doc.date, "%Y-%m-%d")
            
            if task_date.date() == today_start.date():
                result["today"].append(task_doc.dict())
            elif task_date > today_start:
                result["upcoming"].append(task_doc.dict())
        
        # Sort tasks
        def sort_key(t):
            time_str = t.get("time", "23:59")
            return (
                t["date"],
                datetime.strptime(time_str, "%H:%M").time() if time_str else None
            )
        
        result["today"].sort(key=sort_key)
        result["upcoming"].sort(key=sort_key)
        result["completed"].sort(key=lambda x: x["updated_at"], reverse=True)
        
        return result

# Singleton instance
task_repository = TaskRepository()

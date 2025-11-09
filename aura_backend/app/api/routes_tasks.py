from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.responses import JSONResponse
from typing import List, Optional, Dict, Any
import logging
import uuid
from datetime import datetime

from app.models.task import (
    TaskCreate, 
    TaskUpdate, 
    TaskResponse, 
    TaskGroupedResponse,
    TaskStatus
)
from app.db.task_repository import task_repository
from app.core.security import get_current_user
from app.core.websocket import connection_manager
from app.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

# WebSocket endpoint for real-time updates
@router.websocket("/ws/tasks/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str, client_id: str = "default"):
    """WebSocket endpoint for real-time task updates"""
    await connection_manager.connect(websocket, user_id, client_id)
    
    try:
        while True:
            # Keep connection alive
            data = await websocket.receive_text()
            # Handle ping/pong or other client messages if needed
            if data == "ping":
                await websocket.send_text("pong")
                
    except WebSocketDisconnect:
        connection_manager.disconnect(user_id, client_id)
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        connection_manager.disconnect(user_id, client_id)

@router.get("/tasks", response_model=TaskGroupedResponse)
async def get_tasks(
    current_user: dict = Depends(get_current_user)
):
    """Get all tasks for the current user, grouped by status"""
    try:
        tasks = await task_repository.get_user_tasks_grouped(str(current_user["_id"]))
        return tasks
    except Exception as e:
        logger.error(f"Error getting tasks: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve tasks"
        )

@router.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_data: TaskCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new task"""
    try:
        user_id = str(current_user["_id"])
        task = await task_repository.create_task(user_id, task_data)
        
        # Notify WebSocket clients
        await connection_manager.broadcast_to_user(
            {
                "event": "task_created",
                "task": task.dict(),
                "timestamp": datetime.utcnow().isoformat()
            },
            user_id=user_id
        )
        
        return task
        
    except Exception as e:
        logger.error(f"Error creating task: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create task"
        )

@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    task_data: TaskUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update an existing task"""
    try:
        user_id = str(current_user["_id"])
        task = await task_repository.update_task(task_id, user_id, task_data)
        
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Determine event type based on status change
        event_type = "task_updated"
        if task_data.status == TaskStatus.COMPLETED:
            event_type = "task_completed"
        elif task_data.status == TaskStatus.PENDING and task.status == TaskStatus.COMPLETED:
            event_type = "task_reopened"
        
        # Notify WebSocket clients
        await connection_manager.broadcast_to_user(
            {
                "event": event_type,
                "task": task.dict(),
                "timestamp": datetime.utcnow().isoformat()
            },
            user_id=user_id
        )
        
        # TODO: Trigger SDK sync for mobile
        
        return task
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating task: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update task"
        )

@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a task"""
    try:
        user_id = str(current_user["_id"])
        success = await task_repository.delete_task(task_id, user_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Notify WebSocket clients
        await connection_manager.broadcast_to_user(
            {
                "event": "task_deleted",
                "task_id": task_id,
                "timestamp": datetime.utcnow().isoformat()
            },
            user_id=user_id
        )
        
        return None
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting task: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete task"
        )

@router.post("/tasks/voice", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task_by_voice(
    audio_file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Create a new task from voice input"""
    try:
        # 1. Transcribe audio to text
        from app.services.speech import speech_service
        
        # Validate file type
        content_type = audio_file.content_type or ""
        if not content_type.startswith("audio/"):
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="File must be an audio file"
            )
        
        # Read audio data
        audio_data = await audio_file.read()
        
        # Transcribe using Deepgram
        stt_result = await speech_service.transcribe_audio(
            audio_data=audio_data,
            content_type=content_type
        )
        
        # 2. Extract task details using LLM
        task_details = await _extract_task_details(stt_result.text)
        
        # 3. Create task
        task_data = TaskCreate(
            title=task_details["title"],
            description=task_details.get("description"),
            date=task_details.get("date"),
            time=task_details.get("time"),
            metadata={
                "created_via": "voice",
                "transcription": stt_result.text
            }
        )
        
        # 4. Create the task
        task = await task_repository.create_task(str(current_user["_id"]), task_data)
        
        # 5. Notify WebSocket clients
        await connection_manager.broadcast_to_user(
            {
                "event": "task_created",
                "task": task.dict(),
                "timestamp": datetime.utcnow().isoformat(),
                "source": "voice"
            },
            user_id=str(current_user["_id"])
        )
        
        return task
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating task from voice: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create task from voice input"
        )

async def _extract_task_details(transcription: str) -> Dict[str, Any]:
    """Use LLM to extract task details from transcription"""
    # In a real implementation, this would use the LLM service
    # This is a simplified version that just returns the transcription as the title
    return {
        "title": transcription,
        "description": None,
        "date": datetime.utcnow().strftime("%Y-%m-%d"),
        "time": None
    }

# WebSocket event handlers
@router.on_event("startup")
async def startup_event():
    logger.info("Tasks WebSocket manager started")

@router.on_event("shutdown")
async def shutdown_event():
    logger.info("Tasks WebSocket manager shutting down")

"""
Insights API endpoints for AURA analytics and metrics.
"""
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.encoders import jsonable_encoder
from fastapi_cache.decorator import cache
from pydantic import HttpUrl

from app.api.deps import get_current_user
from app.config import settings
from app.models.insight import (
    InsightPeriod,
    InsightStatsResponse,
    InsightSummaryResponse,
    InsightHistoryResponse
)
from app.models.user import UserInDB
from app.repositories.insight_repository import insight_repository
from app.services.ai.tts import generate_tts_audio
from app.services.sdk.notifications import send_push_notification

router = APIRouter()

@router.get("/stats", response_model=InsightStatsResponse)
@cache(expire=900)  # Cache for 15 minutes
async def get_insight_stats(
    period: InsightPeriod = Query(InsightPeriod.WEEKLY, description="Time period for metrics"),
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Get analytics metrics for the current user.
    
    - **period**: Time period for metrics (daily, weekly, monthly, yearly)
    """
    try:
        # Calculate date range based on period
        end_date = datetime.utcnow()
        if period == InsightPeriod.DAILY:
            start_date = end_date - timedelta(days=1)
        elif period == InsightPeriod.WEEKLY:
            start_date = end_date - timedelta(weeks=1)
        elif period == InsightPeriod.MONTHLY:
            start_date = end_date - timedelta(days=30)
        else:  # yearly
            start_date = end_date - timedelta(days=365)
        
        # Get metrics for the current period
        metrics = await insight_repository.calculate_metrics(
            user_id=str(current_user.id),
            start_date=start_date,
            end_date=end_date
        )
        
        # Calculate task completion rate
        completion_rate = (
            (metrics.tasks_completed / metrics.total_tasks * 100) 
            if metrics.total_tasks > 0 else 0
        )
        
        return {
            "productivity_score": metrics.productivity_score,
            "tasks_completed": metrics.tasks_completed,
            "task_completion_rate": round(completion_rate, 2),
            "active_integrations": metrics.active_integrations,
            "voice_interactions": metrics.voice_interactions,
            "avg_response_time": metrics.avg_response_time,
            "period": period
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error calculating insight stats: {str(e)}"
        )

@router.get("/summary", response_model=InsightSummaryResponse)
async def get_insight_summary(
    period: InsightPeriod = Query(InsightPeriod.WEEKLY, description="Time period for summary"),
    generate_audio: bool = Query(False, description="Generate TTS audio for the summary"),
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Get an AI-generated summary of the user's activity.
    
    - **period**: Time period for the summary
    - **generate_audio**: Whether to generate TTS audio for the summary
    """
    try:
        # Calculate date ranges
        end_date = datetime.utcnow()
        if period == InsightPeriod.DAILY:
            start_date = end_date - timedelta(days=1)
            prev_start_date = start_date - timedelta(days=1)
        elif period == InsightPeriod.WEEKLY:
            start_date = end_date - timedelta(weeks=1)
            prev_start_date = start_date - timedelta(weeks=1)
        elif period == InsightPeriod.MONTHLY:
            start_date = end_date - timedelta(days=30)
            prev_start_date = start_date - timedelta(days=30)
        else:  # yearly
            start_date = end_date - timedelta(days=365)
            prev_start_date = start_date - timedelta(days=365)
        
        # Get metrics for current and previous periods
        current_metrics = await insight_repository.calculate_metrics(
            user_id=str(current_user.id),
            start_date=start_date,
            end_date=end_date
        )
        
        previous_metrics = await insight_repository.calculate_metrics(
            user_id=str(current_user.id),
            start_date=prev_start_date,
            end_date=start_date - timedelta(seconds=1)
        )
        
        # Generate the summary
        summary = await insight_repository.generate_insight_summary(
            metrics=current_metrics,
            period=period,
            previous_metrics=previous_metrics
        )
        
        # Generate TTS audio if requested
        audio_url = None
        if generate_audio and settings.ENABLE_TTS:
            try:
                audio_path = await generate_tts_audio(
                    text=summary,
                    user_id=str(current_user.id),
                    context=f"insight_summary_{period}"
                )
                audio_url = f"{settings.API_URL}/media/{audio_path}"
            except Exception as e:
                logger.error(f"Error generating TTS audio: {str(e)}")
        
        return {
            "summary": summary,
            "audio_url": audio_url
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating insight summary: {str(e)}"
        )

@router.get("/history", response_model=InsightHistoryResponse)
async def get_insight_history(
    period: InsightPeriod = Query(InsightPeriod.WEEKLY, description="Time period for each record"),
    limit: int = Query(10, ge=1, le=100, description="Number of records to return"),
    offset: int = Query(0, ge=0, description="Pagination offset"),
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Get historical insight data for the current user.
    
    - **period**: Time period for each record
    - **limit**: Number of records to return (1-100)
    - **offset**: Pagination offset
    """
    try:
        insights, total = await insight_repository.get_user_insights(
            user_id=str(current_user.id),
            period=period,
            page=(offset // limit) + 1,
            page_size=limit
        )
        
        return {
            "data": [jsonable_encoder(insight) for insight in insights],
            "total": total,
            "limit": limit,
            "offset": offset,
            "has_more": (offset + limit) < total
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving insight history: {str(e)}"
        )

@router.post("/generate", status_code=status.HTTP_202_ACCEPTED)
async def trigger_insight_generation(
    period: InsightPeriod = Query(..., description="Time period to generate insights for"),
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Trigger generation of insights for a specific period.
    
    This endpoint queues a background task to generate insights.
    """
    try:
        from app.workers.tasks_insights import generate_insight_task
        
        # Queue the task
        task = generate_insight_task.apply_async(
            args=[str(current_user.id), period],
            queue="insights"
        )
        
        return {
            "status": "queued",
            "task_id": task.id,
            "period": period,
            "user_id": str(current_user.id)
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error queuing insight generation: {str(e)}"
        )

# Webhook for SDK notification delivery status
@router.post("/webhook/notification-status")
async def handle_notification_webhook(
    data: Dict[str, Any],
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Handle webhook callbacks for notification delivery status.
    
    This endpoint receives updates from the notification service about
    the status of push notifications.
    """
    try:
        # Verify the webhook signature if needed
        # (implementation depends on your notification service)
        
        # Process the status update
        notification_id = data.get("notification_id")
        status = data.get("status")  # delivered, opened, failed, etc.
        device_id = data.get("device_id")
        
        if not all([notification_id, status]):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing required fields"
            )
        
        # Update the notification status in the database
        # (implementation depends on your database schema)
        
        return {"status": "success"}
        
    except Exception as e:
        logger.error(f"Error processing notification webhook: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error processing webhook"
        )

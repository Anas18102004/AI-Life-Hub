"""
Celery tasks for generating and processing insights.
"""
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any

from celery.utils.log import get_task_logger
from pydantic import HttpUrl

from app.core.celery_app import celery_app
from app.core.config import settings
from app.models.insight import InsightPeriod, InsightCreate, DateRange, InsightMetrics
from app.repositories.insight_repository import insight_repository
from app.services.ai.tts import generate_tts_audio
from app.services.sdk.notifications import send_push_notification

logger = get_task_logger(__name__)

@celery_app.task(bind=True, max_retries=3)
async def generate_insight_task(
    self,
    user_id: str,
    period: InsightPeriod = InsightPeriod.WEEKLY,
    force_regenerate: bool = False
) -> Dict[str, Any]:
    """
    Generate insights for a user and time period.
    
    Args:
        user_id: The user ID to generate insights for
        period: Time period (daily, weekly, monthly, yearly)
        force_regenerate: Whether to regenerate existing insights
    """
    try:
        # Calculate date range
        end_date = datetime.utcnow()
        if period == InsightPeriod.DAILY:
            start_date = end_date - timedelta(days=1)
        elif period == InsightPeriod.WEEKLY:
            start_date = end_date - timedelta(weeks=1)
        elif period == InsightPeriod.MONTHLY:
            start_date = end_date - timedelta(days=30)
        else:  # yearly
            start_date = end_date - timedelta(days=365)
        
        # Check if we already have an insight for this period
        if not force_regenerate:
            existing = await insight_repository.get_latest_insight(user_id, period)
            if existing and existing.date_range.end >= start_date:
                logger.info(f"Using existing {period} insight for user {user_id}")
                return {
                    "status": "cached",
                    "insight_id": str(existing.id),
                    "period": period,
                    "user_id": user_id
                }
        
        # Calculate metrics
        metrics = await insight_repository.calculate_metrics(
            user_id=user_id,
            start_date=start_date,
            end_date=end_date
        )
        
        # Generate AI summary
        summary = await insight_repository.generate_insight_summary(
            metrics=metrics,
            period=period
        )
        
        # Generate TTS audio if enabled
        audio_url = None
        if settings.ENABLE_TTS:
            try:
                audio_path = await generate_tts_audio(
                    text=summary,
                    user_id=user_id,
                    context=f"insight_summary_{period}"
                )
                audio_url = f"{settings.API_URL}/media/{audio_path}"
            except Exception as e:
                logger.error(f"Error generating TTS audio: {str(e)}")
        
        # Create insight record
        insight = await insight_repository.create_insight(
            InsightCreate(
                user_id=user_id,
                period=period,
                date_range=DateRange(start=start_date, end=end_date),
                metrics=metrics,
                ai_summary=summary,
                audio_url=audio_url
            )
        )
        
        logger.info(f"Generated {period} insight for user {user_id}")
        
        # Send push notification if this is a weekly summary
        if period == InsightPeriod.WEEKLY:
            await send_weekly_summary_notification.delay(
                user_id=user_id,
                insight_id=str(insight.id)
            )
        
        return {
            "status": "success",
            "insight_id": str(insight.id),
            "period": period,
            "user_id": user_id
        }
        
    except Exception as e:
        logger.error(f"Error in generate_insight_task: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3)
async def send_weekly_summary_notification(
    self,
    user_id: str,
    insight_id: str
) -> Dict[str, Any]:
    """
    Send a push notification with the weekly summary.
    
    Args:
        user_id: The user ID to send the notification to
        insight_id: The ID of the insight to send
    """
    try:
        # Get the insight
        insight = await insight_repository.get_insight_by_id(insight_id)
        if not insight or insight.user_id != user_id:
            logger.error(f"Insight not found or access denied: {insight_id}")
            return {"status": "error", "message": "Insight not found or access denied"}
        
        # Get user's devices
        # (Implementation depends on your user/device model)
        
        # Send push notification
        notification_data = {
            "type": "insight_summary",
            "insight_id": insight_id,
            "period": insight.period,
            "metrics": insight.metrics.dict()
        }
        
        # Send via SDK
        await send_push_notification(
            user_id=user_id,
            title="Your Weekly Summary is Ready",
            body=insight.ai_summary[:100] + "..." if insight.ai_summary else "Check out your weekly insights!",
            data=notification_data,
            priority="high"
        )
        
        logger.info(f"Sent weekly summary notification to user {user_id}")
        
        return {
            "status": "success",
            "user_id": user_id,
            "insight_id": insight_id
        }
        
    except Exception as e:
        logger.error(f"Error in send_weekly_summary_notification: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=300 * (self.request.retries + 1))

@celery_app.task(bind=True, max_retries=3)
async def generate_all_insights(
    self,
    period: InsightPeriod = InsightPeriod.WEEKLY,
    user_ids: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Generate insights for multiple users.
    
    Args:
        period: Time period to generate insights for
        user_ids: Optional list of user IDs to process (all active users if None)
    """
    try:
        from app.db.database import get_database
        
        db = await get_database()
        
        # Get users to process
        query = {"is_active": True}
        if user_ids:
            query["_id"] = {"$in": user_ids}
        
        users = await db["users"].find(query).to_list(None)
        
        # Queue tasks for each user
        tasks = []
        for user in users:
            task = generate_insight_task.delay(
                user_id=str(user["_id"]),
                period=period
            )
            tasks.append(task)
        
        return {
            "status": "queued",
            "tasks_queued": len(tasks),
            "period": period,
            "user_count": len(users)
        }
        
    except Exception as e:
        logger.error(f"Error in generate_all_insights: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=300 * (self.request.retries + 1))

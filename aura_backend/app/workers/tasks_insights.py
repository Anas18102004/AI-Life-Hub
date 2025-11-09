"""
Background tasks for generating insights and analytics from user data.
"""
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any

from celery.utils.log import get_task_logger
from pymongo import UpdateOne

from app.core.celery_app import celery_app
from app.db.database import get_database
from app.services.ai.insights import generate_user_insights
from app.core.config import settings

logger = get_task_logger(__name__)

@celery_app.task(bind=True, max_retries=3)
async def generate_daily_insights(self, user_id: Optional[str] = None):
    """
    Generate daily insights for all users or a specific user.
    
    Args:
        user_id: Optional user ID to generate insights for a specific user
    """
    try:
        db = await get_database()
        
        # Build query for active users
        query = {"is_active": True}
        if user_id:
            query["_id"] = user_id
        
        # Get users to process
        users = db["users"].find(query)
        
        tasks = []
        async for user in users:
            # Check if we already generated insights for today
            existing = await db["insights"].find_one({
                "user_id": user["_id"],
                "date": {"$gte": datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)}
            })
            
            if existing:
                logger.debug(f"Daily insights already generated for user: {user['_id']}")
                continue
            
            # Queue a task for this user
            tasks.append(
                generate_user_insight_task.apply_async(
                    args=[str(user["_id"])],
                    queue="insights"
                )
            )
        
        return {
            "status": "queued",
            "tasks_queued": len(tasks),
            "user_id": user_id or "all_active_users"
        }
        
    except Exception as e:
        logger.error(f"Error in generate_daily_insights: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=3600)  # Retry in 1 hour

@celery_app.task(bind=True, max_retries=3)
async def generate_user_insight_task(self, user_id: str):
    """
    Generate insights for a specific user.
    
    Args:
        user_id: The user ID to generate insights for
    """
    try:
        db = await get_database()
        
        # Get user data
        user = await db["users"].find_one({"_id": user_id})
        if not user:
            logger.error(f"User not found: {user_id}")
            return {"status": "error", "message": "User not found"}
        
        # Get time range for insights (last 7 days by default)
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=7)
        
        # Get relevant data for insights
        tasks = await db["tasks"].find({
            "user_id": user_id,
            "created_at": {"$gte": start_date, "$lte": end_date}
        }).to_list(None)
        
        # Get calendar events
        events = await db["events"].find({
            "user_id": user_id,
            "start": {"$gte": start_date, "$lte": end_date}
        }).to_list(None)
        
        # Get focus sessions
        focus_sessions = await db["focus_sessions"].find({
            "user_id": user_id,
            "start_time": {"$gte": start_date, "$lte": end_date}
        }).to_list(None)
        
        # Generate insights using AI service
        insights = await generate_user_insights(
            user=user,
            tasks=tasks,
            events=events,
            focus_sessions=focus_sessions,
            start_date=start_date,
            end_date=end_date
        )
        
        # Save insights to database
        insight_doc = {
            "user_id": user_id,
            "date": datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0),
            "insights": insights,
            "stats": {
                "tasks_completed": len([t for t in tasks if t.get("status") == "completed"]),
                "tasks_created": len(tasks),
                "events_attended": len([e for e in events if e.get("status") == "completed"]),
                "focus_time_minutes": sum(s.get("duration_minutes", 0) for s in focus_sessions),
                "focus_sessions": len(focus_sessions)
            },
            "created_at": datetime.utcnow()
        }
        
        # Upsert the insights document
        await db["insights"].update_one(
            {"user_id": user_id, "date": insight_doc["date"]},
            {"$set": insight_doc},
            upsert=True
        )
        
        logger.info(f"Generated daily insights for user: {user_id}")
        
        return {
            "status": "success",
            "user_id": user_id,
            "insight_count": len(insights)
        }
        
    except Exception as e:
        logger.error(f"Error in generate_user_insight_task: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=3600)  # Retry in 1 hour

@celery_app.task(bind=True, max_retries=3)
async def generate_weekly_summary(self, user_id: Optional[str] = None):
    """
    Generate and send weekly summary to users.
    
    Args:
        user_id: Optional user ID to generate summary for a specific user
    """
    try:
        db = await get_database()
        
        # Build query for users who want weekly summaries
        query = {
            "is_active": True,
            "preferences.notifications.weekly_summary": True
        }
        if user_id:
            query["_id"] = user_id
        
        # Get users to process
        users = db["users"].find(query)
        
        tasks = []
        async for user in users:
            # Check if we already sent a summary this week
            last_summary = await db["notifications"].find_one({
                "user_id": user["_id"],
                "type": "weekly_summary",
                "created_at": {"$gte": datetime.utcnow() - timedelta(days=7)}
            })
            
            if last_summary:
                logger.debug(f"Weekly summary already sent to user: {user['_id']}")
                continue
            
            # Queue a task for this user
            tasks.append(
                generate_user_weekly_summary.apply_async(
                    args=[str(user["_id"])],
                    queue="notifications"
                )
            )
        
        return {
            "status": "queued",
            "tasks_queued": len(tasks),
            "user_id": user_id or "all_active_users"
        }
        
    except Exception as e:
        logger.error(f"Error in generate_weekly_summary: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=3600)  # Retry in 1 hour

@celery_app.task(bind=True, max_retries=3)
async def generate_user_weekly_summary(self, user_id: str):
    """
    Generate and send a weekly summary to a specific user.
    
    Args:
        user_id: The user ID to generate the summary for
    """
    try:
        db = await get_database()
        
        # Get user data
        user = await db["users"].find_one({"_id": user_id})
        if not user:
            logger.error(f"User not found: {user_id}")
            return {"status": "error", "message": "User not found"}
        
        # Get time range for the past week
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=7)
        
        # Get insights for the week
        insights = await db["insights"].find({
            "user_id": user_id,
            "date": {"$gte": start_date, "$lte": end_date}
        }).to_list(None)
        
        # Get weekly stats
        stats = {
            "tasks_completed": 0,
            "tasks_created": 0,
            "events_attended": 0,
            "focus_time_minutes": 0,
            "focus_sessions": 0
        }
        
        for insight in insights:
            if "stats" in insight:
                for key in stats.keys():
                    stats[key] += insight["stats"].get(key, 0)
        
        # Generate summary text (in a real app, this would use a template or AI)
        summary_text = (
            f"📊 Your Weekly Summary\n\n"
            f"✅ {stats['tasks_completed']} tasks completed\n"
            f"📅 {stats['events_attended']} events attended\n"
            f"⏱️ {stats['focus_time_minutes']} minutes in focus\n"
            f"🎯 {stats['focus_sessions']} focus sessions"
        )
        
        # Create notification
        notification = {
            "user_id": user_id,
            "type": "weekly_summary",
            "title": "Your Weekly Summary",
            "message": summary_text,
            "data": {
                "type": "weekly_summary",
                "stats": stats,
                "start_date": start_date,
                "end_date": end_date
            },
            "created_at": datetime.utcnow()
        }
        
        # Save notification
        await db["notifications"].insert_one(notification)
        
        # Send push notification
        if user.get("push_token"):
            from app.services.push_service import push_service
            
            await push_service.send_notification(
                target_device_id=user["push_token"],
                title="Your Weekly Summary is Ready",
                body="Check out your productivity insights for this week!",
                payload={
                    "type": "weekly_summary",
                    "notification_id": str(notification["_id"])
                }
            )
        
        logger.info(f"Sent weekly summary to user: {user_id}")
        
        return {
            "status": "success",
            "user_id": user_id,
            "notification_id": str(notification["_id"])
        }
        
    except Exception as e:
        logger.error(f"Error in generate_user_weekly_summary: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=3600)  # Retry in 1 hour

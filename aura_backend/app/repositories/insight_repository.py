from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple

from app.core.config import settings
from app.core.redis import redis_client
from app.db.database import get_database
from app.models.insight import (
    InsightInDB, InsightCreate, InsightUpdate, InsightPeriod, InsightMetrics, DateRange
)

class InsightRepository:
    """Repository for handling insight-related database operations."""
    
    def __init__(self):
        self.db = get_database()
        self.collection = self.db["insights"]
        self.cache_ttl = 900  # 15 minutes in seconds
    
    async def create_insight(self, insight: InsightCreate) -> InsightInDB:
        """Create a new insight record."""
        now = datetime.utcnow()
        insight_data = insight.dict()
        insight_data["created_at"] = now
        insight_data["updated_at"] = now
        
        result = await self.collection.insert_one(insight_data)
        created = await self.collection.find_one({"_id": result.inserted_id})
        
        # Invalidate cache for this user and period
        cache_key = f"insights:stats:{insight.user_id}:{insight.period}"
        await redis_client.delete(cache_key)
        
        return InsightInDB(**created)
    
    async def update_insight(
        self, 
        insight_id: str, 
        update_data: InsightUpdate
    ) -> Optional[InsightInDB]:
        """Update an existing insight."""
        update_data = update_data.dict(exclude_unset=True)
        update_data["updated_at"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": insight_id},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            return None
        
        updated = await self.collection.find_one({"_id": insight_id})
        if updated:
            # Invalidate cache for this user
            cache_key = f"insights:stats:{updated['user_id']}:{updated['period']}"
            await redis_client.delete(cache_key)
            return InsightInDB(**updated)
        return None
    
    async def get_insight_by_id(self, insight_id: str) -> Optional[InsightInDB]:
        """Get an insight by its ID."""
        insight = await self.collection.find_one({"_id": insight_id})
        return InsightInDB(**insight) if insight else None
    
    async def get_user_insights(
        self,
        user_id: str,
        period: Optional[InsightPeriod] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        page: int = 1,
        page_size: int = 10
    ) -> Tuple[List[InsightInDB], int]:
        """Get paginated insights for a user with optional filters."""
        query = {"user_id": user_id}
        
        if period:
            query["period"] = period
        
        if start_date and end_date:
            query["date_range.start"] = {"$gte": start_date, "$lte": end_date}
        
        # Get total count for pagination
        total = await self.collection.count_documents(query)
        
        # Get paginated results
        cursor = self.collection.find(query).sort("date_range.start", -1)
        
        if page > 1:
            cursor = cursor.skip((page - 1) * page_size)
        
        insights = await cursor.limit(page_size).to_list(None)
        
        return [InsightInDB(**insight) for insight in insights], total
    
    async def get_latest_insight(
        self, 
        user_id: str, 
        period: InsightPeriod
    ) -> Optional[InsightInDB]:
        """Get the most recent insight for a user and period."""
        insight = await self.collection.find_one(
            {"user_id": user_id, "period": period},
            sort=[("date_range.end", -1)]
        )
        return InsightInDB(**insight) if insight else None
    
    async def calculate_metrics(
        self,
        user_id: str,
        start_date: datetime,
        end_date: datetime
    ) -> InsightMetrics:
        """Calculate metrics for a given time period."""
        # Try to get cached metrics first
        cache_key = f"insights:metrics:{user_id}:{start_date.isoformat()}:{end_date.isoformat()}"
        cached = await redis_client.get(cache_key)
        
        if cached:
            return InsightMetrics(**cached)
        
        # Calculate metrics
        db = self.db
        
        # Get task metrics
        task_metrics = await db["tasks"].aggregate([
            {
                "$match": {
                    "user_id": user_id,
                    "created_at": {"$gte": start_date, "$lte": end_date}
                }
            },
            {
                "$group": {
                    "_id": None,
                    "total_tasks": {"$sum": 1},
                    "completed_tasks": {
                        "$sum": {
                            "$cond": [{"$eq": ["$status", "completed"]}, 1, 0]
                        }
                    }
                }
            }
        ]).to_list(None)
        
        task_metrics = task_metrics[0] if task_metrics else {
            "total_tasks": 0,
            "completed_tasks": 0
        }
        
        # Get integration metrics
        active_integrations = await db["integrations"].count_documents({
            "user_id": user_id,
            "status": "connected"
        })
        
        # Get session metrics (for response time)
        session_metrics = await db["sessions"].aggregate([
            {
                "$match": {
                    "user_id": user_id,
                    "start_time": {"$gte": start_date, "$lte": end_date},
                    "end_time": {"$exists": True}
                }
            },
            {
                "$project": {
                    "response_time": {
                        "$divide": [
                            {"$subtract": ["$end_time", "$start_time"]},
                            1000  # Convert to seconds
                        ]
                    }
                }
            },
            {
                "$group": {
                    "_id": None,
                    "avg_response_time": {"$avg": "$response_time"},
                    "total_sessions": {"$sum": 1}
                }
            }
        ]).to_list(None)
        
        avg_response_time = (
            session_metrics[0]["avg_response_time"] 
            if session_metrics and session_metrics[0]["total_sessions"] > 0 
            else 0
        )
        
        # Get voice interaction metrics
        voice_interactions = await db["voice_logs"].count_documents({
            "user_id": user_id,
            "timestamp": {"$gte": start_date, "$lte": end_date},
            "type": "stt"  # Speech-to-text interactions
        })
        
        # Calculate productivity score
        integration_events = await db["integration_events"].count_documents({
            "user_id": user_id,
            "timestamp": {"$gte": start_date, "$lte": end_date}
        })
        
        productivity_score = min(
            100,
            (
                (task_metrics["completed_tasks"] + (integration_events * 0.5)) / 
                (task_metrics["total_tasks"] + 1)
            ) * 100
        )
        
        # Create metrics object
        metrics = InsightMetrics(
            tasks_completed=task_metrics["completed_tasks"],
            total_tasks=task_metrics["total_tasks"],
            productivity_score=round(productivity_score, 2),
            active_integrations=active_integrations,
            avg_response_time=round(avg_response_time, 2),
            voice_interactions=voice_interactions
        )
        
        # Cache the results
        await redis_client.set(
            cache_key, 
            metrics.json(), 
            ex=self.cache_ttl
        )
        
        return metrics
    
    async def generate_insight_summary(
        self,
        metrics: InsightMetrics,
        period: InsightPeriod,
        previous_metrics: Optional[InsightMetrics] = None
    ) -> str:
        """Generate an AI summary of the user's activity."""
        # Try to get a cached summary
        cache_key = f"insights:summary:{metrics.json()}:{period}"
        cached = await redis_client.get(cache_key)
        
        if cached:
            return cached
        
        # Format the metrics for the prompt
        metrics_text = f"""
        Period: {period.capitalize()}
        Tasks Completed: {metrics.tasks_completed} of {metrics.total_tasks}
        Task Completion Rate: {metrics.tasks_completed / (metrics.total_tasks or 1) * 100:.1f}%
        Productivity Score: {metrics.productivity_score:.1f}/100
        Active Integrations: {metrics.active_integrations}
        Voice Interactions: {metrics.voice_interactions}
        Average Response Time: {metrics.avg_response_time:.1f} seconds
        """.strip()
        
        # Add comparison to previous period if available
        comparison_text = ""
        if previous_metrics:
            comparison_text = "\n\nComparison to previous period:"
            
            # Task completion comparison
            prev_completion = (
                (previous_metrics.tasks_completed / (previous_metrics.total_tasks or 1)) * 100
                if previous_metrics.total_tasks > 0 else 0
            )
            curr_completion = (
                (metrics.tasks_completed / (metrics.total_tasks or 1)) * 100
                if metrics.total_tasks > 0 else 0
            )
            
            if curr_completion > prev_completion:
                comparison_text += f"\n- You completed {curr_completion - prev_completion:.1f}% more tasks this period!"
            
            # Productivity score comparison
            if metrics.productivity_score > previous_metrics.productivity_score:
                diff = metrics.productivity_score - previous_metrics.productivity_score
                comparison_text += f"\n- Your productivity score improved by {diff:.1f} points!"
            
            # Voice interactions comparison
            if metrics.voice_interactions > previous_metrics.voice_interactions:
                diff = metrics.voice_interactions - previous_metrics.voice_interactions
                comparison_text += f"\n- You used voice commands {diff} more times than last period!"
        
        # Generate the prompt for the LLM
        prompt = f"""You are AURA, an empathetic AI life companion.
        Generate a concise, motivational summary for this user's {period} activity.
        
        DATA:
        {metrics_text}
        {comparison_text}
        
        STYLE: Friendly, 2-3 sentences. Highlight achievements and provide encouragement.
        If there's a significant change from the previous period, mention it.
        """.strip()
        
        # Call the LLM service (implementation depends on your LLM service)
        # This is a placeholder - replace with actual LLM integration
        try:
            from app.services.ai.llm import get_llm_service
            llm = get_llm_service()
            summary = await llm.generate_text(prompt, max_tokens=200)
            
            # Cache the summary
            await redis_client.set(
                cache_key, 
                summary, 
                ex=3600  # Cache for 1 hour
            )
            
            return summary
            
        except Exception as e:
            logger.error(f"Error generating insight summary: {str(e)}")
            # Fallback to a simple summary
            return (
                f"This {period}, you completed {metrics.tasks_completed} tasks with a "
                f"productivity score of {metrics.productivity_score:.1f}. "
                "Keep up the great work!"
            )

# Singleton instance
insight_repository = InsightRepository()

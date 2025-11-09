"""Celery application configuration and setup."""
import os
from celery import Celery
from celery.signals import worker_ready, worker_shutdown
from datetime import datetime

from app.core.config import settings
from app.core.logging import logger

# Initialize Celery
celery_app = Celery(
    "aura_tasks",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=[
        "app.workers.tasks_token",
        "app.workers.tasks_sync",
        "app.workers.tasks_cleanup",
        "app.workers.tasks_insights",
        "app.workers.tasks_notifications",
        "app.workers.tasks_embeddings"
    ]
)

# Configure Celery
celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone=settings.TIMEZONE,
    enable_utc=True,
    worker_max_tasks_per_child=100,
    worker_prefetch_multiplier=1,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    task_track_started=True,
    worker_send_task_events=True,
    task_send_sent_event=True,
    broker_connection_retry_on_startup=True,
)

# Import beat schedule after Celery app is configured
# This prevents circular imports
celery_app.conf.beat_schedule = {
    "refresh-tokens-every-15m": {
        "task": "app.workers.tasks_token.refresh_expiring_tokens",
        "schedule": 900.0,  # 15 minutes
        "options": {"expires": 60 * 5}  # Expire after 5 minutes if not picked up
    },
    "sync-integrations-hourly": {
        "task": "app.workers.tasks_sync.sync_all_integrations",
        "schedule": 3600.0,  # 1 hour
        "options": {"expires": 60 * 30}  # Expire after 30 minutes
    },
    "cleanup-tts-daily": {
        "task": "app.workers.tasks_cleanup.cleanup_tts_audio",
        "schedule": 86400.0,  # 24 hours
        "options": {"expires": 60 * 60}  # Expire after 1 hour
    },
    "generate-insights-daily": {
        "task": "app.workers.tasks_insights.generate_daily_insights",
        "schedule": 86400.0,  # 24 hours
        "options": {"expires": 60 * 60}  # Expire after 1 hour
    },
    "send-weekly-summary": {
        "task": "app.workers.tasks_notifications.send_weekly_summary",
        "schedule": 604800.0,  # 1 week
        "options": {"expires": 60 * 60 * 6}  # Expire after 6 hours
    }
}

# Log worker lifecycle events
@worker_ready.connect
def worker_ready_handler(sender=None, **kwargs):
    logger.info(f"Celery worker {sender.hostname} is ready")

@worker_shutdown.connect
def worker_shutdown_handler(sender=None, **kwargs):
    logger.warning(f"Celery worker {sender.hostname} is shutting down")

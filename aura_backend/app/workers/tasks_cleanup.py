
import os
import glob
import time
import shutil
from datetime import datetime, timedelta
from typing import List, Dict, Any

from celery.utils.log import get_task_logger
import aiofiles
import aiofiles.os as aios

from app.core.celery_app import celery_app
from app.core.config import settings
from app.db.database import get_database

logger = get_task_logger(__name__)

@celery_app.task(bind=True, max_retries=3)
async def cleanup_tts_audio(self, max_age_hours: int = 24):
    """
    Clean up old TTS audio files from the filesystem.
    
    Args:
        max_age_hours: Maximum age of files to keep (in hours)
    """
    try:
        tts_dir = settings.TTS_AUDIO_DIR
        if not os.path.exists(tts_dir):
            logger.warning(f"TTS audio directory not found: {tts_dir}")
            return {"status": "skipped", "message": "TTS directory not found"}
        
        cutoff_time = time.time() - (max_age_hours * 3600)
        deleted_files = 0
        total_size = 0
        
        # Find and delete old files
        for file_path in glob.glob(os.path.join(tts_dir, "**/*.mp3"), recursive=True):
            try:
                file_stat = await aios.stat(file_path)
                if file_stat.st_mtime < cutoff_time:
                    file_size = file_stat.st_size
                    await aios.remove(file_path)
                    deleted_files += 1
                    total_size += file_size
                    logger.debug(f"Deleted old TTS file: {file_path}")
            except Exception as e:
                logger.error(f"Error deleting file {file_path}: {str(e)}")
        
        logger.info(
            f"Cleaned up {deleted_files} TTS audio files "
            f"({total_size / (1024*1024):.2f} MB)"
        )
        
        return {
            "status": "success",
            "deleted_files": deleted_files,
            "reclaimed_bytes": total_size
        }
        
    except Exception as e:
        logger.error(f"Error in cleanup_tts_audio: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=3600)  # Retry in 1 hour

@celery_app.task(bind=True, max_retries=3)
async def cleanup_old_sessions(self, max_age_days: int = 30):
    """
    Clean up old user sessions from the database.
    
    Args:
        max_age_days: Maximum age of sessions to keep (in days)
    """
    try:
        db = await get_database()
        cutoff_date = datetime.utcnow() - timedelta(days=max_age_days)
        
        # Clean up old SDK sessions
        sdk_result = await db["sdk_sessions"].delete_many({
            "last_active": {"$lt": cutoff_date}
        })
        
        # Clean up old web sessions
        web_result = await db["sessions"].delete_many({
            "last_activity": {"$lt": cutoff_date}
        })
        
        logger.info(
            f"Cleaned up {sdk_result.deleted_count} SDK sessions and "
            f"{web_result.deleted_count} web sessions older than {max_age_days} days"
        )
        
        return {
            "status": "success",
            "sdk_sessions_removed": sdk_result.deleted_count,
            "web_sessions_removed": web_result.deleted_count
        }
        
    except Exception as e:
        logger.error(f"Error in cleanup_old_sessions: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=86400)  # Retry in 24 hours

@celery_app.task(bind=True, max_retries=3)
async def cleanup_temp_files(self, max_age_hours: int = 24):
    """
    Clean up temporary files from the filesystem.
    
    Args:
        max_age_hours: Maximum age of files to keep (in hours)
    """
    try:
        temp_dirs = [
            settings.TEMP_DIR,
            os.path.join(settings.MEDIA_ROOT, "temp"),
            "/tmp/aura_uploads"  # Fallback temp directory
        ]
        
        cutoff_time = time.time() - (max_age_hours * 3600)
        total_deleted = 0
        total_size = 0
        
        for temp_dir in temp_dirs:
            if not os.path.exists(temp_dir):
                continue
                
            for root, dirs, files in os.walk(temp_dir, topdown=False):
                for name in files:
                    try:
                        file_path = os.path.join(root, name)
                        file_stat = await aios.stat(file_path)
                        
                        if file_stat.st_mtime < cutoff_time:
                            file_size = file_stat.st_size
                            await aios.remove(file_path)
                            total_deleted += 1
                            total_size += file_size
                            logger.debug(f"Deleted temp file: {file_path}")
                    except Exception as e:
                        logger.error(f"Error deleting temp file {file_path}: {str(e)}")
                
                # Remove empty directories
                for name in dirs:
                    try:
                        dir_path = os.path.join(root, name)
                        # Only remove if directory is empty
                        if not os.listdir(dir_path):
                            await aios.rmdir(dir_path)
                            logger.debug(f"Removed empty directory: {dir_path}")
                    except Exception as e:
                        logger.error(f"Error removing directory {dir_path}: {str(e)}")
        
        logger.info(
            f"Cleaned up {total_deleted} temporary files "
            f"({total_size / (1024*1024):.2f} MB)"
        )
        
        return {
            "status": "success",
            "deleted_files": total_deleted,
            "reclaimed_bytes": total_size
        }
        
    except Exception as e:
        logger.error(f"Error in cleanup_temp_files: {str(e)}", exc_info=True)
        raise self.retry(exc=e, countdown=3600)  # Retry in 1 hour

from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, status
from fastapi.responses import FileResponse, JSONResponse
from fastapi.security import OAuth2PasswordBearer
from typing import Optional
import os
import logging
from pathlib import Path

from app.services.speech import (
    speech_service,
    STTRequest,
    STTResponse,
    TTSRequest,
    TTSResponse
)
from app.core.security import get_current_user
from app.config import settings

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
logger = logging.getLogger(__name__)

# Ensure audio directory exists
AUDIO_DIR = Path("data/audio")
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

@router.post("/stt", response_model=STTResponse)
async def speech_to_text(
    file: UploadFile = File(...),
    language: str = "en-US",
    current_user: dict = Depends(get_current_user)
):
    """
    Convert speech to text using Deepgram.
    
    Supports: .wav, .mp3, .webm, .ogg, .flac
    Max size: 20MB
    """
    # Validate file size (20MB max)
    max_size = 20 * 1024 * 1024  # 20MB
    file.file.seek(0, 2)  # Move to end of file
    file_size = file.file.tell()
    file.file.seek(0)  # Reset file pointer
    
    if file_size > max_size:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Max size is {max_size/1024/1024}MB"
        )
    
    # Validate content type
    content_type = file.content_type or "application/octet-stream"
    if not content_type.startswith("audio/") and content_type != "application/octet-stream":
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported media type: {content_type}"
        )
    
    try:
        # Read file content
        audio_data = await file.read()
        
        # Transcribe audio
        result = await speech_service.transcribe_audio(
            audio_data=audio_data,
            content_type=content_type,
            language=language
        )
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"STT processing error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process audio"
        )

@router.post("/tts", response_model=TTSResponse)
async def text_to_speech(
    request: TTSRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Convert text to speech using Google Cloud TTS (with gTTS fallback).
    
    Returns URL to generated audio file.
    """
    try:
        # Generate speech
        result = await speech_service.text_to_speech(
            text=request.text,
            voice=request.voice,
            language_code=request.language_code,
            speaking_rate=request.speaking_rate,
            pitch=request.pitch,
            volume_gain_db=request.volume_gain_db
        )
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"TTS generation error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate speech"
        )

@router.get("/audio/{filename}")
async def get_audio_file(
    filename: str,
    current_user: dict = Depends(get_current_user)
):
    """Serve generated audio files"""
    # Prevent directory traversal
    if '..' in filename or not filename.startswith('tts_'):
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = AUDIO_DIR / filename
    
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    return FileResponse(
        file_path,
        media_type="audio/mpeg",
        filename=filename
    )

# Cleanup task (to be called periodically)
async def cleanup_old_audio_files(days_old: int = 1):
    """Remove audio files older than specified days"""
    import time
    from datetime import datetime, timedelta
    
    cutoff = time.time() - (days_old * 24 * 60 * 60)
    
    for file in AUDIO_DIR.glob("tts_*.mp3"):
        if file.stat().st_mtime < cutoff:
            try:
                file.unlink()
                logger.info(f"Removed old audio file: {file.name}")
            except Exception as e:
                logger.error(f"Failed to remove {file}: {str(e)}")

# Register cleanup in FastAPI lifespan
@router.on_event("startup")
async def startup_event():
    """Initialize speech service and schedule cleanup"""
    logger.info("Speech service starting...")
    
    # Schedule periodic cleanup (e.g., using Celery or similar)
    # This is a placeholder - in production, use Celery beat or similar
    import asyncio
    
    async def periodic_cleanup():
        while True:
            try:
                await cleanup_old_audio_files(days_old=1)
            except Exception as e:
                logger.error(f"Cleanup task failed: {str(e)}")
            await asyncio.sleep(24 * 60 * 60)  # Run daily
    
    # Start the cleanup task in the background
    asyncio.create_task(periodic_cleanup())
    logger.info("Speech service started")

@router.on_event("shutdown")
async def shutdown_event():
    """Clean up resources"""
    logger.info("Speech service shutting down...")

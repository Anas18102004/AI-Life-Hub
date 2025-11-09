import os
import uuid
import aiofiles
from pathlib import Path
from typing import Optional, Tuple, BinaryIO
from fastapi import UploadFile, HTTPException
from pydantic import BaseModel
import logging

# Third-party imports
try:
    from deepgram import Deepgram
    DEEPGRAM_AVAILABLE = True
except ImportError:
    DEEPGRAM_AVAILABLE = False
    logging.warning("Deepgram SDK not available. STT will not work.")

try:
    import google.cloud.texttospeech as tts
    from google.cloud import texttospeech
    GTTS_AVAILABLE = True
except ImportError:
    GTTS_AVAILABLE = False
    logging.warning("Google Cloud TTS not available. TTS will use gTTS fallback.")

# Local imports
from app.config import settings

logger = logging.getLogger(__name__)

# Ensure audio directory exists
AUDIO_DIR = Path("data/audio")
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

class STTRequest(BaseModel):
    """Model for STT request body"""
    audio_data: Optional[bytes] = None
    audio_url: Optional[str] = None
    language: str = "en-US"

class STTResponse(BaseModel):
    """Model for STT response"""
    text: str
    confidence: float
    language: str

class TTSRequest(BaseModel):
    """Model for TTS request body"""
    text: str
    voice: str = "en-US-Neural2-J"  # Default Google Cloud voice
    language_code: str = "en-US"
    speaking_rate: float = 1.0
    pitch: float = 0.0
    volume_gain_db: float = 0.0

class TTSResponse(BaseModel):
    """Model for TTS response"""
    audio_url: str
    text: str
    voice: str
    format: str = "mp3"

class SpeechService:
    """Service handling all speech-to-text and text-to-speech operations"""
    
    def __init__(self):
        self.deepgram = None
        if DEEPGRAM_AVAILABLE and settings.DEEPGRAM_API_KEY:
            self.deepgram = Deepgram(settings.DEEPGRAM_API_KEY)
        
        self.tts_client = None
        if GTTS_AVAILABLE and settings.GOOGLE_APPLICATION_CREDENTIALS:
            self.tts_client = texttospeech.TextToSpeechClient()
    
    async def transcribe_audio(
        self,
        audio_data: bytes,
        content_type: str = "audio/wav",
        language: str = "en-US"
    ) -> STTResponse:
        """Transcribe audio to text using Deepgram"""
        if not self.deepgram:
            raise HTTPException(
                status_code=501,
                detail="Speech-to-text is not configured. Check Deepgram API key."
            )
        
        try:
            source = {
                "buffer": audio_data,
                "mimetype": content_type
            }
            
            response = await self.deepgram.transcription.prerecorded(
                source,
                {
                    "punctuate": True,
                    "model": "nova-2",
                    "language": language,
                    "smart_format": True
                }
            )
            
            if not response.get("results"):
                raise HTTPException(
                    status_code=400,
                    detail="No transcription results returned from Deepgram"
                )
            
            best_result = response["results"]["channels"][0]["alternatives"][0]
            return STTResponse(
                text=best_result["transcript"].strip(),
                confidence=best_result["confidence"],
                language=language
            )
            
        except Exception as e:
            logger.error(f"Deepgram transcription failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Speech recognition failed: {str(e)}"
            )
    
    async def text_to_speech(
        self,
        text: str,
        voice: str = "en-US-Neural2-J",
        language_code: str = "en-US",
        speaking_rate: float = 1.0,
        pitch: float = 0.0,
        volume_gain_db: float = 0.0
    ) -> TTSResponse:
        """Convert text to speech using Google Cloud TTS or fallback to gTTS"""
        try:
            if self.tts_client:
                return await self._google_tts(
                    text=text,
                    voice=voice,
                    language_code=language_code,
                    speaking_rate=speaking_rate,
                    pitch=pitch,
                    volume_gain_db=volume_gain_db
                )
            else:
                return await self._gtts_fallback(text)
        except Exception as e:
            logger.error(f"TTS generation failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to generate speech: {str(e)}"
            )
    
    async def _google_tts(
        self,
        text: str,
        voice: str,
        language_code: str,
        speaking_rate: float,
        pitch: float,
        volume_gain_db: float
    ) -> TTSResponse:
        """Generate speech using Google Cloud TTS"""
        synthesis_input = texttospeech.SynthesisInput(text=text)
        
        # Build the voice request
        voice = texttospeech.VoiceSelectionParams(
            language_code=language_code,
            name=voice,
            ssml_gender=texttospeech.SsmlVoiceGender.NEUTRAL
        )
        
        # Select the type of audio file
        audio_config = texttospeech.AudioConfig(
            audio_encoding=texttospeech.AudioEncoding.MP3,
            speaking_rate=speaking_rate,
            pitch=pitch,
            volume_gain_db=volume_gain_db
        )
        
        # Generate the speech
        response = self.tts_client.synthesize_speech(
            input=synthesis_input,
            voice=voice,
            audio_config=audio_config
        )
        
        # Save the audio to a file
        audio_id = str(uuid.uuid4())
        audio_path = AUDIO_DIR / f"tts_{audio_id}.mp3"
        
        async with aiofiles.open(audio_path, "wb") as f:
            await f.write(response.audio_content)
        
        return TTSResponse(
            audio_url=f"/audio/tts_{audio_id}.mp3",
            text=text,
            voice=voice
        )
    
    async def _gtts_fallback(self, text: str) -> TTSResponse:
        """Fallback to gTTS if Google Cloud TTS is not available"""
        try:
            from gtts import gTTS
            import io
            
            audio_id = str(uuid.uuid4())
            audio_path = AUDIO_DIR / f"tts_{audio_id}.mp3"
            
            # Generate speech
            tts = gTTS(text=text, lang='en', slow=False)
            
            # Save to file
            tts.save(str(audio_path))
            
            return TTSResponse(
                audio_url=f"/audio/tts_{audio_id}.mp3",
                text=text,
                voice="gTTS-en"
            )
            
        except Exception as e:
            logger.error(f"gTTS fallback failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="TTS service is currently unavailable"
            )

# Create a singleton instance
speech_service = SpeechService()

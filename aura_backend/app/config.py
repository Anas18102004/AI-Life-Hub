from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import Optional, Union
import json

class Settings(BaseSettings):
    # Application
    APP_NAME: str = "AURA AI Life Hub"
    ENV: str = "development"
    DEBUG: bool = False
    
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    WORKERS: int = 1
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    MONGODB_URI: str
    MONGODB_NAME: str = "aura"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # LLM
    GEMINI_API_KEY: str
    
    # Speech
    DEEPGRAM_API_KEY: str
    ELEVENLABS_API_KEY: Optional[str] = None
    
    # RunAnywhere SDK
    RUNANYWHERE_KEY: Optional[str] = None
    SDK_API_KEY: Optional[str] = None
    SDK_SECRET_KEY: Optional[str] = None
    SKIP_AUTH: bool = False
    
    # API Configuration
    API_BASE_URL: str = "http://localhost:8000"
    API_URL: str = "http://localhost:8000"  # Alias for API_BASE_URL
    FRONTEND_URL: str = "http://localhost:3000"
    
    # Feature Flags
    ENABLE_TTS: bool = True
    
    # OAuth Credentials
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    NOTION_CLIENT_ID: Optional[str] = None
    NOTION_CLIENT_SECRET: Optional[str] = None
    SLACK_CLIENT_ID: Optional[str] = None
    SLACK_CLIENT_SECRET: Optional[str] = None
    
    # CORS
    CORS_ORIGINS: Union[list[str], str] = ["*"]
    
    @field_validator('CORS_ORIGINS', mode='before')
    @classmethod
    def parse_cors_origins(cls, v):
        """Parse CORS_ORIGINS from various formats"""
        if isinstance(v, str):
            # Try to parse as JSON array
            try:
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return parsed
            except json.JSONDecodeError:
                pass
            
            # If it's a single URL or "*", return as list
            if v.strip() in ["*", ""]:
                return ["*"]
            
            # Try comma-separated values
            if "," in v:
                return [origin.strip() for origin in v.split(",")]
            
            # Single URL
            return [v.strip()]
        
        return v if isinstance(v, list) else ["*"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"

# Global settings instance
settings = Settings()

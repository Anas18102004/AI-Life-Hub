from fastapi import FastAPI, WebSocket, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from typing import AsyncGenerator
import logging
import traceback
import time

from app.config import settings
from app.db.database import init_db, close_db

# Configure logging with detailed format
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger(__name__)

# Set specific loggers for better debugging
logging.getLogger("uvicorn.access").setLevel(logging.INFO)
logging.getLogger("uvicorn.error").setLevel(logging.INFO)

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup
    logger.info("Starting AURA Backend...")
    
    # Initialize database
    await init_db()
    logger.info("Database initialized")
    
    # Initialize other services here
    
    yield
    
    # Shutdown
    logger.info("Shutting down AURA Backend...")
    await close_db()
    logger.info("Database connection closed")

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for AURA - Your AI Life Companion",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    
    # Log incoming request
    logger.info(f"Incoming request: {request.method} {request.url}")
    
    try:
        response = await call_next(request)
        
        # Calculate processing time
        process_time = time.time() - start_time
        
        # Log response
        logger.info(f"Response: {response.status_code} for {request.method} {request.url} (took {process_time:.3f}s)")
        
        return response
    except Exception as e:
        process_time = time.time() - start_time
        logger.error(f"Error processing {request.method} {request.url} (took {process_time:.3f}s): {str(e)}")
        raise

# WebSocket endpoint
@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    logger.info(f"WebSocket connection attempt for user: {user_id}")
    await websocket.accept()
    logger.info(f"WebSocket connected for user: {user_id}")
    
    try:
        await websocket.send_json({"message": f"Connected to AURA WebSocket as user {user_id}"})
        while True:
            data = await websocket.receive_text()
            logger.debug(f"WebSocket message received from user {user_id}: {data}")
            # Handle WebSocket messages here
            await websocket.send_json({"message": f"Received: {data}"})
    except Exception as e:
        logger.error(f"WebSocket error for user {user_id}: {e}")
        logger.error(f"WebSocket error traceback: {traceback.format_exc()}")
    finally:
        logger.info(f"WebSocket disconnected for user: {user_id}")
        await websocket.close()

# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "environment": settings.ENV,
    }

# Import and include routers
from app.api.routes_auth import router as auth_router
from app.api.routes_agent import router as agent_router
from app.api.routes_tasks import router as tasks_router
from app.api.routes_speech import router as speech_router
from app.api.routes_integrations import router as integrations_router
from app.api.routes_sdk import router as sdk_router

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(agent_router, prefix="/api/agent", tags=["Agent"])
app.include_router(tasks_router, prefix="/api/tasks", tags=["Tasks"])
app.include_router(speech_router, prefix="/api/speech", tags=["Speech"])
app.include_router(integrations_router, prefix="/api/integrations", tags=["Integrations"])
app.include_router(sdk_router, prefix="/api/sdk", tags=["RunAnywhere SDK"])

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception occurred: {str(exc)}")
    logger.error(f"Request URL: {request.url}")
    logger.error(f"Request method: {request.method}")
    logger.error(f"Request headers: {dict(request.headers)}")
    logger.error(f"Exception traceback: {traceback.format_exc()}")
    
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "message": str(exc) if settings.ENV == "development" else "An unexpected error occurred"
        }
    )

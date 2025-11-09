from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    users,
    tasks,
    integrations,
    chat,
    voice,
    agent,
)

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
api_router.include_router(integrations.router, prefix="/integrations", tags=["Integrations"])
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])
api_router.include_router(voice.router, prefix="/voice", tags=["Voice"])
api_router.include_router(agent.router, prefix="/agent", tags=["Agent"])

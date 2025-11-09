"""
Integration routes - wrapper for v1 endpoints
"""
from fastapi import APIRouter
from app.api.v1.endpoints import integrations

router = APIRouter()

# Include all routes from v1 integrations
router.include_router(integrations.router, prefix="", tags=["Integrations"])

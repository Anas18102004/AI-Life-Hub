"""
SDK routes - wrapper for v1 endpoints
"""
from fastapi import APIRouter
from app.api.v1.endpoints import sdk

router = APIRouter()

# Include all routes from v1 SDK
router.include_router(sdk.router, prefix="", tags=["RunAnywhere SDK"])

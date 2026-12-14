"""Version 1 API router aggregating domain endpoint routers."""

from fastapi import APIRouter

from app.api.v1.endpoints import ai, health, playground

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(playground.router)
api_router.include_router(ai.router)

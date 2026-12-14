"""Health check API endpoint."""

from fastapi import APIRouter

from app.schemas.common import ApiResponse
from app.schemas.health import HealthCheckData
from app.services.health_service import get_health_status

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    response_model=ApiResponse[HealthCheckData],
    summary="Check API and database health",
)
def health_check() -> ApiResponse[HealthCheckData]:
    """Return operational readiness for the API, database, and AI configuration."""
    return ApiResponse(data=get_health_status())

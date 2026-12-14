"""Health check response schemas."""

from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, Field


class DatabaseHealth(BaseModel):
    """Database connectivity status."""

    status: Literal["connected", "disconnected"]
    dialect: str


class AIHealth(BaseModel):
    """Backend AI provider configuration status (never exposes secrets)."""

    provider: str = "google-genai"
    configured: bool
    model: str


class HealthCheckData(BaseModel):
    """Structured health check payload."""

    status: Literal["ok", "degraded"]
    service: str
    version: str
    environment: str
    database: DatabaseHealth
    ai: AIHealth
    checked_at: datetime = Field(default_factory=lambda: datetime.now(UTC))

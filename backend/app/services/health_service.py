"""Service logic for checking API, database, and AI readiness."""

from app.core.config import Settings, get_settings
from app.core.database import check_database_connection
from app.schemas.health import AIHealth, DatabaseHealth, HealthCheckData


def get_health_status(settings: Settings | None = None) -> HealthCheckData:
    """Inspect core subsystem readiness and return structured health data."""
    cfg = settings or get_settings()
    db_ok, dialect = check_database_connection()

    return HealthCheckData(
        status="ok" if db_ok else "degraded",
        service=cfg.APP_NAME,
        version=cfg.APP_VERSION,
        environment=cfg.ENVIRONMENT,
        database=DatabaseHealth(
            status="connected" if db_ok else "disconnected",
            dialect=dialect,
        ),
        ai=AIHealth(
            configured=cfg.is_ai_configured,
            model=cfg.GEMINI_MODEL,
        ),
    )

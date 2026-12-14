"""Application configuration loaded from environment variables."""

from functools import lru_cache
from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings for the DBMS Learning Platform API."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "SQLVision DBMS Learning Platform"
    APP_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    HOST: str = "127.0.0.1"
    PORT: int = 8000
    API_V1_PREFIX: str = "/api/v1"

    CORS_ORIGINS: Annotated[list[str], NoDecode] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    DATABASE_URL: str = "sqlite:///./data/platform.db"
    SQL_EXECUTION_TIMEOUT_SECONDS: int = 5
    SQL_MAX_ROWS: int = 500
    PLAYGROUND_SESSION_TTL_SECONDS: int = 1800
    PLAYGROUND_MAX_HISTORY: int = 50

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    AI_REQUEST_TIMEOUT_SECONDS: int = 30
    AI_MAX_HISTORY_MESSAGES: int = 16
    AI_MAX_MESSAGE_CHARS: int = 4000
    AI_MAX_CONTEXT_CHARS: int = 12000
    AI_RATE_LIMIT_PER_MINUTE: int = 30
    AI_CONVERSATION_TTL_SECONDS: int = 3600

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        """Accept either a comma-separated string or a list of origin URLs."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @property
    def is_ai_configured(self) -> bool:
        """Return whether a Gemini API key is configured on the server."""
        return bool(self.GEMINI_API_KEY.strip())


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()

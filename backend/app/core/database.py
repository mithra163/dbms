"""Database engine and session management.

Designed with SQLAlchemy so SQLite can power the initial sandboxed
playground while allowing a clean transition to PostgreSQL via DATABASE_URL.
"""

from collections.abc import Generator
from pathlib import Path

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings, get_settings


def _ensure_sqlite_directory(database_url: str) -> None:
    """Create the parent directory for file-backed SQLite databases if needed."""
    url = make_url(database_url)
    if url.get_backend_name() != "sqlite":
        return
    if url.database and url.database != ":memory:":
        Path(url.database).expanduser().resolve().parent.mkdir(parents=True, exist_ok=True)


def create_db_engine(settings: Settings | None = None) -> Engine:
    """Create a configured SQLAlchemy engine for SQLite or PostgreSQL."""
    cfg = settings or get_settings()
    _ensure_sqlite_directory(cfg.DATABASE_URL)

    url = make_url(cfg.DATABASE_URL)
    connect_args: dict[str, object] = {}
    if url.get_backend_name() == "sqlite":
        connect_args["check_same_thread"] = False

    return create_engine(
        cfg.DATABASE_URL,
        connect_args=connect_args,
        pool_pre_ping=True,
    )


engine = create_db_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """Yield a SQLAlchemy session for FastAPI dependency injection."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection(db_engine: Engine | None = None) -> tuple[bool, str]:
    """Execute a lightweight SELECT 1 probe and return (healthy, dialect_name)."""
    target_engine = db_engine or engine
    dialect = target_engine.dialect.name
    try:
        with target_engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True, dialect
    except Exception:
        return False, dialect

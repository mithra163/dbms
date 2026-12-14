"""Interactive SQL Playground API endpoints."""

from fastapi import APIRouter, Query

from app.schemas.playground import (
    PlaygroundExecuteRequest,
    PlaygroundExecuteResponse,
    PlaygroundResetRequest,
    PlaygroundResetResponse,
    PlaygroundVisualizeResponse,
    QueryHistoryResponse,
    TableRowsResponse,
    TableSchemaResponse,
    TablesListResponse,
)
from app.sql_engine.session_manager import playground_manager

router = APIRouter(prefix="/playground", tags=["playground"])

SESSION_ID_PATTERN = r"^[A-Za-z0-9_-]{3,80}$"


@router.post(
    "/execute",
    response_model=PlaygroundExecuteResponse,
    summary="Execute a single SQL statement inside an isolated session",
)
def execute_sql(payload: PlaygroundExecuteRequest) -> PlaygroundExecuteResponse:
    """Execute one SQLite statement against the student's isolated in-memory database."""
    return playground_manager.execute_query(
        payload.session_id,
        payload.query,
        include_trace=payload.include_trace,
    )


@router.post(
    "/visualize",
    response_model=PlaygroundVisualizeResponse,
    summary="Generate a non-destructive real-data execution animation trace for a SQL statement",
)
def visualize_sql(payload: PlaygroundExecuteRequest) -> PlaygroundVisualizeResponse:
    """Preview and return an ExecutionTrace backed by real session SQLite tables."""
    return playground_manager.visualize_query(payload.session_id, payload.query)


@router.get(
    "/tables",
    response_model=TablesListResponse,
    summary="List available tables and views in the session database",
)
def list_tables(
    session_id: str = Query(..., pattern=SESSION_ID_PATTERN),
) -> TablesListResponse:
    """Return table summaries, column metadata, and row counts."""
    return playground_manager.list_tables(session_id)


@router.get(
    "/tables/{table_name}/schema",
    response_model=TableSchemaResponse,
    summary="Get schema details for a single table or view",
)
def get_table_schema(
    table_name: str,
    session_id: str = Query(..., pattern=SESSION_ID_PATTERN),
) -> TableSchemaResponse:
    """Return column definitions, keys, indexes, and row count."""
    return playground_manager.get_table_schema(session_id, table_name)


@router.get(
    "/tables/{table_name}/rows",
    response_model=TableRowsResponse,
    summary="Inspect rows inside a single table or view",
)
def get_table_rows(
    table_name: str,
    session_id: str = Query(..., pattern=SESSION_ID_PATTERN),
    limit: int = Query(default=50, ge=1, le=500),
) -> TableRowsResponse:
    """Return table rows up to the requested limit."""
    return playground_manager.get_table_rows(session_id, table_name, limit=limit)


@router.post(
    "/reset",
    response_model=PlaygroundResetResponse,
    summary="Reset the student session database back to the University seed",
)
def reset_database(payload: PlaygroundResetRequest) -> PlaygroundResetResponse:
    """Restore the original University Database for the given session."""
    return playground_manager.reset_session(payload.session_id)


@router.get(
    "/history",
    response_model=QueryHistoryResponse,
    summary="Fetch per-session SQL query history",
)
def get_query_history(
    session_id: str = Query(..., pattern=SESSION_ID_PATTERN),
) -> QueryHistoryResponse:
    """Return the latest executed queries for the session."""
    history, reinitialized = playground_manager.get_history(session_id)
    return QueryHistoryResponse(
        session_id=session_id,
        history=history,
        session_reinitialized=reinitialized,
    )


@router.delete(
    "/history",
    response_model=QueryHistoryResponse,
    summary="Clear per-session SQL query history",
)
def clear_query_history(
    session_id: str = Query(..., pattern=SESSION_ID_PATTERN),
) -> QueryHistoryResponse:
    """Clear stored history for the given session only."""
    playground_manager.clear_history(session_id)
    return QueryHistoryResponse(session_id=session_id, history=[])

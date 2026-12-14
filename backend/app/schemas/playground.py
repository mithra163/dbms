"""Pydantic schemas for the interactive SQL Playground API."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


class PlaygroundExecuteRequest(BaseModel):
    """Request payload for executing a single SQL statement inside a session."""

    session_id: str = Field(
        min_length=3,
        max_length=80,
        pattern=r"^[A-Za-z0-9_-]+$",
        description="Student playground session identifier.",
    )
    query: str = Field(min_length=1, max_length=20000)
    include_trace: bool = False


class PlaygroundResetRequest(BaseModel):
    """Request payload to reset a session's in-memory database."""

    session_id: str = Field(
        min_length=3,
        max_length=80,
        pattern=r"^[A-Za-z0-9_-]+$",
    )


class SqlErrorInfo(BaseModel):
    """Structured SQLite or safety error details."""

    error_type: str
    message: str
    explanation: str
    hint: str | None = None
    line: int | None = None
    column: int | None = None


class PlaygroundExecuteResponse(BaseModel):
    """Structured SQLite execution response."""

    success: bool
    statement_type: str
    columns: list[str]
    rows: list[list[object]]
    rows_returned: int
    rows_affected: int
    execution_time_ms: float
    error: SqlErrorInfo | None = None
    database_changed: bool
    session_id: str
    in_transaction: bool
    truncated: bool = False
    session_reinitialized: bool = False
    trace: dict[str, Any] | None = None


class PlaygroundVisualizeResponse(BaseModel):
    """Non-destructive visual execution trace response for custom student SQL."""

    success: bool
    session_id: str
    statement_type: str
    trace: dict[str, Any] | None = None
    error: SqlErrorInfo | None = None
    session_reinitialized: bool = False


class TableColumnInfo(BaseModel):
    """Column metadata inspected via SQLite pragma introspection."""

    name: str
    data_type: str
    not_null: bool
    default_value: object | None = None
    primary_key: bool
    foreign_key_target: str | None = None


class TableSummary(BaseModel):
    """Summary entry for a table or view in the Database Explorer."""

    name: str
    object_type: Literal["table", "view"]
    row_count: int
    columns: list[TableColumnInfo]


class TablesListResponse(BaseModel):
    """Explorer tables response."""

    session_id: str
    in_transaction: bool
    session_reinitialized: bool
    tables: list[TableSummary]


class TableSchemaResponse(BaseModel):
    """Detailed schema response for a single table or view."""

    session_id: str
    table_name: str
    object_type: Literal["table", "view"]
    row_count: int
    columns: list[TableColumnInfo]
    indexes: list[str]
    session_reinitialized: bool = False


class TableRowsResponse(BaseModel):
    """Sample rows inspection response for a single table or view."""

    session_id: str
    table_name: str
    columns: list[str]
    rows: list[list[object]]
    total_rows: int
    truncated: bool
    session_reinitialized: bool = False


class PlaygroundResetResponse(BaseModel):
    """Confirmation payload after resetting a session database."""

    success: bool
    session_id: str
    message: str
    tables: list[TableSummary]


class QueryHistoryItem(BaseModel):
    """Per-session executed query log item."""

    id: str
    query: str
    statement_type: str
    executed_at: datetime
    success: bool
    execution_time_ms: float
    rows_returned: int
    rows_affected: int
    error_summary: str | None = None


class QueryHistoryResponse(BaseModel):
    """Session query history payload."""

    session_id: str
    history: list[QueryHistoryItem]
    session_reinitialized: bool = False

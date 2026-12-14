"""Isolated per-session in-memory SQLite manager and safe execution engine."""

from __future__ import annotations

import sqlite3
import threading
import time
import uuid
from collections import deque
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Literal

from fastapi import status

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.schemas.playground import (
    PlaygroundExecuteResponse,
    PlaygroundResetResponse,
    PlaygroundVisualizeResponse,
    QueryHistoryItem,
    TableColumnInfo,
    TableRowsResponse,
    TableSchemaResponse,
    TablesListResponse,
    TableSummary,
)
from app.sql_engine.error_explainer import translate_sqlite_error
from app.sql_engine.safety import (
    SqlSafetyError,
    sqlite_authorizer,
    validate_and_classify_sql,
)
from app.sql_engine.seed import UNIVERSITY_SEED_SQL
from app.sql_engine.tracer import (
    build_trace_for_executed_query,
    capture_dml_ddl_context,
)


def _quote_identifier(identifier: str) -> str:
    """Safely quote a validated SQLite identifier."""
    return '"' + identifier.replace('"', '""') + '"'


def _create_seeded_connection() -> sqlite3.Connection:
    """Create a fresh isolated in-memory SQLite connection seeded with University DB."""
    conn = sqlite3.connect(":memory:", check_same_thread=False, isolation_level=None)
    conn.executescript(UNIVERSITY_SEED_SQL)
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.set_authorizer(sqlite_authorizer)
    return conn


@dataclass
class PlaygroundSession:
    """Isolated student database session with its own lock and query history."""

    session_id: str
    conn: sqlite3.Connection
    lock: threading.RLock = field(default_factory=threading.RLock)
    history: deque[QueryHistoryItem] = field(default_factory=lambda: deque(maxlen=50))
    created_at: float = field(default_factory=time.monotonic)
    last_accessed: float = field(default_factory=time.monotonic)


class PlaygroundSessionManager:
    """Manages isolated per-session in-memory SQLite databases."""

    def __init__(self) -> None:
        self._sessions: dict[str, PlaygroundSession] = {}
        self._registry_lock = threading.Lock()

    def _prune_expired_locked(self, ttl_seconds: int) -> None:
        """Remove inactive sessions older than ttl_seconds (must hold _registry_lock)."""
        if ttl_seconds <= 0:
            return
        now = time.monotonic()
        expired_ids = [
            sid
            for sid, session in self._sessions.items()
            if now - session.last_accessed > ttl_seconds
        ]
        for sid in expired_ids:
            sess = self._sessions.pop(sid)
            try:
                sess.conn.close()
            except Exception:
                pass

    def get_or_create_session(
        self, session_id: str, ttl_seconds: int | None = None
    ) -> tuple[PlaygroundSession, bool]:
        """Return (session, reinitialized) creating a fresh seeded session if needed."""
        cfg = get_settings()
        ttl = cfg.PLAYGROUND_SESSION_TTL_SECONDS if ttl_seconds is None else ttl_seconds
        max_history = cfg.PLAYGROUND_MAX_HISTORY

        with self._registry_lock:
            self._prune_expired_locked(ttl)
            existing = self._sessions.get(session_id)
            if existing is not None:
                existing.last_accessed = time.monotonic()
                return existing, False

            conn = _create_seeded_connection()
            session = PlaygroundSession(
                session_id=session_id,
                conn=conn,
                history=deque(maxlen=max_history),
            )
            self._sessions[session_id] = session
            return session, True

    def execute_query(
        self,
        session_id: str,
        raw_query: str,
        *,
        timeout_seconds: float | None = None,
        max_rows: int | None = None,
        include_trace: bool = False,
    ) -> PlaygroundExecuteResponse:
        """Validate and execute one SQL statement inside the student's isolated session."""
        cfg = get_settings()
        timeout = (
            float(cfg.SQL_EXECUTION_TIMEOUT_SECONDS)
            if timeout_seconds is None
            else float(timeout_seconds)
        )
        row_cap = cfg.SQL_MAX_ROWS if max_rows is None else max_rows

        session, reinitialized = self.get_or_create_session(session_id)
        start = time.monotonic()

        with session.lock:
            session.last_accessed = time.monotonic()

            try:
                parsed = validate_and_classify_sql(raw_query)
            except SqlSafetyError as safety_exc:
                elapsed_ms = round((time.monotonic() - start) * 1000, 2)
                err_info = {
                    "error_type": safety_exc.code,
                    "message": safety_exc.message,
                    "explanation": safety_exc.message,
                    "hint": safety_exc.hint,
                }
                self._record_history(
                    session=session,
                    query=raw_query.strip(),
                    statement_type="RESTRICTED",
                    success=False,
                    elapsed_ms=elapsed_ms,
                    rows_returned=0,
                    rows_affected=0,
                    error_summary=safety_exc.message,
                )
                return PlaygroundExecuteResponse(
                    success=False,
                    statement_type="RESTRICTED",
                    columns=[],
                    rows=[],
                    rows_returned=0,
                    rows_affected=0,
                    execution_time_ms=elapsed_ms,
                    error=err_info,
                    database_changed=False,
                    session_id=session_id,
                    in_transaction=session.conn.in_transaction,
                    truncated=False,
                    session_reinitialized=reinitialized,
                )

            def _progress_handler() -> int:
                return 1 if (time.monotonic() - start) > timeout else 0

            pre_dml_ctx = (
                capture_dml_ddl_context(session.conn, parsed)
                if include_trace and not parsed.returns_rows
                else None
            )

            cursor = session.conn.cursor()
            try:
                session.conn.set_progress_handler(_progress_handler, 1000)
                cursor.execute(parsed.sql)

                columns: list[str] = []
                rows: list[list[object]] = []
                truncated = False
                rows_returned = 0
                rows_affected = 0

                if cursor.description is not None:
                    columns = [desc[0] for desc in cursor.description]
                    fetched = cursor.fetchmany(row_cap + 1)
                    if len(fetched) > row_cap:
                        truncated = True
                        fetched = fetched[:row_cap]
                    rows = [list(r) for r in fetched]
                    rows_returned = len(rows)
                else:
                    rows_affected = max(0, cursor.rowcount) if cursor.rowcount != -1 else 0

                trace_payload = None
                if include_trace:
                    trace_payload = build_trace_for_executed_query(
                        conn=session.conn,
                        parsed=parsed,
                        columns=columns,
                        rows=rows,
                        rows_affected=rows_affected,
                        pre_dml_context=pre_dml_ctx,
                    )

                elapsed_ms = round((time.monotonic() - start) * 1000, 2)
                self._record_history(
                    session=session,
                    query=parsed.sql,
                    statement_type=parsed.statement_type,
                    success=True,
                    elapsed_ms=elapsed_ms,
                    rows_returned=rows_returned,
                    rows_affected=rows_affected,
                    error_summary=None,
                )

                return PlaygroundExecuteResponse(
                    success=True,
                    statement_type=parsed.statement_type,
                    columns=columns,
                    rows=rows,
                    rows_returned=rows_returned,
                    rows_affected=rows_affected,
                    execution_time_ms=elapsed_ms,
                    error=None,
                    database_changed=parsed.database_changed,
                    session_id=session_id,
                    in_transaction=session.conn.in_transaction,
                    truncated=truncated,
                    session_reinitialized=reinitialized,
                    trace=trace_payload,
                )

            except sqlite3.Error as exc:
                elapsed_ms = round((time.monotonic() - start) * 1000, 2)
                err_info = translate_sqlite_error(exc, parsed.sql)
                self._record_history(
                    session=session,
                    query=parsed.sql,
                    statement_type=parsed.statement_type,
                    success=False,
                    elapsed_ms=elapsed_ms,
                    rows_returned=0,
                    rows_affected=0,
                    error_summary=err_info.message,
                )
                return PlaygroundExecuteResponse(
                    success=False,
                    statement_type=parsed.statement_type,
                    columns=[],
                    rows=[],
                    rows_returned=0,
                    rows_affected=0,
                    execution_time_ms=elapsed_ms,
                    error=err_info,
                    database_changed=False,
                    session_id=session_id,
                    in_transaction=session.conn.in_transaction,
                    truncated=False,
                    session_reinitialized=reinitialized,
                )
            finally:
                session.conn.set_progress_handler(None, 0)
                cursor.close()

    def _record_history(
        self,
        *,
        session: PlaygroundSession,
        query: str,
        statement_type: str,
        success: bool,
        elapsed_ms: float,
        rows_returned: int,
        rows_affected: int,
        error_summary: str | None,
    ) -> None:
        item = QueryHistoryItem(
            id=str(uuid.uuid4()),
            query=query,
            statement_type=statement_type,
            executed_at=datetime.now(UTC),
            success=success,
            execution_time_ms=elapsed_ms,
            rows_returned=rows_returned,
            rows_affected=rows_affected,
            error_summary=error_summary,
        )
        session.history.appendleft(item)

    def list_tables(self, session_id: str) -> TablesListResponse:
        """Inspect all user tables and views in the session database."""
        session, reinitialized = self.get_or_create_session(session_id)
        with session.lock:
            session.last_accessed = time.monotonic()
            tables = self._inspect_all_tables(session.conn)
            return TablesListResponse(
                session_id=session_id,
                in_transaction=session.conn.in_transaction,
                session_reinitialized=reinitialized,
                tables=tables,
            )

    def get_table_schema(self, session_id: str, table_name: str) -> TableSchemaResponse:
        """Return detailed column, key, and index metadata for a validated table."""
        session, reinitialized = self.get_or_create_session(session_id)
        with session.lock:
            session.last_accessed = time.monotonic()
            verified_name, obj_type = self._resolve_table_name(session.conn, table_name)
            columns = self._inspect_columns(session.conn, verified_name)
            row_count = self._count_rows(session.conn, verified_name)
            indexes = self._inspect_indexes(session.conn, verified_name)
            return TableSchemaResponse(
                session_id=session_id,
                table_name=verified_name,
                object_type=obj_type,
                row_count=row_count,
                columns=columns,
                indexes=indexes,
                session_reinitialized=reinitialized,
            )

    def get_table_rows(
        self, session_id: str, table_name: str, limit: int = 50
    ) -> TableRowsResponse:
        """Return up to `limit` rows for a validated table or view."""
        cfg = get_settings()
        safe_limit = max(1, min(limit, cfg.SQL_MAX_ROWS))
        session, reinitialized = self.get_or_create_session(session_id)

        with session.lock:
            session.last_accessed = time.monotonic()
            verified_name, _ = self._resolve_table_name(session.conn, table_name)
            total_rows = self._count_rows(session.conn, verified_name)
            quoted = _quote_identifier(verified_name)
            cur = session.conn.cursor()
            try:
                cur.execute(f"SELECT * FROM {quoted} LIMIT ?", (safe_limit,))
                columns = [d[0] for d in (cur.description or [])]
                rows = [list(r) for r in cur.fetchall()]
            finally:
                cur.close()

            return TableRowsResponse(
                session_id=session_id,
                table_name=verified_name,
                columns=columns,
                rows=rows,
                total_rows=total_rows,
                truncated=total_rows > len(rows),
                session_reinitialized=reinitialized,
            )

    def reset_session(self, session_id: str) -> PlaygroundResetResponse:
        """Restore the current session's database back to the clean University DB seed."""
        session, _ = self.get_or_create_session(session_id)
        with session.lock:
            old_conn = session.conn
            session.conn = _create_seeded_connection()
            session.last_accessed = time.monotonic()
            try:
                old_conn.close()
            except Exception:
                pass
            tables = self._inspect_all_tables(session.conn)
            return PlaygroundResetResponse(
                success=True,
                session_id=session_id,
                message="Session database restored to the original University Database.",
                tables=tables,
            )

    def get_history(self, session_id: str) -> tuple[list[QueryHistoryItem], bool]:
        """Return query execution history for the specified session."""
        session, reinitialized = self.get_or_create_session(session_id)
        with session.lock:
            session.last_accessed = time.monotonic()
            return list(session.history), reinitialized

    def visualize_query(
        self, session_id: str, raw_query: str
    ) -> PlaygroundVisualizeResponse:
        """Build a real-data visual trace without persisting side effects."""
        cfg = get_settings()
        timeout = float(cfg.SQL_EXECUTION_TIMEOUT_SECONDS)
        row_cap = cfg.SQL_MAX_ROWS
        session, reinitialized = self.get_or_create_session(session_id)
        start = time.monotonic()

        with session.lock:
            session.last_accessed = time.monotonic()
            try:
                parsed = validate_and_classify_sql(raw_query)
            except SqlSafetyError as safety_exc:
                return PlaygroundVisualizeResponse(
                    success=False,
                    session_id=session_id,
                    statement_type="RESTRICTED",
                    error={
                        "error_type": safety_exc.code,
                        "message": safety_exc.message,
                        "explanation": safety_exc.message,
                        "hint": safety_exc.hint,
                    },
                    session_reinitialized=reinitialized,
                )

            if parsed.statement_type in {"BEGIN", "COMMIT", "ROLLBACK", "SAVEPOINT", "RELEASE"}:
                return PlaygroundVisualizeResponse(
                    success=False,
                    session_id=session_id,
                    statement_type=parsed.statement_type,
                    error={
                        "error_type": "TRACE_UNSUPPORTED_STATEMENT",
                        "message": f"Transaction control statement '{parsed.statement_type}' modifies transaction boundaries; execute it directly with Run SQL.",
                        "explanation": "Use Chapter 14 lessons to animate transaction commit/rollback checkpoints.",
                    },
                    session_reinitialized=reinitialized,
                )

            def _progress_handler() -> int:
                return 1 if (time.monotonic() - start) > timeout else 0

            pre_dml_ctx = (
                capture_dml_ddl_context(session.conn, parsed)
                if not parsed.returns_rows
                else None
            )

            cursor = session.conn.cursor()
            savepoint_active = False
            try:
                if not parsed.returns_rows:
                    cursor.execute("SAVEPOINT _vis_preview")
                    savepoint_active = True

                session.conn.set_progress_handler(_progress_handler, 1000)
                cursor.execute(parsed.sql)

                columns: list[str] = []
                rows: list[list[object]] = []
                rows_affected = 0
                if cursor.description is not None:
                    columns = [desc[0] for desc in cursor.description]
                    rows = [list(r) for r in cursor.fetchmany(row_cap)]
                else:
                    rows_affected = max(0, cursor.rowcount) if cursor.rowcount != -1 else 0

                trace_payload = build_trace_for_executed_query(
                    conn=session.conn,
                    parsed=parsed,
                    columns=columns,
                    rows=rows,
                    rows_affected=rows_affected,
                    pre_dml_context=pre_dml_ctx,
                )
                return PlaygroundVisualizeResponse(
                    success=True,
                    session_id=session_id,
                    statement_type=parsed.statement_type,
                    trace=trace_payload,
                    session_reinitialized=reinitialized,
                )
            except sqlite3.Error as exc:
                err_info = translate_sqlite_error(exc, parsed.sql)
                return PlaygroundVisualizeResponse(
                    success=False,
                    session_id=session_id,
                    statement_type=parsed.statement_type,
                    error=err_info,
                    session_reinitialized=reinitialized,
                )
            finally:
                session.conn.set_progress_handler(None, 0)
                if savepoint_active:
                    try:
                        cursor.execute("ROLLBACK TO SAVEPOINT _vis_preview")
                        cursor.execute("RELEASE SAVEPOINT _vis_preview")
                    except sqlite3.Error:
                        pass
                cursor.close()

    def clear_history(self, session_id: str) -> None:
        """Clear query execution history only for the specified session."""
        session, _ = self.get_or_create_session(session_id)
        with session.lock:
            session.last_accessed = time.monotonic()
            session.history.clear()

    def _resolve_table_name(
        self, conn: sqlite3.Connection, requested_name: str
    ) -> tuple[str, Literal["table", "view"]]:
        """Resolve a table/view name safely against sqlite_master (case-insensitive fallback)."""
        cur = conn.cursor()
        try:
            cur.execute(
                """
                SELECT name, type
                FROM sqlite_master
                WHERE type IN ('table', 'view')
                  AND name NOT LIKE 'sqlite_%'
                  AND LOWER(name) = LOWER(?)
                LIMIT 1
                """,
                (requested_name,),
            )
            row = cur.fetchone()
        finally:
            cur.close()

        if not row:
            raise AppError(
                code="TABLE_NOT_FOUND",
                message=f"Table or view '{requested_name}' does not exist in this session.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        obj_type: Literal["table", "view"] = "view" if row[1] == "view" else "table"
        return str(row[0]), obj_type

    def _inspect_all_tables(self, conn: sqlite3.Connection) -> list[TableSummary]:
        cur = conn.cursor()
        try:
            cur.execute(
                """
                SELECT name, type
                FROM sqlite_master
                WHERE type IN ('table', 'view')
                  AND name NOT LIKE 'sqlite_%'
                ORDER BY CASE type WHEN 'table' THEN 0 ELSE 1 END, name ASC
                """
            )
            entries = cur.fetchall()
        finally:
            cur.close()

        summaries: list[TableSummary] = []
        for name, obj_type in entries:
            table_name = str(name)
            columns = self._inspect_columns(conn, table_name)
            row_count = self._count_rows(conn, table_name)
            summaries.append(
                TableSummary(
                    name=table_name,
                    object_type="view" if obj_type == "view" else "table",
                    row_count=row_count,
                    columns=columns,
                )
            )
        return summaries

    def _inspect_columns(
        self, conn: sqlite3.Connection, verified_table_name: str
    ) -> list[TableColumnInfo]:
        quoted = _quote_identifier(verified_table_name)
        cur = conn.cursor()
        try:
            cur.execute(f"PRAGMA table_info({quoted})")
            col_rows = cur.fetchall()

            cur.execute(f"PRAGMA foreign_key_list({quoted})")
            fk_rows = cur.fetchall()
        finally:
            cur.close()

        fk_map: dict[str, str] = {}
        for fk in fk_rows:
            # PRAGMA foreign_key_list columns: id, seq, table, from, to, on_update, on_delete, match
            from_col = str(fk[3])
            target_table = str(fk[2])
            target_col = str(fk[4])
            fk_map[from_col] = f"{target_table}({target_col})"

        columns: list[TableColumnInfo] = []
        for col in col_rows:
            # PRAGMA table_info: cid, name, type, notnull, dflt_value, pk
            col_name = str(col[1])
            columns.append(
                TableColumnInfo(
                    name=col_name,
                    data_type=str(col[2] or "ANY"),
                    not_null=bool(col[3]),
                    default_value=col[4],
                    primary_key=bool(col[5]),
                    foreign_key_target=fk_map.get(col_name),
                )
            )
        return columns

    def _inspect_indexes(
        self, conn: sqlite3.Connection, verified_table_name: str
    ) -> list[str]:
        quoted = _quote_identifier(verified_table_name)
        cur = conn.cursor()
        try:
            cur.execute(f"PRAGMA index_list({quoted})")
            rows = cur.fetchall()
        finally:
            cur.close()
        return [str(r[1]) for r in rows]

    def _count_rows(
        self, conn: sqlite3.Connection, verified_table_name: str
    ) -> int:
        quoted = _quote_identifier(verified_table_name)
        cur = conn.cursor()
        try:
            cur.execute(f"SELECT COUNT(*) FROM {quoted}")
            row = cur.fetchone()
            return int(row[0]) if row else 0
        except sqlite3.Error:
            return 0
        finally:
            cur.close()


playground_manager = PlaygroundSessionManager()

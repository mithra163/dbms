"""SQLite query safety validation, authorizer, and statement classification."""

from __future__ import annotations

import sqlite3
from dataclasses import dataclass

SAFE_PRAGMAS = frozenset(
    {
        "table_info",
        "table_xinfo",
        "index_list",
        "index_info",
        "foreign_key_list",
        "foreign_keys",
    }
)

DDL_STATEMENTS = frozenset(
    {
        "CREATE",
        "ALTER",
        "DROP",
    }
)

DML_STATEMENTS = frozenset(
    {
        "INSERT",
        "UPDATE",
        "DELETE",
        "REPLACE",
    }
)


@dataclass(frozen=True)
class ParsedStatement:
    """Validated single SQL statement metadata."""

    sql: str
    statement_type: str
    returns_rows: bool
    database_changed: bool


class SqlSafetyError(Exception):
    """Raised when a student SQL statement violates playground safety rules."""

    def __init__(self, message: str, hint: str | None = None, code: str = "SAFETY_VIOLATION") -> None:
        self.message = message
        self.hint = hint
        self.code = code
        super().__init__(message)


def split_sql_statements(raw_sql: str) -> list[str]:
    """Split SQL text into non-empty statements while respecting quotes and comments."""
    statements: list[str] = []
    buf: list[str] = []
    i = 0
    n = len(raw_sql)
    in_single = False
    in_double = False
    in_line_comment = False
    in_block_comment = False

    while i < n:
        ch = raw_sql[i]
        nxt = raw_sql[i + 1] if i + 1 < n else ""

        if in_line_comment:
            buf.append(ch)
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue

        if in_block_comment:
            buf.append(ch)
            if ch == "*" and nxt == "/":
                buf.append("/")
                in_block_comment = False
                i += 2
            else:
                i += 1
            continue

        if not in_single and not in_double:
            if ch == "-" and nxt == "-":
                buf.append("--")
                in_line_comment = True
                i += 2
                continue
            if ch == "/" and nxt == "*":
                buf.append("/*")
                in_block_comment = True
                i += 2
                continue
            if ch == ";":
                candidate = "".join(buf).strip()
                if _has_executable_tokens(candidate):
                    statements.append(candidate)
                buf = []
                i += 1
                continue

        if ch == "'" and not in_double:
            if in_single and nxt == "'":
                buf.append("''")
                i += 2
                continue
            in_single = not in_single
        elif ch == '"' and not in_single:
            if in_double and nxt == '"':
                buf.append('""')
                i += 2
                continue
            in_double = not in_double

        buf.append(ch)
        i += 1

    trailing = "".join(buf).strip()
    if _has_executable_tokens(trailing):
        statements.append(trailing)

    return statements


def _strip_leading_comments(sql: str) -> str:
    """Return SQL text with leading whitespace and SQL comments removed."""
    i = 0
    n = len(sql)
    while i < n:
        while i < n and sql[i].isspace():
            i += 1
        if i + 1 < n and sql[i : i + 2] == "--":
            nl = sql.find("\n", i + 2)
            i = n if nl == -1 else nl + 1
            continue
        if i + 1 < n and sql[i : i + 2] == "/*":
            end = sql.find("*/", i + 2)
            if end == -1:
                return ""
            i = end + 2
            continue
        break
    return sql[i:].strip()


def _has_executable_tokens(sql: str) -> bool:
    """Return True if the SQL chunk contains anything other than comments/whitespace."""
    return bool(_strip_leading_comments(sql))


def _first_keyword(sql: str) -> str:
    """Extract the leading SQL keyword after comments and whitespace."""
    cleaned = _strip_leading_comments(sql)
    token: list[str] = []
    for ch in cleaned:
        if ch.isalpha() or ch == "_":
            token.append(ch.upper())
        else:
            break
    return "".join(token)


def _second_keyword(sql: str) -> str:
    """Extract the second SQL keyword for compound statements like CREATE TABLE."""
    cleaned = _strip_leading_comments(sql)
    parts = cleaned.split(None, 2)
    if len(parts) < 2:
        return ""
    return "".join(ch.upper() for ch in parts[1] if ch.isalpha() or ch == "_")


def validate_and_classify_sql(raw_sql: str) -> ParsedStatement:
    """Validate that input is a single safe SQL statement and classify its role."""
    statements = split_sql_statements(raw_sql)
    if not statements:
        raise SqlSafetyError(
            "Please enter a SQL statement before executing.",
            hint="Try running SELECT * FROM STUDENTS; to inspect the sample data.",
            code="EMPTY_QUERY",
        )

    if len(statements) > 1:
        raise SqlSafetyError(
            "Only one SQL statement can be executed per request in the playground.",
            hint="Run one statement at a time (remove extra statements after the first semicolon).",
            code="MULTIPLE_STATEMENTS_NOT_ALLOWED",
        )

    stmt = statements[0]
    first = _first_keyword(stmt)
    second = _second_keyword(stmt)

    if first in {"ATTACH", "DETACH"}:
        raise SqlSafetyError(
            f"{first} statements are disabled in the SQL Playground.",
            hint="Work directly within your isolated University Database session tables.",
            code="RESTRICTED_STATEMENT",
        )

    if first == "VACUUM":
        raise SqlSafetyError(
            "VACUUM is disabled in the SQL Playground.",
            code="RESTRICTED_STATEMENT",
        )

    if first == "PRAGMA":
        cleaned = _strip_leading_comments(stmt)
        pragma_body = cleaned[6:].strip()
        pragma_name = ""
        for ch in pragma_body:
            if ch.isalnum() or ch == "_":
                pragma_name += ch.lower()
            else:
                break
        if pragma_name not in SAFE_PRAGMAS:
            raise SqlSafetyError(
                f"PRAGMA '{pragma_name or 'unknown'}' is restricted in the playground.",
                hint="Use safe introspection like PRAGMA table_info('STUDENTS'); or inspect tables via the Database Explorer.",
                code="RESTRICTED_PRAGMA",
            )

    if first in {"CREATE", "ALTER", "DROP"}:
        stmt_type = f"{first} {second}".strip() if second else first
        return ParsedStatement(
            sql=stmt,
            statement_type=stmt_type,
            returns_rows=False,
            database_changed=True,
        )

    if first in DML_STATEMENTS:
        return ParsedStatement(
            sql=stmt,
            statement_type=first,
            returns_rows=False,
            database_changed=True,
        )

    if first in {"BEGIN", "COMMIT", "END", "ROLLBACK", "SAVEPOINT", "RELEASE"}:
        stmt_type = f"{first} {second}".strip() if first == "ROLLBACK" and second == "TO" else first
        return ParsedStatement(
            sql=stmt,
            statement_type=stmt_type,
            returns_rows=False,
            database_changed=first in {"COMMIT", "END", "ROLLBACK"},
        )

    if first in {"SELECT", "WITH", "VALUES", "EXPLAIN", "PRAGMA"}:
        return ParsedStatement(
            sql=stmt,
            statement_type=first,
            returns_rows=True,
            database_changed=False,
        )

    return ParsedStatement(
        sql=stmt,
        statement_type=first or "SQL",
        returns_rows=False,
        database_changed=False,
    )


def sqlite_authorizer(
    action_code: int,
    arg1: str | None,
    arg2: str | None,
    _db_name: str | None,
    _trigger_name: str | None,
) -> int:
    """SQLite authorizer callback restricting filesystem/extension/unsafe pragma operations."""
    if action_code in {sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH}:
        return sqlite3.SQLITE_DENY

    if action_code == sqlite3.SQLITE_FUNCTION and arg2 and arg2.lower() == "load_extension":
        return sqlite3.SQLITE_DENY

    if action_code == sqlite3.SQLITE_PRAGMA:
        pragma_name = (arg1 or "").lower()
        if pragma_name not in SAFE_PRAGMAS:
            return sqlite3.SQLITE_DENY

    return sqlite3.SQLITE_OK

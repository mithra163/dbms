"""Beginner-friendly SQLite error translator without inventing causes."""

from __future__ import annotations

import re
import sqlite3

from app.schemas.playground import SqlErrorInfo


def translate_sqlite_error(exc: sqlite3.Error, sql: str) -> SqlErrorInfo:
    """Translate a genuine sqlite3.Error into structured feedback with reliable hints."""
    raw_message = str(exc).strip()
    lower = raw_message.lower()

    # 1. Syntax error
    near_match = re.search(r'near "([^"]+)": syntax error', raw_message, re.IGNORECASE)
    if near_match:
        token = near_match.group(1)
        line, col = _locate_token(sql, token)
        return SqlErrorInfo(
            error_type="SYNTAX_ERROR",
            message=raw_message,
            explanation=f"SQLite found unexpected syntax near `{token}`.",
            hint="Check for missing commas, unmatched quotes/parentheses, or misspelled SQL keywords before this token.",
            line=line,
            column=col,
        )

    # 2. Missing table
    table_match = re.search(r"no such table:\s*([^\s]+)", raw_message, re.IGNORECASE)
    if table_match:
        table_name = table_match.group(1)
        line, col = _locate_token(sql, table_name)
        return SqlErrorInfo(
            error_type="MISSING_TABLE",
            message=raw_message,
            explanation=f"The table or view `{table_name}` does not exist in your current session database.",
            hint="Check the Database Explorer on the left for exact table names (DEPARTMENTS, STUDENTS, COURSES, ENROLLMENTS, FACULTY).",
            line=line,
            column=col,
        )

    # 3. Missing column
    col_match = re.search(r"no such column:\s*([^\s]+)", raw_message, re.IGNORECASE)
    if col_match:
        col_name = col_match.group(1)
        line, col = _locate_token(sql, col_name.split(".")[-1])
        return SqlErrorInfo(
            error_type="MISSING_COLUMN",
            message=raw_message,
            explanation=f"Column `{col_name}` was not found in the table(s) referenced by this query.",
            hint="Expand the table in the Database Explorer to verify column spelling, or use single quotes '...' for text values instead of column names.",
            line=line,
            column=col,
        )

    # 4. Insert column/value count mismatch
    if "columns but" in lower and "values were supplied" in lower:
        return SqlErrorInfo(
            error_type="COLUMN_VALUE_MISMATCH",
            message=raw_message,
            explanation="The number of values in VALUES (...) does not match the number of target columns.",
            hint="Verify your column list count matches the value count in VALUES (...).",
        )

    # 5. Unique / Primary Key constraint
    if "unique constraint failed" in lower:
        target = raw_message.split(":", 1)[-1].strip() if ":" in raw_message else "key column"
        return SqlErrorInfo(
            error_type="UNIQUE_CONSTRAINT_VIOLATION",
            message=raw_message,
            explanation=f"A row with the same unique or primary key value already exists ({target}).",
            hint="Use a new unused primary key / unique value, or update the existing row instead of inserting a duplicate.",
        )

    # 6. Foreign key constraint
    if "foreign key constraint failed" in lower:
        return SqlErrorInfo(
            error_type="FOREIGN_KEY_VIOLATION",
            message=raw_message,
            explanation="This write references a parent key that does not exist (or tries to delete a parent row still referenced by child rows).",
            hint="Ensure referenced IDs exist in the parent table first, or delete dependent child rows before deleting a parent row.",
        )

    # 7. NOT NULL constraint
    if "not null constraint failed" in lower:
        target = raw_message.split(":", 1)[-1].strip() if ":" in raw_message else "required column"
        return SqlErrorInfo(
            error_type="NOT_NULL_VIOLATION",
            message=raw_message,
            explanation=f"Column `{target}` is declared NOT NULL and cannot store a NULL value.",
            hint="Provide a concrete non-null value for that column in your INSERT or UPDATE.",
        )

    # 8. CHECK constraint
    if "check constraint failed" in lower:
        return SqlErrorInfo(
            error_type="CHECK_CONSTRAINT_VIOLATION",
            message=raw_message,
            explanation="A value violated a table CHECK domain rule (for example, age >= 15 or marks between 0 and 100).",
            hint="Check the column constraints in the schema and adjust the value to satisfy the condition.",
        )

    # 9. Aggregate misuse
    if "misuse of aggregate" in lower:
        return SqlErrorInfo(
            error_type="AGGREGATE_ERROR",
            message=raw_message,
            explanation="An aggregate function (such as COUNT, SUM, AVG, MIN, or MAX) was used in a clause that does not allow it (like WHERE).",
            hint="Move aggregate conditions from WHERE into HAVING (after GROUP BY), or use a subquery.",
        )

    # 10. Transaction sequence errors
    if "transaction" in lower or "savepoint" in lower:
        return SqlErrorInfo(
            error_type="TRANSACTION_ERROR",
            message=raw_message,
            explanation="The transaction command could not run in the current transaction state.",
            hint="Start a transaction with BEGIN; before COMMIT, ROLLBACK, or SAVEPOINT, and avoid opening a second BEGIN while one is already active.",
        )

    # 11. Interrupt / timeout
    if "interrupted" in lower:
        return SqlErrorInfo(
            error_type="EXECUTION_TIMEOUT",
            message="Query execution exceeded the playground time limit and was stopped safely.",
            explanation="Long-running queries (such as unbounded recursive CTEs or massive cross joins) are interrupted to protect server responsiveness.",
            hint="Add a termination condition (WHERE) or LIMIT to restrict the query workload.",
        )

    # Honest fallback when cause cannot be determined reliably
    return SqlErrorInfo(
        error_type="SQLITE_ERROR",
        message=raw_message,
        explanation="SQLite rejected this statement. The platform could not determine a more specific automated hint beyond the database error message above.",
        hint=None,
    )


def _locate_token(sql: str, token: str) -> tuple[int | None, int | None]:
    """Find approximate 1-based line and column of a token inside SQL text."""
    if not token:
        return None, None
    idx = sql.lower().find(token.lower())
    if idx == -1:
        return None, None
    preceding = sql[:idx]
    line = preceding.count("\n") + 1
    last_nl = preceding.rfind("\n")
    column = idx + 1 if last_nl == -1 else idx - last_nl
    return line, column

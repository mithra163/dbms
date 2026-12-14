"""Real-SQLite execution trace generator for custom student Playground queries."""

from __future__ import annotations

import re
import sqlite3
import uuid
from typing import Any

from app.sql_engine.safety import ParsedStatement

MAX_ANIMATED_SOURCE_ROWS = 30
MAX_ANIMATED_OUTPUT_ROWS = 40

_TOP_CLAUSE_RE = re.compile(
    r"\b(FROM|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|OFFSET|UNION\s+ALL|UNION|INTERSECT|EXCEPT)\b",
    re.IGNORECASE,
)


def _quote_ident(ident: str) -> str:
    return '"' + ident.replace('"', '""') + '"'


def _top_level_keyword_positions(sql: str) -> list[tuple[str, int, int]]:
    """Locate top-level SQL keywords outside quotes, comments, and parentheses."""
    matches: list[tuple[str, int, int]] = []
    n = len(sql)
    i = 0
    depth = 0
    in_single = False
    in_double = False

    while i < n:
        ch = sql[i]
        nxt = sql[i + 1] if i + 1 < n else ""
        if in_single:
            if ch == "'" and nxt == "'":
                i += 2
                continue
            if ch == "'":
                in_single = False
            i += 1
            continue
        if in_double:
            if ch == '"' and nxt == '"':
                i += 2
                continue
            if ch == '"':
                in_double = False
            i += 1
            continue
        if ch == "'":
            in_single = True
            i += 1
            continue
        if ch == '"':
            in_double = True
            i += 1
            continue
        if ch == "(":
            depth += 1
            i += 1
            continue
        if ch == ")":
            depth = max(0, depth - 1)
            i += 1
            continue
        if depth == 0:
            m = _TOP_CLAUSE_RE.match(sql, i)
            if m and (i == 0 or not (sql[i - 1].isalnum() or sql[i - 1] == "_")):
                kw = re.sub(r"\s+", " ", m.group(1).upper())
                matches.append((kw, m.start(), m.end()))
                i = m.end()
                continue
        i += 1
    return matches


def _extract_clauses(sql: str) -> dict[str, str]:
    """Extract top-level SQL clauses (SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, OFFSET)."""
    cleaned = sql.strip().rstrip(";").strip()
    positions = _top_level_keyword_positions(cleaned)
    clauses: dict[str, str] = {}

    if re.match(r"^SELECT\b", cleaned, re.IGNORECASE):
        first_end = positions[0][1] if positions else len(cleaned)
        clauses["SELECT"] = cleaned[6:first_end].strip()

    for idx, (kw, _start, end) in enumerate(positions):
        next_start = positions[idx + 1][1] if idx + 1 < len(positions) else len(cleaned)
        clauses[kw] = cleaned[end:next_start].strip()

    return clauses


def _resolve_existing_tables(conn: sqlite3.Connection) -> dict[str, str]:
    """Map lowercase table/view names to their canonical name in sqlite_master."""
    cur = conn.cursor()
    try:
        cur.execute(
            "SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%'"
        )
        return {str(r[0]).lower(): str(r[0]) for r in cur.fetchall()}
    finally:
        cur.close()


def _snapshot_table(conn: sqlite3.Connection, table_name: str) -> dict[str, Any] | None:
    """Capture schema + up to MAX_ANIMATED_SOURCE_ROWS rows for a single existing table/view."""
    existing = _resolve_existing_tables(conn)
    canonical = existing.get(table_name.lower())
    if not canonical:
        return None

    quoted = _quote_ident(canonical)
    cur = conn.cursor()
    try:
        cur.execute(f"PRAGMA table_info({quoted})")
        info = cur.fetchall()
        pk_col = next((str(col[1]) for col in info if col[5]), None)
        schema_cols = [
            {
                "name": str(col[1]),
                "dataType": str(col[2] or "ANY"),
                "constraints": [
                    c
                    for c in (
                        "PRIMARY KEY" if col[5] else "",
                        "NOT NULL" if col[3] else "",
                        f"DEFAULT {col[4]}" if col[4] is not None else "",
                    )
                    if c
                ],
            }
            for col in info
        ]

        cur.execute(f"SELECT * FROM {quoted} LIMIT {MAX_ANIMATED_SOURCE_ROWS}")
        columns = [str(d[0]) for d in (cur.description or [])]
        rows = [list(r) for r in cur.fetchall()]
    finally:
        cur.close()

    return {
        "id": canonical,
        "name": canonical,
        "columns": columns,
        "primaryKey": pk_col,
        "rows": rows,
        "schemaColumns": schema_cols if not rows else None,
    }


def _extract_referenced_tables(from_clause: str, existing: dict[str, str]) -> list[tuple[str, str]]:
    """Return list of (canonical_table_name, alias_or_name) referenced in a FROM/JOIN clause."""
    tokens = re.findall(
        r"""["`]?([A-Za-z_][A-Za-z0-9_]*)["`]?(?:\s+(?:AS\s+)?([A-Za-z_][A-Za-z0-9_]*))?""",
        from_clause,
        re.IGNORECASE,
    )
    reserved = {"JOIN", "INNER", "LEFT", "RIGHT", "OUTER", "CROSS", "ON", "AS", "AND", "OR", "USING"}
    found: list[tuple[str, str]] = []
    seen: set[str] = set()
    for ident, alias in tokens:
        canonical = existing.get(ident.lower())
        if canonical and canonical.lower() not in seen:
            safe_alias = alias if alias and alias.upper() not in reserved else canonical
            found.append((canonical, safe_alias))
            seen.add(canonical.lower())
    return found


def _row_label(row: list[Any], columns: list[str], idx: int) -> str:
    if not row:
        return f"Row #{idx + 1}"
    if len(row) >= 2:
        return f"{columns[0]}={row[0]} ({row[1]})"
    return f"{columns[0]}={row[0]}"


def _find_matching_cols(select_expr: str, all_cols: list[str]) -> list[str]:
    if not select_expr or select_expr.strip().startswith("*"):
        return list(all_cols)
    matched = [
        col
        for col in all_cols
        if re.search(rf"\b{re.escape(col)}\b", select_expr, re.IGNORECASE)
    ]
    return matched or list(all_cols)


def _trace_select_query(
    conn: sqlite3.Connection,
    sql: str,
    final_columns: list[str],
    final_rows: list[list[Any]],
) -> dict[str, Any]:
    clauses = _extract_clauses(sql)
    existing = _resolve_existing_tables(conn)
    from_clause = clauses.get("FROM", "")
    referenced = _extract_referenced_tables(from_clause, existing) if from_clause else []

    initial_tables: dict[str, dict[str, Any]] = {}
    for tbl_name, _alias in referenced[:3]:
        snap = _snapshot_table(conn, tbl_name)
        if snap:
            initial_tables[tbl_name] = snap

    table_ids = list(initial_tables.keys())
    has_join = bool(re.search(r"\bJOIN\b", from_clause, re.IGNORECASE)) and len(table_ids) >= 2
    has_where = "WHERE" in clauses
    has_group = "GROUP BY" in clauses or bool(
        re.search(r"\b(COUNT|SUM|AVG|MIN|MAX)\s*\(", clauses.get("SELECT", ""), re.IGNORECASE)
    )
    has_having = "HAVING" in clauses
    has_distinct = bool(re.match(r"^DISTINCT\b", clauses.get("SELECT", ""), re.IGNORECASE))
    has_order = "ORDER BY" in clauses
    has_limit = "LIMIT" in clauses or "OFFSET" in clauses

    pipeline: list[str] = ["FROM"]
    if has_join:
        pipeline.append("JOIN")
    if has_where:
        pipeline.append("WHERE")
    if has_group:
        pipeline.append("GROUP BY")
    if has_having:
        pipeline.append("HAVING")
    pipeline.append("SELECT")
    if has_distinct:
        pipeline.append("DISTINCT")
    if has_order:
        pipeline.append("ORDER BY")
    if has_limit:
        pipeline.append("LIMIT / OFFSET")
    pipeline.append("RESULT")

    op_type = "SELECT"
    if has_join:
        op_type = "INNER_JOIN"
    elif has_having:
        op_type = "HAVING"
    elif has_group:
        op_type = "GROUP_BY"
    elif has_order or has_limit:
        op_type = "ORDER_BY" if has_order else "LIMIT_OFFSET"
    elif has_where:
        op_type = "WHERE"
    elif has_distinct:
        op_type = "DISTINCT"

    steps: list[dict[str, Any]] = []
    step_idx = 0

    def add_step(
        *,
        title: str,
        explanation: str,
        logical_stage: str,
        operation: str,
        highlights: dict[str, Any] | None = None,
        evaluated: list[dict[str, str]] | None = None,
        group_buckets: list[dict[str, Any]] | None = None,
        join_connections: list[dict[str, Any]] | None = None,
        output_table: dict[str, Any] | None = None,
        override_tables: dict[str, dict[str, Any]] | None = None,
        is_final: bool = False,
    ) -> None:
        nonlocal step_idx
        steps.append(
            {
                "stepIndex": step_idx,
                "title": title,
                "explanation": explanation,
                "logicalStage": logical_stage,
                "operation": operation,
                "inputTableIds": table_ids,
                "tableHighlights": highlights or {},
                "overrideTables": override_tables,
                "evaluatedConditions": evaluated or [],
                "groupBuckets": group_buckets,
                "joinConnections": join_connections,
                "outputTable": output_table,
                "isFinal": is_final,
            }
        )
        step_idx += 1

    # Step 1: Load source table(s)
    add_step(
        title="Load Source Relation" + ("s" if len(table_ids) > 1 else ""),
        explanation=(
            f"SQLite begins with the FROM clause, loading your live session table"
            f"{'s' if len(table_ids) != 1 else ''}: {', '.join(table_ids) if table_ids else 'evaluated expression'}."
        ),
        logical_stage="FROM",
        operation=op_type,
        highlights={
            tid: {
                "tableId": tid,
                "rowStatuses": {i: "neutral" for i in range(len(initial_tables[tid]["rows"]))},
                "highlightedColumns": [],
            }
            for tid in table_ids
        },
        output_table=None,
    )

    # Step 2 (optional): JOIN visualization
    if has_join and len(referenced) >= 2:
        left_name, left_alias = referenced[0]
        right_name, right_alias = referenced[1]
        left_snap = initial_tables.get(left_name)
        right_snap = initial_tables.get(right_name)
        join_conns: list[dict[str, Any]] = []
        left_statuses: dict[int, str] = {}
        right_statuses: dict[int, str] = {}

        if left_snap and right_snap:
            on_match = re.search(
                r"\bON\s+([A-Za-z0-9_\".]+)\s*=\s*([A-Za-z0-9_\".]+)",
                from_clause,
                re.IGNORECASE,
            )
            if on_match:
                expr_a, expr_b = on_match.group(1), on_match.group(2)
                col_a = expr_a.split(".")[-1].strip('"')
                col_b = expr_b.split(".")[-1].strip('"')
                l_col = col_a if col_a in left_snap["columns"] else col_b
                r_col = col_b if col_b in right_snap["columns"] else col_a
                if l_col in left_snap["columns"] and r_col in right_snap["columns"]:
                    li = left_snap["columns"].index(l_col)
                    ri = right_snap["columns"].index(r_col)
                    is_left_join = bool(re.search(r"\bLEFT\s+(?:OUTER\s+)?JOIN\b", from_clause, re.IGNORECASE))
                    for idx_l, lrow in enumerate(left_snap["rows"][:15]):
                        l_label = _row_label(lrow, left_snap["columns"], idx_l)
                        matched_any = False
                        for idx_r, rrow in enumerate(right_snap["rows"][:15]):
                            if lrow[li] is not None and lrow[li] == rrow[ri]:
                                matched_any = True
                                left_statuses[idx_l] = "matched"
                                right_statuses[idx_r] = "matched"
                                join_conns.append(
                                    {
                                        "leftLabel": l_label,
                                        "rightLabel": _row_label(rrow, right_snap["columns"], idx_r),
                                        "status": "matched",
                                        "detail": f"{l_col} = {r_col} ({lrow[li]})",
                                    }
                                )
                        if not matched_any:
                            left_statuses[idx_l] = "unmatched_padded" if is_left_join else "rejected"
                            if is_left_join:
                                join_conns.append(
                                    {
                                        "leftLabel": l_label,
                                        "rightLabel": None,
                                        "status": "unmatched_left",
                                        "detail": f"No match for {lrow[li]}; right columns padded with NULL",
                                    }
                                )

            add_step(
                title="Match Rows Across Joined Tables",
                explanation=(
                    f"Rows from {left_name} ({left_alias}) and {right_name} ({right_alias}) "
                    f"are paired according to the JOIN condition."
                ),
                logical_stage="JOIN",
                operation="LEFT_JOIN" if re.search(r"\bLEFT\b", from_clause, re.IGNORECASE) else "INNER_JOIN",
                highlights={
                    left_name: {"tableId": left_name, "rowStatuses": left_statuses, "highlightedColumns": []},
                    right_name: {"tableId": right_name, "rowStatuses": right_statuses, "highlightedColumns": []},
                },
                join_connections=join_conns[:16],
            )

    # Step 3 (optional): Real SQLite WHERE predicate evaluation per row on single source table
    where_filtered_rows: list[list[Any]] | None = None
    if has_where and len(referenced) == 1:
        tbl_name, tbl_alias = referenced[0]
        snap = initial_tables.get(tbl_name)
        where_expr = clauses["WHERE"]
        if snap:
            cur = conn.cursor()
            row_statuses: dict[int, str] = {}
            eval_list: list[dict[str, str]] = []
            kept_rows: list[list[Any]] = []
            try:
                alias_sql = f"AS {_quote_ident(tbl_alias)}" if tbl_alias != tbl_name else ""
                probe_sql = (
                    f"SELECT *, CASE WHEN ({where_expr}) THEN 1 ELSE 0 END AS __vis_match "
                    f"FROM {_quote_ident(tbl_name)} {alias_sql} LIMIT {MAX_ANIMATED_SOURCE_ROWS}"
                )
                cur.execute(probe_sql)
                probe_rows = cur.fetchall()
                for idx_r, prow in enumerate(probe_rows):
                    matched = bool(prow[-1])
                    raw_row = list(prow[:-1])
                    row_statuses[idx_r] = "matched" if matched else "rejected"
                    if matched:
                        kept_rows.append(raw_row)
                    eval_list.append(
                        {
                            "expression": where_expr,
                            "rowLabel": _row_label(raw_row, snap["columns"], idx_r),
                            "outcome": "TRUE" if matched else "FALSE",
                            "detail": "Kept by WHERE filter" if matched else "Excluded by WHERE filter",
                        }
                    )
                where_filtered_rows = kept_rows
            except sqlite3.Error:
                where_filtered_rows = None
            finally:
                cur.close()

            if where_filtered_rows is not None:
                add_step(
                    title="Evaluate WHERE Filter Per Row",
                    explanation=(
                        f"SQLite tests `{where_expr}` against every row: "
                        f"{len(kept_rows)} matched and {len(eval_list) - len(kept_rows)} excluded."
                    ),
                    logical_stage="WHERE",
                    operation=op_type,
                    highlights={
                        tbl_name: {
                            "tableId": tbl_name,
                            "rowStatuses": row_statuses,
                            "highlightedColumns": _find_matching_cols(where_expr, snap["columns"]),
                        }
                    },
                    evaluated=eval_list[:14],
                    output_table={
                        "id": "where_filtered",
                        "name": f"{tbl_name} (After WHERE)",
                        "columns": snap["columns"],
                        "rows": kept_rows[:MAX_ANIMATED_OUTPUT_ROWS],
                    },
                )

    # Step 4 (optional): GROUP BY buckets
    if has_group and table_ids:
        primary_tbl = table_ids[0]
        snap = initial_tables.get(primary_tbl)
        group_expr = clauses.get("GROUP BY", "")
        source_for_groups = where_filtered_rows if where_filtered_rows is not None else (snap["rows"] if snap else [])
        buckets: list[dict[str, Any]] = []
        if snap and group_expr and any(c.lower() == group_expr.split(",")[0].strip().lower() for c in snap["columns"]):
            col_key = next(
                c for c in snap["columns"] if c.lower() == group_expr.split(",")[0].strip().lower()
            )
            col_idx = snap["columns"].index(col_key)
            grouped: dict[str, list[str]] = {}
            for r_i, row in enumerate(source_for_groups):
                key_val = "NULL" if row[col_idx] is None else str(row[col_idx])
                grouped.setdefault(key_val, []).append(_row_label(row, snap["columns"], r_i))
            for k, members in list(grouped.items())[:8]:
                buckets.append(
                    {
                        "groupKey": f"{col_key} = {k}",
                        "memberRowLabels": members[:6],
                        "aggregateLabel": "Rows in group",
                        "aggregateValue": len(members),
                        "status": "kept",
                    }
                )

        add_step(
            title="Group Rows & Compute Aggregates",
            explanation=(
                f"Rows are collected into groups ({group_expr or 'entire filtered table'}) "
                "and aggregate functions summarize each group."
            ),
            logical_stage="GROUP BY",
            operation="GROUP_BY",
            group_buckets=buckets or None,
        )

    # Step 5 (optional): SELECT column projection
    if len(table_ids) == 1:
        tid = table_ids[0]
        snap = initial_tables[tid]
        proj_cols = _find_matching_cols(clauses.get("SELECT", "*"), snap["columns"])
        muted_cols = [c for c in snap["columns"] if c not in proj_cols]
        add_step(
            title="Project Selected Columns",
            explanation=(
                f"SELECT extracts the requested columns ({', '.join(final_columns)}) from each surviving row."
            ),
            logical_stage="SELECT",
            operation=op_type,
            highlights={
                tid: {
                    "tableId": tid,
                    "rowStatuses": {i: "matched" for i in range(len(snap["rows"]))},
                    "highlightedColumns": proj_cols,
                    "mutedColumns": muted_cols,
                }
            },
        )

    # Step 6 (optional): ORDER BY reordering
    if has_order:
        add_step(
            title="Sort Result Rows (ORDER BY)",
            explanation=f"Result rows are sorted according to ORDER BY {clauses['ORDER BY']}.",
            logical_stage="ORDER BY",
            operation="ORDER_BY",
            output_table={
                "id": "ordered_result",
                "name": "Sorted Rows",
                "columns": final_columns,
                "rows": final_rows[:MAX_ANIMATED_OUTPUT_ROWS],
            },
        )

    # Final Step: Actual SQLite Output Table
    add_step(
        title="Final Query Result",
        explanation=(
            f"Query completed in SQLite, returning {len(final_rows)} row"
            f"{'' if len(final_rows) == 1 else 's'}."
        ),
        logical_stage="RESULT",
        operation=op_type,
        output_table={
            "id": "final_result",
            "name": "Query Output",
            "columns": final_columns,
            "rows": final_rows[:MAX_ANIMATED_OUTPUT_ROWS],
        },
        is_final=True,
    )

    return {
        "traceId": f"live-{uuid.uuid4().hex[:8]}",
        "topicId": "live-playground",
        "title": "Live SQL Execution Animation",
        "sqlQuery": sql.strip(),
        "operationType": op_type,
        "logicalPipeline": pipeline,
        "dialectNote": "Generated directly from your live SQLite session tables and actual execution results.",
        "initialTables": initial_tables,
        "steps": steps,
        "finalResult": steps[-1]["outputTable"]
        or {"id": "final_result", "name": "Query Output", "columns": final_columns, "rows": final_rows},
    }


def _extract_target_table_for_dml(sql: str, statement_type: str, existing: dict[str, str]) -> str | None:
    stmt_head = statement_type.split()[0].upper() if statement_type else ""
    patterns = {
        "INSERT": r"INSERT\s+(?:OR\s+\w+\s+)?INTO\s+[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
        "REPLACE": r"REPLACE\s+INTO\s+[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
        "UPDATE": r"UPDATE\s+(?:OR\s+\w+\s+)?[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
        "DELETE": r"DELETE\s+FROM\s+[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
        "CREATE": r"CREATE\s+(?:TEMP\s+|TEMPORARY\s+)?(?:TABLE|VIEW)\s+(?:IF\s+NOT\s+EXISTS\s+)?[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
        "ALTER": r"ALTER\s+TABLE\s+[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
        "DROP": r"DROP\s+(?:TABLE|VIEW)\s+(?:IF\s+EXISTS\s+)?[\"']?([A-Za-z_][A-Za-z0-9_]*)[\"']?",
    }
    pat = patterns.get(stmt_head)
    if not pat:
        return None
    m = re.search(pat, sql.strip(), re.IGNORECASE)
    if not m:
        return None
    raw = m.group(1)
    return existing.get(raw.lower(), raw)


def capture_dml_ddl_context(conn: sqlite3.Connection, parsed: ParsedStatement) -> dict[str, Any]:
    """Capture pre-execution snapshot for DML/DDL animation comparison."""
    existing = _resolve_existing_tables(conn)
    target = _extract_target_table_for_dml(parsed.sql, parsed.statement_type, existing)
    before_snap = _snapshot_table(conn, target) if target else None
    return {"target": target, "before_snap": before_snap}


def build_dml_ddl_trace(
    conn: sqlite3.Connection,
    parsed: ParsedStatement,
    pre_context: dict[str, Any],
    rows_affected: int,
) -> dict[str, Any] | None:
    """Build before->after visual animation trace after DDL or DML runs."""
    target = pre_context.get("target")
    before_snap = pre_context.get("before_snap")
    if not target:
        return None

    after_snap = _snapshot_table(conn, target)
    stmt = parsed.statement_type
    stmt_head = stmt.split()[0].upper() if stmt else ""
    op_map = {
        "CREATE": "CREATE_TABLE",
        "ALTER": "CREATE_TABLE",
        "DROP": "DELETE",
        "INSERT": "INSERT",
        "REPLACE": "INSERT",
        "UPDATE": "UPDATE",
        "DELETE": "DELETE",
    }
    op_type = op_map.get(stmt_head, "SELECT")

    initial_tables: dict[str, dict[str, Any]] = {}
    if before_snap:
        initial_tables[target] = before_snap
    elif after_snap:
        initial_tables[target] = {
            "id": target,
            "name": target,
            "columns": after_snap["columns"],
            "primaryKey": after_snap.get("primaryKey"),
            "rows": [],
            "schemaColumns": after_snap.get("schemaColumns"),
        }

    steps: list[dict[str, Any]] = []
    input_ids = list(initial_tables.keys())

    # Step 0: Initial state
    steps.append(
        {
            "stepIndex": 0,
            "title": f"Inspect Before State ({target})",
            "explanation": (
                f"SQLite prepares `{stmt}` on `{target}` "
                + (
                    f"({len(before_snap['rows'])} existing rows)."
                    if before_snap
                    else "(new table creation)."
                )
            ),
            "logicalStage": "SCHEMA" if stmt_head in {"CREATE", "ALTER", "DROP"} else "DML_TARGET",
            "operation": op_type,
            "inputTableIds": input_ids,
            "tableHighlights": (
                {
                    target: {
                        "tableId": target,
                        "rowStatuses": {i: "neutral" for i in range(len(before_snap["rows"]))},
                        "highlightedColumns": [],
                    }
                }
                if before_snap
                else {}
            ),
            "evaluatedConditions": [],
            "outputTable": None,
            "isFinal": False,
        }
    )

    # Diff highlights between before and after
    after_row_statuses: dict[int, str] = {}
    cell_notes: dict[str, str] = {}
    if before_snap and after_snap:
        before_tuples = [tuple(r) for r in before_snap["rows"]]
        after_tuples = [tuple(r) for r in after_snap["rows"]]
        if stmt in {"INSERT", "REPLACE"}:
            before_set = set(before_tuples)
            for idx_a, r_a in enumerate(after_tuples):
                after_row_statuses[idx_a] = "inserted" if r_a not in before_set else "neutral"
        elif stmt == "UPDATE":
            for idx_a, r_a in enumerate(after_tuples):
                if idx_a < len(before_tuples) and r_a != before_tuples[idx_a]:
                    after_row_statuses[idx_a] = "updated"
                    for c_i, val in enumerate(r_a):
                        if c_i < len(before_tuples[idx_a]) and val != before_tuples[idx_a][c_i]:
                            cell_notes[f"{idx_a}:{c_i}"] = f"{before_tuples[idx_a][c_i]} -> {val}"
                elif r_a not in set(before_tuples):
                    after_row_statuses[idx_a] = "updated"
                else:
                    after_row_statuses[idx_a] = "neutral"
        else:
            for idx_a in range(len(after_tuples)):
                after_row_statuses[idx_a] = "neutral"

    final_output = after_snap or {
        "id": target,
        "name": f"{target} (Dropped)" if stmt == "DROP" else target,
        "columns": before_snap["columns"] if before_snap else ["status"],
        "rows": [] if stmt == "DROP" else [["Table updated"]],
    }

    steps.append(
        {
            "stepIndex": 1,
            "title": f"Updated State After {stmt}",
            "explanation": (
                f"{stmt} completed in SQLite ({rows_affected} row(s) affected). "
                + (
                    f"Table `{target}` now has {len(after_snap['rows'])} row(s)."
                    if after_snap
                    else f"Table `{target}` was removed from the schema."
                )
            ),
            "logicalStage": "RESULT",
            "operation": op_type,
            "inputTableIds": input_ids,
            "tableHighlights": (
                {
                    target: {
                        "tableId": target,
                        "rowStatuses": after_row_statuses,
                        "highlightedColumns": after_snap["columns"] if after_snap else [],
                        "cellNotes": cell_notes or None,
                    }
                }
                if after_snap
                else {}
            ),
            "overrideTables": ({target: after_snap} if after_snap else None),
            "evaluatedConditions": [
                {
                    "expression": parsed.sql.strip(),
                    "rowLabel": target,
                    "outcome": "APPLIED",
                    "detail": f"{rows_affected} row(s) affected",
                }
            ],
            "outputTable": final_output,
            "isFinal": True,
        }
    )

    return {
        "traceId": f"live-{uuid.uuid4().hex[:8]}",
        "topicId": "live-playground",
        "title": f"Live {stmt} Animation: {target}",
        "sqlQuery": parsed.sql.strip(),
        "operationType": op_type,
        "logicalPipeline": [steps[0]["logicalStage"], "RESULT"],
        "dialectNote": "Before/After table state captured directly from your live SQLite session.",
        "initialTables": initial_tables,
        "steps": steps,
        "finalResult": final_output,
    }


def build_trace_for_executed_query(
    *,
    conn: sqlite3.Connection,
    parsed: ParsedStatement,
    columns: list[str],
    rows: list[list[Any]],
    rows_affected: int,
    pre_dml_context: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    """Create a deterministic real-data trace for any executed SELECT, DML, or DDL statement."""
    if parsed.returns_rows:
        return _trace_select_query(conn, parsed.sql, columns, rows)
    if pre_dml_context is not None:
        return build_dml_ddl_context_safe(conn, parsed, pre_dml_context, rows_affected)
    return None


def build_dml_ddl_context_safe(
    conn: sqlite3.Connection,
    parsed: ParsedStatement,
    pre_dml_context: dict[str, Any],
    rows_affected: int,
) -> dict[str, Any] | None:
    try:
        return build_dml_ddl_trace(conn, parsed, pre_dml_context, rows_affected)
    except sqlite3.Error:
        return None

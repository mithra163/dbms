"""Bounded, trust-separated context builders for Lesson, Playground, Visualizer, and General modes."""

from __future__ import annotations

import json
from dataclasses import dataclass

from app.core.config import get_settings
from app.schemas.ai import AIContextPayload, LessonContextPayload, PlaygroundContextPayload, VisualizerStepContextPayload
from app.sql_engine.session_manager import playground_manager

UNIVERSITY_SCHEMA_SUMMARY = (
    "Standard University Database Schema (SQLite):\n"
    "- STUDENTS(student_id PK INT, student_name TEXT, department_id INT FK->DEPARTMENTS, age INT, marks INT, city TEXT)\n"
    "- DEPARTMENTS(department_id PK INT, department_name TEXT)\n"
    "- COURSES(course_id PK INT, course_name TEXT, credits INT)\n"
    "- ENROLLMENTS(enrollment_id PK INT, student_id INT FK->STUDENTS, course_id INT FK->COURSES, grade TEXT)\n"
    "- FACULTY(faculty_id PK INT, faculty_name TEXT, department_id INT FK->DEPARTMENTS)"
)


@dataclass(frozen=True)
class BuiltContext:
    """Serialized bounded context sent to the LLM plus a short human-readable badge summary."""

    prompt_block: str
    summary_label: str
    verified_session_used: bool = False


def _truncate_text(text: str, max_chars: int) -> str:
    if len(text) <= max_chars:
        return text
    suffix = "\n... [context truncated to stay within size limit]"
    keep = max(0, max_chars - len(suffix))
    return text[:keep].rstrip() + suffix


def _format_table_json(data: object, max_chars: int = 1800) -> str:
    serialized = json.dumps(data, ensure_ascii=False, default=str)
    if len(serialized) <= max_chars:
        return serialized
    return serialized[: max_chars - 20] + "... [truncated]"


def build_lesson_context(lesson: LessonContextPayload | None) -> BuiltContext:
    """Build focused context for a student studying a specific curriculum topic."""
    if not lesson:
        return BuiltContext(
            prompt_block=(
                "[CONTEXT SOURCE: GENERAL / NO ACTIVE LESSON]\n"
                f"{UNIVERSITY_SCHEMA_SUMMARY}"
            ),
            summary_label="General DBMS Context",
        )

    lines = ["[CONTEXT SOURCE: CURRICULUM LESSON (VERIFIED LESSON METADATA)]"]
    if lesson.chapter_title:
        lines.append(f"Chapter: {lesson.chapter_title} ({lesson.chapter_id or ''})")
    if lesson.topic_title:
        lines.append(f"Topic: {lesson.topic_title} ({lesson.topic_id or ''})")
    if lesson.level:
        lines.append(f"Level: {lesson.level}")
    if lesson.lesson_summary:
        lines.append(f"Concept Summary: {lesson.lesson_summary}")
    if lesson.syntax:
        lines.append(f"Reference Syntax:\n{lesson.syntax}")
    if lesson.sample_tables:
        lines.append(f"Referenced Lesson Tables: {', '.join(lesson.sample_tables)}")
    if lesson.current_example_sql:
        lines.append(f"Active Lesson Example SQL:\n{lesson.current_example_sql}")
    lines.append(UNIVERSITY_SCHEMA_SUMMARY)

    label = lesson.topic_title or lesson.chapter_title or "Lesson Context"
    return BuiltContext(
        prompt_block="\n".join(lines),
        summary_label=f"Lesson: {label}",
    )


def build_playground_context(
    playground: PlaygroundContextPayload | None,
    session_id: str | None,
) -> BuiltContext:
    """Build Playground context using backend session state as source of truth where available."""
    effective_session_id = session_id or (playground.session_id if playground else None)
    lines = ["[CONTEXT SOURCE: SQL PLAYGROUND]"]
    verified_session_used = False

    if effective_session_id:
        try:
            tables_resp = playground_manager.list_tables(effective_session_id)
            history_items, _ = playground_manager.get_history(effective_session_id)
            verified_session_used = True

            lines.append("[VERIFIED BACKEND SQLITE SESSION STATE]")
            lines.append(f"Active Transaction Open: {tables_resp.in_transaction}")
            lines.append("Live Session Tables & Columns:")
            for tbl in tables_resp.tables[:15]:
                col_desc = ", ".join(
                    f"{c.name} {c.data_type}{' PK' if c.primary_key else ''}"
                    + (f" FK->{c.foreign_key_target}" if c.foreign_key_target else "")
                    for c in tbl.columns[:25]
                )
                lines.append(f"  - {tbl.name} ({tbl.object_type}, {tbl.row_count} rows): {col_desc}")

            if history_items:
                latest = history_items[0]
                lines.append("Most Recently Executed Query Verified by SQLite:")
                lines.append(f"  SQL: {latest.query}")
                lines.append(
                    f"  Status: {'SUCCESS' if latest.success else 'FAILED'} "
                    f"({latest.statement_type}, rows_returned={latest.rows_returned}, "
                    f"rows_affected={latest.rows_affected}, {latest.execution_time_ms} ms)"
                )
                if latest.error_summary:
                    lines.append(f"  Verified Error Summary: {latest.error_summary}")
            else:
                lines.append("No SQL statements have been executed in this session yet.")
        except Exception:
            verified_session_used = False

    if not verified_session_used:
        lines.append("[SCHEMA REFERENCE]")
        if playground and playground.schema_tables:
            for tbl in playground.schema_tables[:15]:
                col_desc = ", ".join(
                    f"{c.name} {c.data_type}{' PK' if c.primary_key else ''}"
                    for c in tbl.columns[:25]
                )
                rc = f"{tbl.row_count} rows" if tbl.row_count is not None else "unknown rows"
                lines.append(f"  - {tbl.name} ({rc}): {col_desc}")
        else:
            lines.append(UNIVERSITY_SCHEMA_SUMMARY)

    if playground:
        lines.append("[STUDENT-SUPPLIED PLAYGROUND WORKSPACE]")
        if playground.current_sql:
            lines.append(f"Current Editor SQL (student draft):\n{playground.current_sql}")
        if playground.last_execution:
            exec_info = playground.last_execution
            preview_rows = exec_info.rows[:8]
            lines.append(
                "[LATEST EXECUTION SNAPSHOT SHOWN IN UI]: "
                f"success={exec_info.success}, type={exec_info.statement_type}, "
                f"columns={exec_info.columns}, rows_returned={exec_info.rows_returned}, "
                f"rows_affected={exec_info.rows_affected}, preview_rows={_format_table_json(preview_rows, 1000)}"
            )
        if playground.last_error:
            err = playground.last_error
            lines.append(f"[LAST SQLITE ERROR SHOWN IN UI]: {err.sqlite_error}")
            if err.friendly_explanation:
                lines.append(f"  Platform Hint: {err.friendly_explanation}")

    return BuiltContext(
        prompt_block="\n".join(lines),
        summary_label="SQL Playground" + (" (Verified Session)" if verified_session_used else ""),
        verified_session_used=verified_session_used,
    )


def build_visualizer_context(
    visualizer: VisualizerStepContextPayload | None,
    lesson: LessonContextPayload | None,
) -> BuiltContext:
    """Build synchronized step-level context for the Phase 4 deterministic visualizer."""
    if not visualizer:
        return build_lesson_context(lesson)

    lines = [
        "[CONTEXT SOURCE: PHASE 4 SQL VISUALIZER (DETERMINISTIC ENGINE STATE)]",
        f"Trace: {visualizer.trace_title or visualizer.trace_id or 'SQL Visualization'}",
    ]
    if visualizer.sql_query:
        lines.append(f"Visualized SQL Query:\n{visualizer.sql_query}")
    lines.append(
        f"Current Step: {visualizer.step_index + 1} of {visualizer.total_steps}"
    )
    if visualizer.logical_stage:
        lines.append(f"Logical SQL Stage: {visualizer.logical_stage}")
    if visualizer.step_title:
        lines.append(f"Step Title: {visualizer.step_title}")
    if visualizer.step_explanation:
        lines.append(f"Step Explanation: {visualizer.step_explanation}")
    if visualizer.evaluated_conditions:
        lines.append(
            "Evaluated Conditions at This Step:\n  - "
            + "\n  - ".join(visualizer.evaluated_conditions[:12])
        )
    if visualizer.input_tables:
        lines.append(
            f"Input Tables State: {_format_table_json(visualizer.input_tables, 2000)}"
        )
    if visualizer.highlighted_rows:
        lines.append(
            f"Row Highlights & Statuses: {_format_table_json(visualizer.highlighted_rows, 1800)}"
        )
    if visualizer.output_table:
        lines.append(
            f"Output Table at This Step: {_format_table_json(visualizer.output_table, 1600)}"
        )
    if lesson and lesson.topic_title:
        lines.append(f"Parent Topic: {lesson.topic_title}")

    step_label = f"Step {visualizer.step_index + 1}/{visualizer.total_steps}"
    trace_label = visualizer.trace_title or "Visualizer"
    return BuiltContext(
        prompt_block="\n".join(lines),
        summary_label=f"Visualizer: {trace_label} ({step_label})",
    )


def build_general_context(context: AIContextPayload | None) -> BuiltContext:
    """Build fallback context for standalone AI DBMS Teacher questions."""
    if context and context.lesson:
        return build_lesson_context(context.lesson)
    return BuiltContext(
        prompt_block=(
            "[CONTEXT SOURCE: GENERAL DBMS STUDIO]\n"
            "No specific lesson or editor query is pinned. Use the standard University "
            "Database examples when illustrating SQL concepts.\n"
            f"{UNIVERSITY_SCHEMA_SUMMARY}"
        ),
        summary_label="General DBMS Studio",
    )


def build_ai_context(
    context: AIContextPayload,
    session_id: str | None = None,
) -> BuiltContext:
    """Dispatch to the proper context builder and enforce configured size limits."""
    settings = get_settings()

    if context.source == "visualizer" and context.visualizer is not None:
        built = build_visualizer_context(context.visualizer, context.lesson)
    elif context.source == "playground" or context.playground is not None:
        built = build_playground_context(context.playground, session_id)
    elif context.source == "lesson" or context.lesson is not None:
        built = build_lesson_context(context.lesson)
    else:
        built = build_general_context(context)

    bounded = _truncate_text(built.prompt_block, settings.AI_MAX_CONTEXT_CHARS)
    return BuiltContext(
        prompt_block=bounded,
        summary_label=built.summary_label,
        verified_session_used=built.verified_session_used,
    )

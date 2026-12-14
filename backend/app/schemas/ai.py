"""Pydantic request and response schemas for the Context-Aware AI DBMS Teacher."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

TeachingMode = Literal[
    "concept",
    "syntax",
    "query_explanation",
    "sql_error",
    "visualizer",
    "practice",
]

DifficultyLevel = Literal["Beginner", "Intermediate", "Advanced"]

PracticeFormat = Literal[
    "query_writing",
    "predict_output",
    "find_error",
    "conceptual",
]

ContextSource = Literal["general", "lesson", "playground", "visualizer"]


class ConversationMessage(BaseModel):
    """Single message turn in an AI tutoring conversation."""

    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=8000)

    @field_validator("content")
    @classmethod
    def strip_content(cls, value: str) -> str:
        """Trim whitespace and reject blank messages."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message content cannot be blank.")
        return cleaned


class LessonContextPayload(BaseModel):
    """Lesson metadata attached automatically from the curriculum view."""

    chapter_id: str | None = Field(default=None, max_length=120)
    chapter_title: str | None = Field(default=None, max_length=200)
    topic_id: str | None = Field(default=None, max_length=120)
    topic_title: str | None = Field(default=None, max_length=200)
    level: DifficultyLevel | None = None
    lesson_summary: str | None = Field(default=None, max_length=2500)
    syntax: str | None = Field(default=None, max_length=2000)
    sample_tables: list[str] = Field(default_factory=list, max_length=12)
    current_example_sql: str | None = Field(default=None, max_length=2000)


class TableColumnBrief(BaseModel):
    """Minimal schema column description passed in Playground context."""

    name: str = Field(..., max_length=120)
    data_type: str = Field(..., max_length=60)
    is_primary_key: bool = False


class TableSchemaBrief(BaseModel):
    """Minimal table summary passed in Playground context."""

    name: str = Field(..., max_length=120)
    row_count: int | None = None
    columns: list[TableColumnBrief] = Field(default_factory=list, max_length=40)


class ExecutionOutputBrief(BaseModel):
    """Client-reported execution snapshot (always verified/tagged by backend when possible)."""

    success: bool
    statement_type: str = Field(default="UNKNOWN", max_length=40)
    columns: list[str] = Field(default_factory=list, max_length=40)
    rows: list[list[Any]] = Field(default_factory=list, max_length=30)
    rows_returned: int = 0
    rows_affected: int = 0


class SqlErrorBrief(BaseModel):
    """Structured SQLite error detail from a failed Playground query."""

    sqlite_error: str = Field(..., max_length=1000)
    error_type: str | None = Field(default=None, max_length=100)
    friendly_explanation: str | None = Field(default=None, max_length=1000)
    hint: str | None = Field(default=None, max_length=1000)


class PlaygroundContextPayload(BaseModel):
    """Current SQL Playground state (schema, editor SQL, execution result/error)."""

    session_id: str | None = Field(default=None, max_length=128)
    current_sql: str | None = Field(default=None, max_length=4000)
    in_transaction: bool = False
    schema_tables: list[TableSchemaBrief] = Field(default_factory=list, max_length=20)
    last_execution: ExecutionOutputBrief | None = None
    last_error: SqlErrorBrief | None = None


class VisualizerStepContextPayload(BaseModel):
    """Live Phase 4 visualizer trace and currently selected step."""

    trace_id: str | None = Field(default=None, max_length=120)
    trace_title: str | None = Field(default=None, max_length=200)
    sql_query: str | None = Field(default=None, max_length=2000)
    operation_type: str | None = Field(default=None, max_length=80)
    step_index: int = Field(default=0, ge=0)
    total_steps: int = Field(default=1, ge=1)
    step_title: str | None = Field(default=None, max_length=200)
    step_explanation: str | None = Field(default=None, max_length=2000)
    logical_stage: str | None = Field(default=None, max_length=80)
    input_tables: list[dict[str, Any]] = Field(default_factory=list, max_length=6)
    highlighted_rows: dict[str, list[dict[str, Any]]] = Field(default_factory=dict)
    evaluated_conditions: list[str] = Field(default_factory=list, max_length=25)
    output_table: dict[str, Any] | None = None


class AIContextPayload(BaseModel):
    """Structured active context scoped to Lesson, Playground, Visualizer, or General."""

    source: ContextSource = "general"
    lesson: LessonContextPayload | None = None
    playground: PlaygroundContextPayload | None = None
    visualizer: VisualizerStepContextPayload | None = None


class AIChatRequest(BaseModel):
    """Primary chat request to the Context-Aware AI DBMS Teacher."""

    conversation_id: str = Field(..., min_length=1, max_length=128)
    message: str = Field(..., min_length=1, max_length=4000)
    teaching_mode: TeachingMode = "concept"
    context: AIContextPayload = Field(default_factory=AIContextPayload)
    conversation_history: list[ConversationMessage] = Field(
        default_factory=list,
        max_length=24,
    )
    session_id: str | None = Field(default=None, max_length=128)

    @field_validator("conversation_id", "message")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        """Ensure IDs and messages contain non-whitespace characters."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class ExplainQueryRequest(BaseModel):
    """Specialized request for explaining a SQL query line by line."""

    conversation_id: str = Field(..., min_length=1, max_length=128)
    query: str = Field(..., min_length=1, max_length=4000)
    question: str | None = Field(default=None, max_length=1000)
    context: AIContextPayload = Field(default_factory=AIContextPayload)
    conversation_history: list[ConversationMessage] = Field(
        default_factory=list,
        max_length=24,
    )
    session_id: str | None = Field(default=None, max_length=128)

    @field_validator("conversation_id", "query")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        """Ensure conversation ID and SQL query are non-blank."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class ExplainErrorRequest(BaseModel):
    """Specialized request for diagnosing a SQLite error in the Playground."""

    conversation_id: str = Field(..., min_length=1, max_length=128)
    query: str = Field(..., min_length=1, max_length=4000)
    sqlite_error: str = Field(..., min_length=1, max_length=1000)
    question: str | None = Field(default=None, max_length=1000)
    context: AIContextPayload = Field(default_factory=AIContextPayload)
    conversation_history: list[ConversationMessage] = Field(
        default_factory=list,
        max_length=24,
    )
    session_id: str | None = Field(default=None, max_length=128)

    @field_validator("conversation_id", "query", "sqlite_error")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        """Ensure required fields are non-blank."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class GeneratePracticeRequest(BaseModel):
    """Specialized request for progressive DBMS/SQL practice questions and hints."""

    conversation_id: str = Field(..., min_length=1, max_length=128)
    difficulty: DifficultyLevel = "Beginner"
    question_type: PracticeFormat = "query_writing"
    student_attempt: str | None = Field(default=None, max_length=4000)
    request_kind: Literal["question", "hint", "solution"] = "question"
    context: AIContextPayload = Field(default_factory=AIContextPayload)
    conversation_history: list[ConversationMessage] = Field(
        default_factory=list,
        max_length=24,
    )
    session_id: str | None = Field(default=None, max_length=128)

    @field_validator("conversation_id")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        """Ensure conversation_id is non-blank."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("conversation_id cannot be blank.")
        return cleaned


class AIChatErrorDetail(BaseModel):
    """Structured error payload when AI generation is unavailable or fails."""

    code: str
    message: str
    hint: str | None = None


class AIChatResponse(BaseModel):
    """Structured response from all AI teacher endpoints."""

    success: bool
    conversation_id: str
    answer: str = ""
    teaching_mode: TeachingMode
    suggested_followups: list[str] = Field(default_factory=list)
    context_summary: str | None = None
    error: AIChatErrorDetail | None = None
    model: str | None = None
    configured: bool = False


class ConversationResetResponse(BaseModel):
    """Result of clearing a conversation's stored history."""

    success: bool
    conversation_id: str
    cleared: bool

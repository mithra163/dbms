"""FastAPI router for Context-Aware AI DBMS Teacher endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Query

from app.ai.service import ai_teacher_service
from app.schemas.ai import (
    AIChatRequest,
    AIChatResponse,
    ConversationResetResponse,
    ExplainErrorRequest,
    ExplainQueryRequest,
    GeneratePracticeRequest,
)

router = APIRouter(prefix="/ai", tags=["ai-teacher"])


@router.post(
    "/chat",
    response_model=AIChatResponse,
    summary="Send a message to the context-aware AI DBMS Teacher",
)
def ai_chat(payload: AIChatRequest) -> AIChatResponse:
    """Answer DBMS/SQL questions grounded in lesson, playground, or visualizer context."""
    return ai_teacher_service.chat(payload)


@router.post(
    "/explain-query",
    response_model=AIChatResponse,
    summary="Explain a SQL query clause-by-clause",
)
def explain_query(payload: ExplainQueryRequest) -> AIChatResponse:
    """Explain the logical structure and execution behavior of a SQL query."""
    return ai_teacher_service.explain_query(payload)


@router.post(
    "/explain-error",
    response_model=AIChatResponse,
    summary="Explain an actual SQLite error",
)
def explain_error(payload: ExplainErrorRequest) -> AIChatResponse:
    """Diagnose an actual SQLite error without fabricating outcomes."""
    return ai_teacher_service.explain_error(payload)


@router.post(
    "/generate-practice",
    response_model=AIChatResponse,
    summary="Generate a practice exercise, progressive hint, or worked solution",
)
def generate_practice(payload: GeneratePracticeRequest) -> AIChatResponse:
    """Generate topic-grounded practice exercises or hints."""
    return ai_teacher_service.generate_practice(payload)


@router.delete(
    "/conversations/{conversation_id}",
    response_model=ConversationResetResponse,
    summary="Clear an AI conversation history",
)
def reset_conversation(
    conversation_id: str,
    session_id: str | None = Query(default=None),
) -> ConversationResetResponse:
    """Clear stored conversation messages scoped to the caller's session."""
    return ai_teacher_service.clear_conversation(
        conversation_id=conversation_id,
        session_id=session_id,
    )

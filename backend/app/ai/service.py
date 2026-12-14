"""Orchestration service for all AI DBMS Teacher chat and specialized endpoints."""

from __future__ import annotations

from app.ai.context_builder import build_ai_context
from app.ai.conversation_store import (
    ConversationIsolationError,
    ConversationStore,
    RateLimitExceededError,
    conversation_store,
)
from app.ai.gemini_client import GeminiClientError, GeminiTeacherClient
from app.ai.prompts import build_practice_user_prompt, build_system_instruction
from app.core.config import get_settings
from app.schemas.ai import (
    AIChatErrorDetail,
    AIChatRequest,
    AIChatResponse,
    AIContextPayload,
    ConversationMessage,
    ConversationResetResponse,
    ExplainErrorRequest,
    ExplainQueryRequest,
    GeneratePracticeRequest,
    SqlErrorBrief,
    TeachingMode,
)


def _suggested_followups(mode: TeachingMode, topic_title: str | None = None) -> list[str]:
    """Generate concise context-relevant follow-up chips for the UI."""
    topic_suffix = f" ({topic_title})" if topic_title else ""
    mapping: dict[TeachingMode, list[str]] = {
        "concept": [
            f"Give me a real-world analogy{topic_suffix}",
            "Show a minimal SQL example on University DB",
            "Give me a beginner practice question",
        ],
        "syntax": [
            "Trace the logical execution order of this syntax",
            "What mistakes do beginners make here?",
            "Show a variation of this query",
        ],
        "query_explanation": [
            "Explain the logical processing order step by step",
            "What happens if we change the condition or join?",
            "How could I write this query differently?",
        ],
        "sql_error": [
            "Explain why SQLite rejected this query",
            "Verify the corrected query structure",
            "How do I avoid this error next time?",
        ],
        "visualizer": [
            "Why were certain rows matched or rejected here?",
            "What happens in the next execution step?",
            "Why are there NULL values or duplicates?",
        ],
        "practice": [
            "Give me a hint without the full answer",
            "Explain the complete worked solution",
            "Give me a slightly harder follow-up exercise",
        ],
    }
    return mapping[mode]


class AITeacherService:
    """Coordinates prompts, trusted context construction, history, and Gemini calls."""

    def __init__(
        self,
        *,
        client: GeminiTeacherClient | None = None,
        store: ConversationStore | None = None,
    ) -> None:
        self._client = client or GeminiTeacherClient()
        self._store = store or conversation_store

    def _effective_session_id(
        self,
        explicit_session_id: str | None,
        context: AIContextPayload,
    ) -> str | None:
        return explicit_session_id or (context.playground.session_id if context.playground else None)

    def _run_teacher_turn(
        self,
        *,
        conversation_id: str,
        user_message: str,
        teaching_mode: TeachingMode,
        context: AIContextPayload,
        client_history: list[ConversationMessage],
        session_id: str | None,
    ) -> AIChatResponse:
        settings = get_settings()
        if len(user_message) > settings.AI_MAX_MESSAGE_CHARS:
            return AIChatResponse(
                success=False,
                conversation_id=conversation_id,
                teaching_mode=teaching_mode,
                configured=settings.is_ai_configured,
                model=settings.GEMINI_MODEL,
                error=AIChatErrorDetail(
                    code="MESSAGE_TOO_LONG",
                    message=f"Message exceeds the {settings.AI_MAX_MESSAGE_CHARS}-character limit.",
                ),
            )

        effective_session = self._effective_session_id(session_id, context)
        built_context = build_ai_context(context, session_id=effective_session)
        topic_title = context.lesson.topic_title if context.lesson else None

        try:
            rate_key = effective_session or conversation_id
            self._store.check_rate_limit(rate_key)
            history = self._store.resolve_history(
                conversation_id=conversation_id,
                session_scope=effective_session,
                client_history=client_history,
            )
            system_instruction = build_system_instruction(teaching_mode)
            answer = self._client.generate_answer(
                system_instruction=system_instruction,
                context_block=built_context.prompt_block,
                user_message=user_message,
                history=history,
            )
        except ConversationIsolationError as exc:
            return AIChatResponse(
                success=False,
                conversation_id=conversation_id,
                teaching_mode=teaching_mode,
                context_summary=built_context.summary_label,
                configured=settings.is_ai_configured,
                model=settings.GEMINI_MODEL,
                error=AIChatErrorDetail(
                    code="SESSION_ISOLATION_ERROR",
                    message=str(exc),
                    hint="Start a fresh conversation inside your current session.",
                ),
            )
        except RateLimitExceededError as exc:
            return AIChatResponse(
                success=False,
                conversation_id=conversation_id,
                teaching_mode=teaching_mode,
                context_summary=built_context.summary_label,
                configured=settings.is_ai_configured,
                model=settings.GEMINI_MODEL,
                error=AIChatErrorDetail(
                    code="RATE_LIMIT_EXCEEDED",
                    message=str(exc),
                    hint="Wait a moment before sending another AI Teacher message.",
                ),
            )
        except GeminiClientError as exc:
            return AIChatResponse(
                success=False,
                conversation_id=conversation_id,
                teaching_mode=teaching_mode,
                context_summary=built_context.summary_label,
                configured=settings.is_ai_configured,
                model=settings.GEMINI_MODEL,
                error=AIChatErrorDetail(
                    code=exc.code,
                    message=exc.message,
                    hint=exc.hint,
                ),
            )

        self._store.append_turn(
            conversation_id=conversation_id,
            session_scope=effective_session,
            user_message=user_message,
            assistant_answer=answer,
        )

        return AIChatResponse(
            success=True,
            conversation_id=conversation_id,
            answer=answer,
            teaching_mode=teaching_mode,
            suggested_followups=_suggested_followups(teaching_mode, topic_title),
            context_summary=built_context.summary_label,
            configured=settings.is_ai_configured,
            model=settings.GEMINI_MODEL,
        )

    def chat(self, req: AIChatRequest) -> AIChatResponse:
        """Handle a general or context-pinned AI teacher message."""
        return self._run_teacher_turn(
            conversation_id=req.conversation_id,
            user_message=req.message,
            teaching_mode=req.teaching_mode,
            context=req.context,
            client_history=req.conversation_history,
            session_id=req.session_id,
        )

    def explain_query(self, req: ExplainQueryRequest) -> AIChatResponse:
        """Explain a student's or lesson's SQL query clause by clause."""
        extra_question = (
            f"\nStudent focus: {req.question.strip()}"
            if req.question and req.question.strip()
            else ""
        )
        prompt = (
            "Please explain this SQL query clearly clause by clause:\n"
            f"```sql\n{req.query.strip()}\n```{extra_question}"
        )
        return self._run_teacher_turn(
            conversation_id=req.conversation_id,
            user_message=prompt,
            teaching_mode="query_explanation",
            context=req.context,
            client_history=req.conversation_history,
            session_id=req.session_id,
        )

    def explain_error(self, req: ExplainErrorRequest) -> AIChatResponse:
        """Explain an actual SQLite error in plain beginner-friendly language."""
        context = req.context
        if context.playground and context.playground.last_error is None:
            context = context.model_copy(
                update={
                    "playground": context.playground.model_copy(
                        update={"last_error": SqlErrorBrief(sqlite_error=req.sqlite_error)}
                    )
                }
            )

        extra_question = (
            f"\nStudent question: {req.question.strip()}"
            if req.question and req.question.strip()
            else ""
        )
        prompt = (
            "Why did this SQL query fail in SQLite, and how should I fix it?\n"
            f"```sql\n{req.query.strip()}\n```\n"
            f"Actual SQLite Error: {req.sqlite_error.strip()}{extra_question}"
        )
        return self._run_teacher_turn(
            conversation_id=req.conversation_id,
            user_message=prompt,
            teaching_mode="sql_error",
            context=context,
            client_history=req.conversation_history,
            session_id=req.session_id,
        )

    def generate_practice(self, req: GeneratePracticeRequest) -> AIChatResponse:
        """Generate a practice question, progressive hint, or worked solution."""
        topic_title = req.context.lesson.topic_title if req.context.lesson else None
        prompt = build_practice_user_prompt(
            difficulty=req.difficulty,
            question_type=req.question_type,
            request_kind=req.request_kind,
            topic_title=topic_title,
            student_attempt=req.student_attempt,
        )
        return self._run_teacher_turn(
            conversation_id=req.conversation_id,
            user_message=prompt,
            teaching_mode="practice",
            context=req.context,
            client_history=req.conversation_history,
            session_id=req.session_id,
        )

    def clear_conversation(
        self, conversation_id: str, session_id: str | None = None
    ) -> ConversationResetResponse:
        """Clear stored conversation history for the given conversation ID."""
        try:
            cleared = self._store.clear_conversation(
                conversation_id=conversation_id,
                session_scope=session_id,
            )
            return ConversationResetResponse(
                success=True,
                conversation_id=conversation_id,
                cleared=cleared,
            )
        except ConversationIsolationError:
            return ConversationResetResponse(
                success=False,
                conversation_id=conversation_id,
                cleared=False,
            )


ai_teacher_service = AITeacherService()

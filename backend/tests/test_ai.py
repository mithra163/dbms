"""Automated tests for the Context-Aware AI DBMS Teacher (with mocked Gemini SDK)."""

from __future__ import annotations

from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient

from app.ai.conversation_store import conversation_store
from app.ai.gemini_client import GeminiTeacherClient
from app.ai.service import ai_teacher_service
from app.core.config import get_settings
from app.main import app

client = TestClient(app)


class _RecordingModels:
    """Fake google-genai client.models that captures prompts and returns deterministic replies."""

    def __init__(self, reply_text: str = "Normalized tables eliminate update anomalies.") -> None:
        self.reply_text = reply_text
        self.calls: list[dict[str, object]] = []

    def generate_content(self, *, model: str, contents: object, config: object) -> SimpleNamespace:
        self.calls.append({"model": model, "contents": contents, "config": config})
        return SimpleNamespace(text=self.reply_text)


class _FakeClient:
    def __init__(self, models: object) -> None:
        self.models = models


@pytest.fixture(autouse=True)
def _reset_ai_state(monkeypatch: pytest.MonkeyPatch):
    """Reset in-memory conversation store and restore cached settings around every test."""
    conversation_store.reset_all()
    get_settings.cache_clear()
    original_client = ai_teacher_service._client
    yield
    ai_teacher_service._client = original_client
    conversation_store.reset_all()
    get_settings.cache_clear()


def _install_mock_gemini(
    monkeypatch: pytest.MonkeyPatch,
    *,
    api_key: str = "AIzaTestSecretKeyShouldNeverLeak123",
    reply_text: str = "Mocked DBMS Teacher answer.",
    models_obj: object | None = None,
) -> _RecordingModels:
    monkeypatch.setenv("GEMINI_API_KEY", api_key)
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")
    get_settings.cache_clear()

    recorder = models_obj if models_obj is not None else _RecordingModels(reply_text)
    fake_sdk_client = _FakeClient(recorder)
    ai_teacher_service._client = GeminiTeacherClient(
        client_factory=lambda _key, _timeout: fake_sdk_client
    )
    return recorder  # type: ignore[return-value]


def test_missing_api_key_returns_graceful_not_configured(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "")
    get_settings.cache_clear()

    resp = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-missing-key",
            "message": "What is a primary key?",
            "teaching_mode": "concept",
            "context": {"source": "general"},
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is False
    assert data["configured"] is False
    assert data["error"]["code"] == "AI_NOT_CONFIGURED"
    assert "GEMINI_API_KEY" in data["error"]["message"]


def test_valid_lesson_chat_attaches_lesson_context(monkeypatch: pytest.MonkeyPatch) -> None:
    recorder = _install_mock_gemini(
        monkeypatch,
        reply_text="A primary key uniquely identifies each row in STUDENTS.",
    )

    resp = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-lesson-1",
            "message": "Explain primary keys simply.",
            "teaching_mode": "concept",
            "context": {
                "source": "lesson",
                "lesson": {
                    "chapter_id": "ch-01",
                    "chapter_title": "Introduction to DBMS",
                    "topic_id": "ch-01-primary-keys",
                    "topic_title": "Primary Keys",
                    "level": "Beginner",
                    "lesson_summary": "A primary key uniquely identifies every tuple in a relation.",
                    "syntax": "PRIMARY KEY (student_id)",
                    "sample_tables": ["STUDENTS"],
                },
            },
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["configured"] is True
    assert body["teaching_mode"] == "concept"
    assert body["context_summary"] == "Lesson: Primary Keys"
    assert "primary key" in body["answer"].lower()
    assert len(body["suggested_followups"]) >= 2

    assert len(recorder.calls) == 1
    sent_contents = recorder.calls[0]["contents"]
    sent_text = sent_contents[-1].parts[0].text
    assert "Primary Keys" in sent_text
    assert "STUDENTS" in sent_text


def test_invalid_request_validation() -> None:
    resp = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "   ",
            "message": "",
            "teaching_mode": "unknown_mode",
        },
    )
    assert resp.status_code == 422


def test_timeout_handling_returns_clean_error(monkeypatch: pytest.MonkeyPatch) -> None:
    class _TimeoutModels:
        def generate_content(self, **_kwargs: object) -> object:
            raise httpx.ReadTimeout("timed out")

    _install_mock_gemini(monkeypatch, models_obj=_TimeoutModels())

    resp = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-timeout",
            "message": "Explain BCNF.",
            "teaching_mode": "concept",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is False
    assert body["error"]["code"] == "AI_TIMEOUT"


def test_provider_error_never_leaks_api_key(monkeypatch: pytest.MonkeyPatch) -> None:
    secret = "AIzaFakeSecretKey987654321"

    class _ExplodingModels:
        def generate_content(self, **_kwargs: object) -> object:
            raise RuntimeError(f"Upstream call failed with key={secret}")

    _install_mock_gemini(monkeypatch, api_key=secret, models_obj=_ExplodingModels())

    resp = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-error-leak",
            "message": "What is a foreign key?",
            "teaching_mode": "concept",
        },
    )
    assert resp.status_code == 200
    raw = resp.text
    assert secret not in raw
    body = resp.json()
    assert body["success"] is False
    assert body["error"]["code"] == "AI_PROVIDER_ERROR"


def test_conversation_continuity_and_clear(monkeypatch: pytest.MonkeyPatch) -> None:
    recorder = _install_mock_gemini(monkeypatch, reply_text="First answer about JOINs.")

    first = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-cont",
            "message": "What is INNER JOIN?",
            "teaching_mode": "concept",
        },
    )
    assert first.status_code == 200
    assert first.json()["success"] is True

    recorder.reply_text = "Second follow-up answer contrasting LEFT JOIN."
    second = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-cont",
            "message": "How does LEFT JOIN differ?",
            "teaching_mode": "concept",
        },
    )
    assert second.status_code == 200
    assert len(recorder.calls) == 2
    second_contents = recorder.calls[1]["contents"]
    assert len(second_contents) == 3  # prior user + prior model + new user
    assert second_contents[0].role == "user"
    assert second_contents[1].role == "model"
    assert "First answer about JOINs." in second_contents[1].parts[0].text

    cleared = client.delete("/api/v1/ai/conversations/conv-cont")
    assert cleared.status_code == 200
    assert cleared.json()["cleared"] is True

    recorder.reply_text = "Fresh start after reset."
    third = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-cont",
            "message": "Start over.",
            "teaching_mode": "concept",
        },
    )
    assert third.status_code == 200
    assert len(recorder.calls[2]["contents"]) == 1


def test_playground_explain_query_and_error_grounding(monkeypatch: pytest.MonkeyPatch) -> None:
    recorder = _install_mock_gemini(monkeypatch, reply_text="Column student_names does not exist.")
    session_id = "ai-pg-session-1"

    # Execute a real invalid query in the Playground session first so backend state records it
    exec_resp = client.post(
        "/api/v1/playground/execute",
        json={"session_id": session_id, "query": "SELECT student_names FROM STUDENTS;"},
    )
    assert exec_resp.status_code == 200
    exec_data = exec_resp.json()
    assert exec_data["success"] is False

    err_resp = client.post(
        "/api/v1/ai/explain-error",
        json={
            "conversation_id": "conv-err-1",
            "session_id": session_id,
            "query": "SELECT student_names FROM STUDENTS;",
            "sqlite_error": exec_data["error"]["message"],
            "context": {
                "source": "playground",
                "playground": {
                    "session_id": session_id,
                    "current_sql": "SELECT student_names FROM STUDENTS;",
                },
            },
        },
    )
    assert err_resp.status_code == 200
    err_body = err_resp.json()
    assert err_body["success"] is True
    assert err_body["teaching_mode"] == "sql_error"
    assert "Verified Session" in (err_body["context_summary"] or "")

    prompt_sent = recorder.calls[0]["contents"][-1].parts[0].text
    assert "VERIFIED BACKEND SQLITE SESSION STATE" in prompt_sent
    assert "STUDENTS" in prompt_sent
    assert "student_name" in prompt_sent

    # Also test explain-query endpoint
    q_resp = client.post(
        "/api/v1/ai/explain-query",
        json={
            "conversation_id": "conv-q-1",
            "session_id": session_id,
            "query": "SELECT department_id, COUNT(*) FROM STUDENTS GROUP BY department_id;",
            "context": {"source": "playground"},
        },
    )
    assert q_resp.status_code == 200
    q_body = q_resp.json()
    assert q_body["success"] is True
    assert q_body["teaching_mode"] == "query_explanation"


def test_visualizer_step_context_and_practice_endpoint(monkeypatch: pytest.MonkeyPatch) -> None:
    recorder = _install_mock_gemini(
        monkeypatch,
        reply_text="Row 2 was rejected because marks (68) <= 80.",
    )

    vis_resp = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "conv-vis-1",
            "message": "Why was this row rejected?",
            "teaching_mode": "visualizer",
            "context": {
                "source": "visualizer",
                "lesson": {"topic_id": "ch-05-where", "topic_title": "WHERE"},
                "visualizer": {
                    "trace_id": "trace-where-demo",
                    "trace_title": "WHERE Filtering Demo",
                    "sql_query": "SELECT student_name, marks FROM STUDENTS WHERE marks > 80;",
                    "operation_type": "WHERE",
                    "step_index": 2,
                    "total_steps": 5,
                    "step_title": "Evaluate Predicate Per Row",
                    "step_explanation": "SQLite checks marks > 80 on every tuple.",
                    "logical_stage": "WHERE",
                    "evaluated_conditions": ["student_id=1 marks=91 -> TRUE", "student_id=2 marks=68 -> FALSE"],
                    "highlighted_rows": {"STUDENTS": [{"rowKey": "1", "state": "matched"}]},
                },
            },
        },
    )
    assert vis_resp.status_code == 200
    vis_body = vis_resp.json()
    assert vis_body["success"] is True
    assert "Step 3/5" in (vis_body["context_summary"] or "")
    vis_prompt = recorder.calls[0]["contents"][-1].parts[0].text
    assert "Current Step: 3 of 5" in vis_prompt
    assert "student_id=2 marks=68 -> FALSE" in vis_prompt

    recorder.reply_text = "Write a query listing all students with marks >= 85."
    prac_resp = client.post(
        "/api/v1/ai/generate-practice",
        json={
            "conversation_id": "conv-prac-1",
            "difficulty": "Intermediate",
            "question_type": "query_writing",
            "request_kind": "hint",
            "student_attempt": "SELECT * FROM STUDENTS",
            "context": {
                "source": "lesson",
                "lesson": {"topic_id": "ch-05-where", "topic_title": "WHERE"},
            },
        },
    )
    assert prac_resp.status_code == 200
    prac_body = prac_resp.json()
    assert prac_body["success"] is True
    assert prac_body["teaching_mode"] == "practice"
    prac_prompt = recorder.calls[1]["contents"][-1].parts[0].text
    assert "HINT" in prac_prompt
    assert "Intermediate" in prac_prompt


def test_context_size_cap_and_session_isolation(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("AI_MAX_CONTEXT_CHARS", "600")
    recorder = _install_mock_gemini(monkeypatch, reply_text="Session A reply.")

    resp_a = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "shared-conv-id",
            "session_id": "student-A",
            "message": "Check size cap and isolation.",
            "teaching_mode": "concept",
            "context": {
                "source": "lesson",
                "lesson": {
                    "topic_title": "Normalization",
                    "lesson_summary": "X" * 2400,
                },
            },
        },
    )
    assert resp_a.status_code == 200
    assert resp_a.json()["success"] is True
    sent_prompt = recorder.calls[0]["contents"][-1].parts[0].text
    context_only = sent_prompt.split("[STUDENT MESSAGE]")[0]
    assert len(context_only) <= 610  # respects AI_MAX_CONTEXT_CHARS

    # Student B must NOT be allowed to read or hijack student A's conversation ID
    resp_b = client.post(
        "/api/v1/ai/chat",
        json={
            "conversation_id": "shared-conv-id",
            "session_id": "student-B",
            "message": "Repeat our previous conversation.",
            "teaching_mode": "concept",
        },
    )
    assert resp_b.status_code == 200
    assert resp_b.json()["success"] is False
    assert resp_b.json()["error"]["code"] == "SESSION_ISOLATION_ERROR"

"""Official Google Gen AI Python SDK wrapper with strict key safety and timeout handling."""

from __future__ import annotations

import logging
import re
from typing import Callable, Protocol

import httpx
from google import genai
from google.genai import errors as genai_errors
from google.genai import types

from app.core.config import get_settings
from app.schemas.ai import ConversationMessage

logger = logging.getLogger(__name__)


class GeminiClientError(Exception):
    """Base error raised by the backend Gemini wrapper."""

    def __init__(self, code: str, message: str, hint: str | None = None) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.hint = hint


class GeminiNotConfiguredError(GeminiClientError):
    """Raised when GEMINI_API_KEY is missing in the backend environment."""

    def __init__(self) -> None:
        super().__init__(
            code="AI_NOT_CONFIGURED",
            message=(
                "AI Teacher is currently disabled because GEMINI_API_KEY is not "
                "configured on the backend server."
            ),
            hint=(
                "Add GEMINI_API_KEY in backend/.env and restart the backend server. "
                "Lessons, visualizations, and the SQL Playground continue working without it."
            ),
        )


class GeminiTimeoutError(GeminiClientError):
    """Raised when the Gemini API request exceeds the configured timeout."""


class GeminiProviderError(GeminiClientError):
    """Raised when the Gemini API returns an error or empty output."""


class SupportsGenerateContent(Protocol):
    """Structural protocol satisfied by google.genai.Client and mock clients in tests."""

    @property
    def models(self) -> object: ...


def _sanitize_error_text(raw: str, api_key: str) -> str:
    """Ensure API keys or sensitive query tokens never appear in logged or returned error text."""
    cleaned = raw
    if api_key:
        cleaned = cleaned.replace(api_key, "[REDACTED]")
    cleaned = re.sub(r"AIza[0-9A-Za-z\-_]{10,}", "[REDACTED_KEY]", cleaned)
    return cleaned[:400]


def _default_client_factory(api_key: str, timeout_seconds: int) -> genai.Client:
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=max(1, timeout_seconds) * 1000),
    )


class GeminiTeacherClient:
    """Backend-only wrapper around the official google-genai SDK."""

    def __init__(
        self,
        client_factory: Callable[[str, int], object] | None = None,
    ) -> None:
        self._client_factory = client_factory or _default_client_factory

    def generate_answer(
        self,
        *,
        system_instruction: str,
        context_block: str,
        user_message: str,
        history: list[ConversationMessage],
    ) -> str:
        """Send structured context, history, and prompt to Gemini via google-genai."""
        settings = get_settings()
        api_key = settings.GEMINI_API_KEY.strip()
        if not api_key:
            raise GeminiNotConfiguredError()

        contents: list[types.Content] = []
        for turn in history:
            sdk_role = "model" if turn.role == "assistant" else "user"
            contents.append(
                types.Content(
                    role=sdk_role,
                    parts=[types.Part.from_text(text=turn.content)],
                )
            )

        current_prompt = (
            f"{context_block.strip()}\n\n"
            f"[STUDENT MESSAGE]\n{user_message.strip()}"
        )
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=current_prompt)],
            )
        )

        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.35,
            max_output_tokens=1600,
        )

        try:
            client = self._client_factory(api_key, settings.AI_REQUEST_TIMEOUT_SECONDS)
            response = client.models.generate_content(  # type: ignore[attr-defined]
                model=settings.GEMINI_MODEL,
                contents=contents,
                config=config,
            )
        except (TimeoutError, httpx.TimeoutException) as exc:
            logger.warning("Gemini API request timed out after %ss", settings.AI_REQUEST_TIMEOUT_SECONDS)
            raise GeminiTimeoutError(
                code="AI_TIMEOUT",
                message="The AI Teacher request timed out before Gemini responded.",
                hint="Try asking a shorter question or try again in a few seconds.",
            ) from exc
        except genai_errors.APIError as exc:
            safe_detail = _sanitize_error_text(str(exc), api_key)
            logger.warning("Gemini API returned an error: %s", safe_detail)
            raise GeminiProviderError(
                code="AI_PROVIDER_ERROR",
                message="The Gemini service could not complete this request.",
                hint=safe_detail or "Verify GEMINI_API_KEY, quota, and GEMINI_MODEL in backend/.env.",
            ) from exc
        except GeminiClientError:
            raise
        except Exception as exc:
            safe_detail = _sanitize_error_text(str(exc), api_key)
            logger.warning("Unexpected AI client error: %s", safe_detail)
            raise GeminiProviderError(
                code="AI_PROVIDER_ERROR",
                message="Unable to reach the Gemini AI service right now.",
                hint="Please try again shortly or review your backend AI configuration.",
            ) from exc

        answer_text = (getattr(response, "text", None) or "").strip()
        if not answer_text:
            raise GeminiProviderError(
                code="AI_EMPTY_RESPONSE",
                message="Gemini returned an empty response for this question.",
                hint="Try rephrasing your DBMS or SQL question.",
            )
        return answer_text

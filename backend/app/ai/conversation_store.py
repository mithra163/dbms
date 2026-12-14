"""In-memory, session-isolated conversation manager and rate limiter for the AI Teacher."""

from __future__ import annotations

import threading
import time
from collections import deque
from dataclasses import dataclass, field

from app.core.config import get_settings
from app.schemas.ai import ConversationMessage


class ConversationIsolationError(ValueError):
    """Raised when a session attempts to reuse another session's conversation ID."""


class RateLimitExceededError(RuntimeError):
    """Raised when a conversation/session exceeds the configured requests-per-minute quota."""


@dataclass
class ConversationRecord:
    """Bounded conversation state bound to a single optional session scope."""

    conversation_id: str
    session_scope: str | None
    messages: deque[ConversationMessage]
    last_accessed: float = field(default_factory=time.monotonic)


class ConversationStore:
    """Thread-safe in-memory conversation store with strict session isolation and TTL pruning."""

    def __init__(self) -> None:
        self._conversations: dict[str, ConversationRecord] = {}
        self._rate_buckets: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def _prune_expired_locked(self, ttl_seconds: int) -> None:
        if ttl_seconds <= 0:
            return
        now = time.monotonic()
        expired = [
            cid
            for cid, rec in self._conversations.items()
            if now - rec.last_accessed > ttl_seconds
        ]
        for cid in expired:
            self._conversations.pop(cid, None)

    def check_rate_limit(self, rate_key: str) -> None:
        """Enforce a sliding 60-second request cap per session/conversation."""
        settings = get_settings()
        limit = settings.AI_RATE_LIMIT_PER_MINUTE
        if limit <= 0:
            return

        now = time.monotonic()
        with self._lock:
            bucket = self._rate_buckets.setdefault(rate_key, deque())
            while bucket and (now - bucket[0]) > 60.0:
                bucket.popleft()
            if len(bucket) >= limit:
                raise RateLimitExceededError(
                    f"AI Teacher rate limit exceeded ({limit} requests per minute). Please wait a moment."
                )
            bucket.append(now)

    def resolve_history(
        self,
        *,
        conversation_id: str,
        session_scope: str | None,
        client_history: list[ConversationMessage],
    ) -> list[ConversationMessage]:
        """Return bounded conversation history while preventing cross-session leakage."""
        settings = get_settings()
        max_msgs = settings.AI_MAX_HISTORY_MESSAGES

        with self._lock:
            self._prune_expired_locked(settings.AI_CONVERSATION_TTL_SECONDS)
            existing = self._conversations.get(conversation_id)

            if existing is not None:
                if existing.session_scope and session_scope and existing.session_scope != session_scope:
                    raise ConversationIsolationError(
                        "Conversation belongs to another Playground session."
                    )
                if existing.session_scope is None and session_scope is not None:
                    existing.session_scope = session_scope
                existing.last_accessed = time.monotonic()
                history = list(existing.messages)[-max_msgs:]
                if not history and client_history:
                    history = client_history[-max_msgs:]
                return history

            bounded = deque(client_history[-max_msgs:], maxlen=max_msgs)
            self._conversations[conversation_id] = ConversationRecord(
                conversation_id=conversation_id,
                session_scope=session_scope,
                messages=bounded,
            )
            return list(bounded)

    def append_turn(
        self,
        *,
        conversation_id: str,
        session_scope: str | None,
        user_message: str,
        assistant_answer: str,
    ) -> None:
        """Persist a completed user + assistant turn inside the bounded deque."""
        settings = get_settings()
        max_msgs = settings.AI_MAX_HISTORY_MESSAGES

        with self._lock:
            record = self._conversations.get(conversation_id)
            if record is None:
                record = ConversationRecord(
                    conversation_id=conversation_id,
                    session_scope=session_scope,
                    messages=deque(maxlen=max_msgs),
                )
                self._conversations[conversation_id] = record

            record.last_accessed = time.monotonic()
            record.messages.append(ConversationMessage(role="user", content=user_message))
            record.messages.append(
                ConversationMessage(role="assistant", content=assistant_answer)
            )

    def get_messages(
        self,
        conversation_id: str,
        session_scope: str | None = None,
    ) -> list[ConversationMessage]:
        """Inspect stored messages for tests and session verification."""
        with self._lock:
            record = self._conversations.get(conversation_id)
            if record is None:
                return []
            if record.session_scope and session_scope and record.session_scope != session_scope:
                raise ConversationIsolationError(
                    "Conversation belongs to another Playground session."
                )
            return list(record.messages)

    def clear_conversation(
        self,
        conversation_id: str,
        session_scope: str | None = None,
    ) -> bool:
        """Delete a conversation if present and allowed for the session."""
        with self._lock:
            record = self._conversations.get(conversation_id)
            if record is None:
                return False
            if record.session_scope and session_scope and record.session_scope != session_scope:
                raise ConversationIsolationError(
                    "Cannot clear a conversation owned by another session."
                )
            self._conversations.pop(conversation_id, None)
            return True

    def reset_all(self) -> None:
        """Clear all stored conversations and rate buckets (for tests)."""
        with self._lock:
            self._conversations.clear()
            self._rate_buckets.clear()


conversation_store = ConversationStore()

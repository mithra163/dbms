# Architecture Overview

## 1. Three Connected Systems

The platform separates responsibilities into three independent, connected subsystems:

1. **SQL Learning Engine (`backend/app/learning`, `frontend/src/features/learning`)**
   - Manages structured DBMS lessons across 15 chapters, syntax explanations, sample tables, and practice exercises.
   - Lessons are data-driven rather than hardcoded per view.

2. **SQL Execution & Visualization Engine (`backend/app/sql_engine`, `backend/app/visualization`, `frontend/src/features/playground`, `frontend/src/features/visualizer`)**
   - Executes real SQL against isolated per-session SQLite databases (designed with SQLAlchemy so PostgreSQL can be introduced later via `DATABASE_URL`).
   - Enforces query validation, row caps (`SQL_MAX_ROWS`), and execution timeouts (`SQL_EXECUTION_TIMEOUT_SECONDS`).
   - Produces structured logical execution steps (e.g., `FROM` -> `JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `ORDER BY` -> `LIMIT`) using real intermediate database states—never fabricated animations or LLM-computed SQL results.
   - Explicitly separates **logical SQL processing order** from **physical query execution plans**.

3. **AI Teacher (`backend/app/ai`, `frontend/src/features/ai-teacher`)**
   - Uses the official Google Gen AI SDK (`google-genai`) exclusively on the backend.
   - Receives current lesson context, active visualization step, and real backend execution results/errors as ground truth.
   - Never exposes `GEMINI_API_KEY` to the frontend.

## 2. Phase 1 Foundation Decisions

- **SQLite + SQLAlchemy Core/ORM Abstraction**: `backend/app/core/database.py` configures SQLAlchemy with backend-aware options (`check_same_thread=False` only for SQLite) so switching to PostgreSQL later requires minimal changes.
- **Structured API Envelopes**: `backend/app/schemas/common.py` and `backend/app/core/exceptions.py` standardize every API response (`success`, `data` or `error`, `timestamp`).
- **Vite Dev Proxy + Env Override**: `frontend/vite.config.ts` proxies `/api` requests to `http://127.0.0.1:8000` in development, while `VITE_API_BASE_URL` supports custom deployment targets.
- **Incremental Feature Modules**: Empty domain packages (`learning`, `sql_engine`, `visualization`, `ai` on backend; `features/*` on frontend) are prepared for Phases 2–4 without adding fake functionality.

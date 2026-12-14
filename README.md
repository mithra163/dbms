# SQLVision — AI-Powered Interactive DBMS Learning Platform

> **"Don't just learn SQL syntax. See how SQL works."**

An interactive Database Management Systems (DBMS) and SQL learning platform featuring a structured 15-chapter curriculum, real SQLite execution, step-by-step logical SQL animations, an isolated SQL playground, and a context-aware AI Teacher powered by the Google Gen AI SDK.

---

## Current Status: Phase 1 (Foundation)

Phase 1 establishes the full-stack foundation:

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS v4 + Framer Motion + Lucide React + React Router.
- **Backend**: Python + FastAPI + Pydantic v2 + Pydantic Settings + SQLAlchemy (SQLite-ready, PostgreSQL-compatible).
- **Navigation & Pages**: Dashboard (with 15-chapter DBMS syllabus & live backend health panel), Learn DBMS, SQL Playground, AI Teacher, and My Progress.
- **API Communication**: Typed frontend `apiClient` communicating through Vite `/api` proxy to FastAPI `/api/v1/health` with SQLite connectivity verification (`SELECT 1`).

---

## Project Structure

```text
d:\dbms\
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/health.py
│   │   ├── api/v1/router.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   └── exceptions.py
│   │   ├── models/
│   │   ├── schemas/
│   │   │   ├── common.py
│   │   │   └── health.py
│   │   ├── services/health_service.py
│   │   ├── learning/
│   │   ├── sql_engine/
│   │   ├── visualization/
│   │   ├── ai/
│   │   └── main.py
│   ├── tests/
│   │   └── test_health.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/ (Sidebar, TopBar)
│   │   │   └── ui/ (Card, SectionHeader, StatusBadge, ReservedAreaCard)
│   │   ├── features/ (learning, playground, visualizer, ai-teacher)
│   │   ├── hooks/useHealthCheck.ts
│   │   ├── layouts/AppLayout.tsx
│   │   ├── pages/ (DashboardPage, LearnDbmsPage, PlaygroundPage, AiTeacherPage, ProgressPage)
│   │   ├── services/ (apiClient, healthService)
│   │   ├── styles/index.css
│   │   ├── types/ (api, curriculum, navigation)
│   │   ├── utils/ (cn, curriculum, navigation)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/
│   └── architecture.md
├── .gitignore
└── README.md
```

---

## Environment Configuration

Copy the example environment files before customizing values:

- **Backend**: `copy backend\.env.example backend\.env`
  - `DATABASE_URL`: defaults to `sqlite:///./data/platform.db`
  - `GEMINI_API_KEY`: server-side only (never exposed to the frontend)
  - `CORS_ORIGINS`: defaults to `http://localhost:5173,http://127.0.0.1:5173`
- **Frontend**: `copy frontend\.env.example frontend\.env`
  - `VITE_API_BASE_URL`: defaults to `/api/v1` (proxied to `http://127.0.0.1:8000` in Vite dev server)

---

## Setup & Running Locally

### 1. Backend (FastAPI)

From the project root (`d:\dbms`):

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Backend URL: `http://127.0.0.1:8000`
- Health endpoint: `http://127.0.0.1:8000/api/v1/health`
- Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

Run backend tests:

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (React + Vite)

In a second terminal from `d:\dbms`:

```powershell
cd frontend
npm install
npm run dev
```

- Frontend URL: `http://127.0.0.1:5173` (also accessible at `http://localhost:5173`)

---

## Roadmap

- **Phase 2**: Structured Lesson Engine (15 chapters, sample datasets) + Sandboxed SQLite Playground + Monaco SQL Editor.
- **Phase 3**: Controlled SQL Logical Execution Tracer + Step-by-Step Animated Visualizer with Playback Controls.
- **Phase 4**: Server-side Gemini AI Teacher grounded in active lesson, animation step, and real SQL outputs + Progress Persistence.

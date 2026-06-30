# AI SQL Data Analyst

A production-grade natural language to SQL application.

## Tech Stack

**Backend** — FastAPI · SQLAlchemy 2.0 · MySQL 8 · Redis · Qdrant · LangGraph · LangChain  
**Frontend** — React 18 · Vite · TypeScript · Tailwind CSS · Recharts · TanStack Query · Zustand  
**DevOps** — Docker Compose · Nginx · GitHub Actions

## Quick Start

### 1. Clone and configure

```bash
cp backend/.env.example backend/.env
# Edit backend/.env — set OPENAI_API_KEY (or GEMINI/Ollama)
```

### 2. Run with Docker Compose

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/docs
- Via Nginx: http://localhost

### 3. Development (without Docker)

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # edit MYSQL_HOST=localhost, REDIS_URL=redis://localhost:6379/0
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## AI Providers

Set `LLM_PROVIDER` in `.env`:

| Provider | Value | Model example |
|---|---|---|
| OpenAI | `openai` | `gpt-4o-mini` |
| Google Gemini | `gemini` | `gemini-1.5-flash` |
| Ollama (local) | `ollama` | `qwen2.5` |

## Project Structure

```
ai-sql-analyst/
├── backend/
│   └── app/
│       ├── api/          # FastAPI routers (auth, chat, query, upload, dashboard, analytics)
│       ├── ai/           # LangGraph agent graph, SQL validator, schema reader, LLM factory
│       ├── core/         # Config, DB engine, security (JWT/bcrypt), logger
│       ├── models/       # SQLAlchemy ORM models
│       ├── schemas/      # Pydantic v2 schemas
│       ├── crud/         # Async DB helpers
│       └── middleware/   # Rate limiting, request IDs
├── frontend/
│   └── src/
│       ├── pages/        # LoginPage, RegisterPage, ChatPage, QueryPage, HistoryPage, UploadPage, DashboardPage, AnalyticsPage
│       ├── components/   # AppLayout, ResultTable, SQLBlock, DynamicChart
│       ├── store/        # Zustand auth store
│       ├── utils/        # Axios client with JWT auto-refresh
│       └── types/        # TypeScript interfaces
├── docker/
│   └── mysql/init.sql    # Sample business schema (customers, orders, products…)
├── nginx/nginx.conf
└── docker-compose.yml
```

## SQL Safety

Only `SELECT`, `WITH`, `SHOW`, `DESCRIBE`, `EXPLAIN` are allowed.  
`DROP`, `DELETE`, `UPDATE`, `INSERT`, `ALTER`, `TRUNCATE` are blocked with pattern matching.

## Features

- **Natural Language → SQL** via LangGraph multi-step agent
- **Auto chart generation** (bar, line, pie, area, scatter via Recharts)
- **AI business insights** after every query
- **Chat interface** with conversation history
- **CSV / Excel upload** → auto MySQL table creation
- **Query history** with execution time tracking
- **Dashboards** (save + organise queries)
- **Analytics** page with personal usage stats
- JWT auth with auto-refresh
- Redis caching of schema + rate limiting
- Docker Compose one-command deployment

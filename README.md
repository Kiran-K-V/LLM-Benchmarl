# LLM Regression Guard

A professional benchmarking tool that runs a fixed workflow against **OpenAI, Anthropic, and Google Gemini** models via Netra evaluation, fetches results, and lets you compare model performance over time.

**Core question: did the new model actually get better?**

## Architecture

- **Frontend**: Next.js 14 (App Router) with Tailwind CSS, Recharts
- **Backend**: FastAPI with httpx, supabase-py
- **LLM Providers**: OpenAI, Anthropic Claude, Google Gemini
- **Observability**: Netra SDK (auto-instruments all three providers)
- **Database**: Supabase (hosted Postgres)
- **Orchestration**: Docker Compose

## Quick Start

### 1. Configure environment

```bash
cp .env.example .env
# Fill in your keys:
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY
# - OPENAI_API_KEY
# - ANTHROPIC_API_KEY
# - GOOGLE_API_KEY
# - NETRA_API_KEY
```

### 2. Run with Docker Compose

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8000

### 3. Run locally (without Docker)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Database Setup

The Supabase migration SQL is at `supabase/migrations/001_initial_schema.sql`. Apply it via the Supabase SQL editor or CLI.

## Pages

| Page | Path | Purpose |
|------|------|---------|
| Runner | `/` | Select model, run evaluation, view results |
| Compare | `/compare` | Diff baseline vs challenger with verdict |
| Baselines | `/baselines` | Manage saved baselines |
| History | `/history` | All runs with filters and family timeline |

## Supported Providers

| Provider | Models | Tracing |
|----------|--------|---------|
| OpenAI | GPT-4o, GPT-4, o1, o3, o4 | `InstrumentSet.OPENAI` |
| Anthropic | Claude 3.5, Claude 3 Opus/Sonnet/Haiku | `InstrumentSet.ANTHROPIC` |
| Google | Gemini 2.5, Gemini 2.0, Gemini 1.5 | `InstrumentSet.GOOGLE_GENERATIVEAI` |

All providers are auto-instrumented by Netra — every LLM call is captured as a span with prompt, completion, token usage, latency, and cost metadata.

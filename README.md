# Orchestrator — Маркетинг-Штаб

AI-оркестратор на CrewAI для продвижения мероприятий: SEO, дизайн, SMM и продажи.

## Структура

| Папка | Описание |
|-------|----------|
| `ai-team/` | Python backend: CrewAI crew + FastAPI REST API |
| `marketing-hq/` | React-панель (Vite, TypeScript, Tailwind) |

## Быстрый старт

### Backend

```bash
cd ai-team
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
cp .env.example .env   # OPENAI_API_KEY, SERPER_API_KEY
ai-team-api
```

API: http://127.0.0.1:8000

### Frontend

```bash
cd marketing-hq
npm install
npm run dev
```

UI: http://localhost:5173

## Документация для разработки

См. [AGENTS.md](./AGENTS.md) — правила архитектуры и кодстайла.

# Маркетинг-Штаб

Веб-панель для управления multi-agent AI-системой (Python + CrewAI).

## Стек

- React + Vite + TypeScript
- Tailwind CSS v4, shadcn/ui
- TanStack Query
- Backend API: FastAPI (`ai-team`)

## Запуск (полный стек)

### 1. Backend API

```bash
cd ../ai-team
python3 -m venv .venv && source .venv/bin/activate
pip install -e .
cp .env.example .env   # заполните OPENAI_API_KEY, SERPER_API_KEY
ai-team-api
# или: python -m ai_team.api.main
```

API: http://127.0.0.1:8000  
Документация: http://127.0.0.1:8000/docs

### 2. Frontend

```bash
cd marketing-hq
npm install
npm run dev
```

UI: http://localhost:5173

Vite проксирует `/api` → `http://127.0.0.1:8000`.

Опционально задайте `VITE_API_BASE_URL=http://127.0.0.1:8000` в `.env.local`.

## API endpoints

| Метод | Путь | Назначение |
|-------|------|------------|
| POST | `/api/runs` | Создать запуск |
| GET | `/api/runs/:id` | Статус запуска (polling 2.5 с при `running`) |
| GET | `/api/runs/:id/logs` | Журнал |
| GET | `/api/runs/:id/results` | Markdown-результаты |
| GET | `/api/runs` | История |
| GET | `/api/settings/status` | Статус ключей из `.env` |
| PATCH | `/api/settings/telegram` | Вкл/выкл уведомления |

Секреты **не** передаются и **не** хранятся в браузере.

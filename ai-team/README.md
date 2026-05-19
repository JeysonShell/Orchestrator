# AI Team

Multi-agent AI system based on CrewAI for marketing tasks: design, SEO, SMM, and sales.

## Установка

```bash
cd ai-team
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e .
```

Альтернатива без установки пакета:

```bash
pip install crewai crewai-tools python-dotenv python-telegram-bot
```

## Настройка

1. Скопируйте шаблон и заполните ключи:

```bash
cp .env.example .env
```

2. Обязательные переменные:

| Переменная | Где получить |
|------------|--------------|
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys |
| `SERPER_API_KEY` | https://serper.dev/dashboard |

3. Опционально (Telegram-уведомления):

| Переменная | Где получить |
|------------|--------------|
| `TELEGRAM_BOT_TOKEN` | https://t.me/BotFather (`/newbot`) |
| `TELEGRAM_CHAT_ID` | https://api.telegram.org/bot\<TOKEN\>/getUpdates |

Без Telegram-пары crew запускается без `TelegramNotifyTool`.

## Запуск

Все команды выполняйте из каталога `ai-team/`.

### Тестовый запуск (рекомендуется для первого раза)

```bash
python test_run.py
```

Проверяет ключи, запускает crew с тестовыми данными, сохраняет результат в `output/test_result.txt`.

### Основной запуск

```bash
python -m ai_team.main
```

Или после `pip install -e .` из любого места с активированным venv:

```bash
cd ai-team && python -m ai_team.main
```

## Структура проекта

```
ai-team/
├── src/ai_team/
│   ├── config/
│   │   ├── agents.yaml
│   │   └── tasks.yaml
│   ├── tools/
│   ├── crew.py
│   └── main.py
├── output/
├── .env
├── .env.example
├── test_run.py
└── README.md
```

## Результаты

После запуска артефакты сохраняются в `ai-team/output/`:

- `seo_task.md`, `design_task.md`, `smm_task.md`, `sales_task.md` — по задачам
- `crew_result_<timestamp>.md` — итог crew
- `test_result.txt` или `result_<timestamp>.txt` — при запуске через test/main

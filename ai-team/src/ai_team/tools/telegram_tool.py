"""Telegram notification tool for CrewAI agents."""

from __future__ import annotations

import asyncio
import concurrent.futures
import os
from typing import Type

from crewai.tools import BaseTool
from pydantic import BaseModel, Field
from telegram import Bot


class TelegramNotifyToolInput(BaseModel):
    """Input schema for TelegramNotifyTool."""

    message: str = Field(..., description="Текст уведомления для отправки в Telegram")


class TelegramNotifyTool(BaseTool):
    """Отправляет уведомление или результат работы в Telegram чат."""

    name: str = "TelegramNotifyTool"
    description: str = "Отправляет уведомление или результат работы в Telegram чат"
    args_schema: Type[BaseModel] = TelegramNotifyToolInput

    def _run(self, message: str) -> str:
        token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
        chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()

        if not token or not chat_id:
            return (
                "❌ Ошибка: не заданы TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID "
                "в переменных окружения"
            )

        if not message.strip():
            return "❌ Ошибка: сообщение не может быть пустым"

        try:
            self._run_async_safe(self._send_message(token, chat_id, message.strip()))
            return "✅ Уведомление отправлено"
        except Exception as exc:
            return f"❌ Ошибка: {exc}"

    async def _send_message(self, token: str, chat_id: str, message: str) -> None:
        """Send a message via python-telegram-bot (async API)."""
        bot = Bot(token=token)
        await bot.send_message(chat_id=chat_id, text=message)

    def _run_async_safe(self, coro) -> None:
        """
        Run an async coroutine from sync context without breaking CrewAI.

        Uses a dedicated thread when an event loop is already running.
        """
        try:
            asyncio.get_running_loop()
            loop_is_running = True
        except RuntimeError:
            loop_is_running = False

        if loop_is_running:
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
                future = executor.submit(asyncio.run, coro)
                future.result()
        else:
            asyncio.run(coro)

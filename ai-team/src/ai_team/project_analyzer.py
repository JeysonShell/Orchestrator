"""Fetch and summarize a project page before the crew runs."""

from __future__ import annotations

import re
from html.parser import HTMLParser
from typing import Any
from urllib.error import URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

MAX_HTML_BYTES = 512_000
MAX_BRIEF_CHARS = 12_000
FETCH_TIMEOUT_SEC = 25
USER_AGENT = (
    "Mozilla/5.0 (compatible; MarketingHQ-Bot/1.0; +https://github.com/JeysonShell/Orchestrator)"
)


class _TextExtractor(HTMLParser):
  def __init__(self) -> None:
    super().__init__()
    self._skip = False
    self._chunks: list[str] = []

  def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
    if tag in ("script", "style", "noscript"):
      self._skip = True

  def handle_endtag(self, tag: str) -> None:
    if tag in ("script", "style", "noscript"):
      self._skip = False
    if tag in ("p", "div", "br", "li", "h1", "h2", "h3", "h4", "tr"):
      self._chunks.append("\n")

  def handle_data(self, data: str) -> None:
    if not self._skip:
      text = data.strip()
      if text:
        self._chunks.append(text + " ")

  def get_text(self) -> str:
    return re.sub(r"\n{3,}", "\n\n", "".join(self._chunks))


def _normalize_url(url: str) -> str:
  raw = url.strip()
  if not raw:
    raise ValueError("Укажите ссылку на проект.")
  parsed = urlparse(raw if "://" in raw else f"https://{raw}")
  if parsed.scheme not in ("http", "https"):
    raise ValueError("Ссылка должна начинаться с http:// или https://")
  if not parsed.netloc:
    raise ValueError("Некорректная ссылка на проект.")
  return parsed.geturl()


def _decode_html(data: bytes, content_type: str | None) -> str:
  charset = "utf-8"
  if content_type:
    match = re.search(r"charset=([\w-]+)", content_type, re.I)
    if match:
      charset = match.group(1)
  for encoding in (charset, "utf-8", "cp1251", "latin-1"):
    try:
      return data.decode(encoding, errors="replace")
    except LookupError:
      continue
  return data.decode("utf-8", errors="replace")


def _extract_meta(html: str) -> dict[str, str]:
  meta: dict[str, str] = {}
  for match in re.finditer(
    r'<meta[^>]+(?:name|property)=["\']([^"\']+)["\'][^>]+content=["\']([^"\']*)["\']',
    html,
    re.I,
  ):
    meta[match.group(1).lower()] = match.group(2).strip()
  for match in re.finditer(
    r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:name|property)=["\']([^"\']+)["\']',
    html,
    re.I,
  ):
    meta[match.group(2).lower()] = match.group(1).strip()
  title_match = re.search(r"<title[^>]*>([^<]+)</title>", html, re.I | re.S)
  if title_match:
    meta["title"] = re.sub(r"\s+", " ", title_match.group(1)).strip()
  return meta


def _clean_text(text: str) -> str:
  text = re.sub(r"[ \t]+", " ", text)
  text = re.sub(r"\n{3,}", "\n\n", text)
  return text.strip()


def analyze_project_url(url: str, extra_notes: str = "") -> dict[str, Any]:
  """
  Load the project page and build crew inputs.

  Returns:
      project_url, event_name, event_description, project_brief
  """
  project_url = _normalize_url(url)
  request = Request(project_url, headers={"User-Agent": USER_AGENT})

  try:
    with urlopen(request, timeout=FETCH_TIMEOUT_SEC) as response:
      content_type = response.headers.get("Content-Type")
      html_bytes = response.read(MAX_HTML_BYTES + 1)
  except URLError as exc:
    raise ValueError(f"Не удалось открыть страницу: {exc.reason}") from exc
  except TimeoutError as exc:
    raise ValueError("Страница отвечает слишком долго. Попробуйте другую ссылку.") from exc

  if len(html_bytes) > MAX_HTML_BYTES:
    html_bytes = html_bytes[:MAX_HTML_BYTES]

  html = _decode_html(html_bytes, content_type)
  meta = _extract_meta(html)

  parser = _TextExtractor()
  parser.feed(html)
  body_text = _clean_text(parser.get_text())

  title = (
    meta.get("og:title")
    or meta.get("twitter:title")
    or meta.get("title")
    or urlparse(project_url).netloc
  )
  description = (
    meta.get("og:description")
    or meta.get("description")
    or meta.get("twitter:description")
    or ""
  )

  excerpt = body_text[:8000] if body_text else description
  notes = extra_notes.strip()

  brief_parts = [
    f"URL: {project_url}",
    f"Заголовок страницы: {title}",
  ]
  if description:
    brief_parts.append(f"Краткое описание (meta): {description}")
  if excerpt:
    brief_parts.append(f"Текст со страницы:\n{excerpt}")
  if notes:
    brief_parts.append(f"Дополнительные указания от пользователя:\n{notes}")

  project_brief = "\n\n".join(brief_parts)
  if len(project_brief) > MAX_BRIEF_CHARS:
    project_brief = project_brief[:MAX_BRIEF_CHARS] + "\n…"

  event_description = description or (excerpt[:2000] if excerpt else title)
  if notes:
    event_description = f"{event_description}\n\nДополнительно: {notes}"

  return {
    "project_url": project_url,
    "event_name": title[:200],
    "event_description": event_description[:4000],
    "project_brief": project_brief,
  }

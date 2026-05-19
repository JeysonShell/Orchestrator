import type { HistoryRunItem, HistoryRunStatus } from "./types";

export const historyStatusLabels: Record<HistoryRunStatus, string> = {
  success: "Успешно",
  running: "Выполняется",
  error: "Ошибка",
  partial: "Частично готово",
};

export const historyFilterOptions = [
  { value: "all" as const, label: "Все" },
  { value: "success" as const, label: "Успешно" },
  { value: "running" as const, label: "Выполняется" },
  { value: "error" as const, label: "Ошибка" },
  { value: "partial" as const, label: "Частично готово" },
];

export function formatHistoryDate(iso: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDuration(minutes: number | null): string {
  if (minutes === null) return "—";
  if (minutes < 60) return `${minutes} мин`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} ч ${m} мин` : `${h} ч`;
}

export function getRunOpenPath(item: HistoryRunItem): string {
  return item.status === "running"
    ? `/runs/${item.id}`
    : `/runs/${item.id}/results`;
}

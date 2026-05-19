import type {
  ApiRunDetail,
  ApiRunListItem,
  ApiRunResults,
  ApiSettingsStatus,
} from "./api-types";
import type {
  ActiveRun,
  Agent,
  AgentStatus,
  AppSettings,
  CampaignResults,
  DashboardStats,
  HistoryRunItem,
  HistoryRunStatus,
  ResultArtifact,
  ResultTabId,
} from "./types";
import { mockAgents } from "./mock-data";

const STEP_LABELS: Record<string, string> = {
  seo: "SEO: анализ и ключевые слова",
  design: "Дизайн: баннеры и визуалы",
  smm: "SMM: контент-план",
  sales: "Продажи: площадки и контакты",
};

const LIST_STATUS_TO_HISTORY: Record<string, HistoryRunStatus> = {
  Успешно: "success",
  Выполняется: "running",
  Ошибка: "error",
  "Частично готово": "partial",
};

function mapAgentStatus(status: ApiRunDetail["agents"][0]["status"]): AgentStatus {
  if (status === "completed") return "completed";
  if (status === "running") return "running";
  if (status === "error") return "error";
  return "idle";
}

const AGENT_ICON: Record<string, Agent["icon"]> = {
  seo: "search",
  design: "palette",
  smm: "megaphone",
  sales: "handshake",
};

const AGENT_ACCENT: Record<string, Agent["accent"]> = {
  seo: "seo",
  design: "design",
  smm: "smm",
  sales: "sales",
};

const AGENT_SPECIALTY: Record<string, string> = {
  seo: "Ключевые слова, конкуренты, on-page SEO",
  design: "Баннеры и визуалы",
  smm: "Посты и контент-план для VK, Telegram, Instagram",
  sales: "Площадки, контакты и анонсы",
};

export function mapRunAgents(apiAgents: ApiRunDetail["agents"]): Agent[] {
  return apiAgents.map((a) => ({
    id: a.id === "design" ? "designer" : a.id,
    name: a.name,
    specialty: AGENT_SPECIALTY[a.id] ?? a.name,
    status: mapAgentStatus(a.status),
    progress: a.progress,
    tasksCompleted: 0,
    icon: AGENT_ICON[a.id] ?? "search",
    accent: AGENT_ACCENT[a.id] ?? "seo",
  }));
}

export function mapRunDetailToView(run: ApiRunDetail) {
  const currentStep = run.current_step
    ? STEP_LABELS[run.current_step] ?? run.current_step
    : run.status === "success"
      ? "Кампания завершена — результаты готовы"
      : run.status === "error"
        ? "Выполнение остановлено"
        : "Ожидание";

  return {
    id: run.id,
    projectUrl: run.project_url,
    selectedAgents: run.selected_agents ?? [],
    eventName: run.event_name,
    eventDescription: run.event_description,
    niche: run.niche,
    status: run.status,
    progress: run.progress,
    currentStep,
    agents: mapRunAgents(run.agents),
    startedAt: run.started_at,
    finishedAt: run.finished_at,
    errorMessage: run.error_message ?? null,
    failedStep: run.failed_step ?? null,
  };
}

export function mapRunToActiveRun(run: ApiRunDetail): ActiveRun | null {
  if (run.status !== "running") return null;
  return {
    id: run.id,
    eventName: run.event_name,
    niche: run.niche,
    currentStep: run.current_step
      ? STEP_LABELS[run.current_step] ?? run.current_step
      : "Выполняется",
    status: "running",
    progress: run.progress,
    agents: run.agents.map((a) => (a.id === "design" ? "designer" : a.id)),
  };
}

const TAB_TO_AGENT: Record<string, string> = {
  seo: "seo",
  design: "design",
  smm: "smm",
  sales: "sales",
};

export function mapResultsToCampaignResults(
  runId: string,
  eventName: string,
  niche: string,
  results: ApiRunResults,
  selectedAgents?: string[],
): CampaignResults {
  const selected = new Set(selectedAgents ?? ["seo", "design", "smm", "sales"]);

  const allArtifacts: ResultArtifact[] = [
    {
      tabId: "seo" as ResultTabId,
      label: "SEO",
      filename: "seo_task.md",
      markdown: results.seo_task_md,
    },
    {
      tabId: "design" as ResultTabId,
      label: "Дизайн",
      filename: "design_task.md",
      markdown: results.design_task_md,
      imageUrl: results.banner_url ?? undefined,
    },
    {
      tabId: "smm" as ResultTabId,
      label: "SMM",
      filename: "smm_task.md",
      markdown: results.smm_task_md,
    },
    {
      tabId: "sales" as ResultTabId,
      label: "Продажи",
      filename: "sales_task.md",
      markdown: results.sales_task_md,
    },
    {
      tabId: "summary" as ResultTabId,
      label: "Итоговый отчёт",
      filename: `crew_result_${runId}.md`,
      markdown: results.final_report,
    },
  ];
  const artifacts = allArtifacts.filter(
    (a) => a.tabId === "summary" || selected.has(TAB_TO_AGENT[a.tabId] ?? ""),
  );

  return { runId, eventName, niche, artifacts };
}

export function mapHistoryItem(item: ApiRunListItem): HistoryRunItem {
  const status = LIST_STATUS_TO_HISTORY[item.status] ?? "success";

  return {
    id: item.id,
    eventName: item.event_name,
    niche: item.niche,
    status,
    createdAt: item.date,
    duration: item.duration,
  };
}

export function mapSettingsStatus(status: ApiSettingsStatus): AppSettings {
  return {
    apiKeys: [
      {
        id: "openai",
        label: "OpenAI",
        description: "Генерация текстов и анализ",
        envKey: "OPENAI_API_KEY",
        status: status.openai ? "connected" : "not_found",
      },
      {
        id: "serper",
        label: "Serper",
        description: "Поиск в интернете",
        envKey: "SERPER_API_KEY",
        status: status.serper ? "connected" : "not_found",
      },
      {
        id: "telegram_bot",
        label: "Telegram-бот",
        description: "Отправка уведомлений",
        envKey: "TELEGRAM_BOT_TOKEN",
        status: status.telegram_bot ? "connected" : "not_found",
      },
      {
        id: "telegram_chat",
        label: "Чат Telegram",
        description: "Куда приходят уведомления",
        envKey: "TELEGRAM_CHAT_ID",
        status: status.telegram_chat ? "connected" : "not_found",
      },
    ],
    telegramNotificationsEnabled: status.telegram_enabled,
    docs: [
      {
        id: "openai-doc",
        label: "Как получить ключ OpenAI",
        href: "https://platform.openai.com/api-keys",
      },
      {
        id: "serper-doc",
        label: "Как получить ключ Serper",
        href: "https://serper.dev/api-key",
      },
      {
        id: "telegram-doc",
        label: "Как подключить Telegram-бота",
        href: "https://core.telegram.org/bots#6-botfather",
      },
    ],
  };
}

export function buildDashboardStats(
  runs: ApiRunListItem[],
  active: ActiveRun | null,
): DashboardStats {
  const last = runs[0];

  return {
    totalRuns: runs.length,
    lastStatus: last?.status ?? "—",
    activeRunLabel: active?.eventName ?? null,
    avgCompletionMinutes: 18,
  };
}

export function getDefaultAgents(): Agent[] {
  return mockAgents;
}

export function isRunInProgress(status: ApiRunDetail["status"]): boolean {
  return status === "running" || status === "idle";
}

export const RUN_POLL_INTERVAL_MS = 2500;

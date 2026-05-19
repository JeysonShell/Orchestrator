import type { ActiveRun, Agent, DashboardStats } from "./types";

export const mockStats: DashboardStats = {
  totalRuns: 12,
  lastStatus: "Завершена",
  activeRunLabel: "Фестиваль «Весна звуков»",
  avgCompletionMinutes: 18,
};

export const mockAgents: Agent[] = [
  {
    id: "designer",
    name: "AI Дизайнер",
    specialty: "Баннеры и визуалы",
    status: "running",
    progress: 62,
    tasksCompleted: 12,
    icon: "palette",
    accent: "design",
  },
  {
    id: "seo",
    name: "SEO Специалист",
    specialty: "Ключевые слова, конкуренты, on-page SEO",
    status: "completed",
    progress: 100,
    tasksCompleted: 28,
    icon: "search",
    accent: "seo",
  },
  {
    id: "smm",
    name: "SMM Специалист",
    specialty: "Посты и контент-план для VK, Telegram, Instagram",
    status: "idle",
    progress: 0,
    tasksCompleted: 19,
    icon: "megaphone",
    accent: "smm",
  },
  {
    id: "sales",
    name: "Агент продаж",
    specialty: "Площадки, контакты и анонсы",
    status: "running",
    progress: 35,
    tasksCompleted: 8,
    icon: "handshake",
    accent: "sales",
  },
];

export const mockActiveRun: ActiveRun = {
  id: "cmp-1042",
  eventName: "Фестиваль «Весна звуков»",
  niche: "Музыкальные фестивали · B2C",
  currentStep: "SMM: подготовка контент-плана для Telegram",
  status: "running",
  progress: 48,
  agents: ["designer", "seo", "smm"],
};

/** Установите `null`, чтобы проверить empty state активного запуска */
export const mockActiveRunOrNull: ActiveRun | null = mockActiveRun;

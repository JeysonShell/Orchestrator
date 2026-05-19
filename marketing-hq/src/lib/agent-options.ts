import type { AgentAccent } from "./types";
import type { ApiAgentStep } from "./api-types";

export interface AgentOption {
  id: ApiAgentStep;
  label: string;
  description: string;
  accent: AgentAccent;
}

export const AGENT_OPTIONS: AgentOption[] = [
  {
    id: "seo",
    label: "SEO",
    description: "Ключевые слова, конкуренты, meta-теги",
    accent: "seo",
  },
  {
    id: "design",
    label: "Дизайн",
    description: "Баннеры и визуальные концепты",
    accent: "design",
  },
  {
    id: "smm",
    label: "SMM",
    description: "Контент-план и посты для соцсетей",
    accent: "smm",
  },
  {
    id: "sales",
    label: "Продажи",
    description: "Площадки для анонсов и контакты",
    accent: "sales",
  },
];

export const ALL_AGENT_IDS: ApiAgentStep[] = AGENT_OPTIONS.map((a) => a.id);

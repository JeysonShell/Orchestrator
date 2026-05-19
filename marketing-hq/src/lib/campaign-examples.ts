import { ALL_AGENT_IDS } from "./agent-options";
import type { CampaignFormInput } from "./types";

export interface CampaignExample {
  label: string;
  values: CampaignFormInput;
}

export const campaignExamples: CampaignExample[] = [
  {
    label: "Только SEO",
    values: {
      project_url: "https://example.com/event",
      niche: "Музыка и концерты",
      notes: "Нужен анализ ключевых слов и meta",
      selected_agents: ["seo"],
    },
  },
  {
    label: "SMM + дизайн",
    values: {
      project_url: "https://example.com/festival",
      niche: "Семейный досуг / фестивали",
      notes: "Акцент на визуал и посты в соцсетях",
      selected_agents: ["design", "smm"],
    },
  },
  {
    label: "Полная команда",
    values: {
      project_url: "https://example.com/conference",
      niche: "Бизнес и образование",
      notes: "",
      selected_agents: [...ALL_AGENT_IDS],
    },
  },
];

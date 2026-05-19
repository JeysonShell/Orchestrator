import type { CampaignFormInput } from "./types";
import { ALL_AGENT_IDS } from "./agent-options";

export type CampaignFormErrors = Partial<
  Record<keyof CampaignFormInput, string>
>;

function isValidProjectUrl(url: string): boolean {
  try {
    const normalized = url.includes("://") ? url : `https://${url}`;
    const parsed = new URL(normalized);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateCampaignForm(
  values: CampaignFormInput,
): CampaignFormErrors {
  const errors: CampaignFormErrors = {};

  const projectUrl = values.project_url.trim();
  const niche = values.niche.trim();
  const notes = values.notes?.trim() ?? "";

  if (!projectUrl) {
    errors.project_url = "Укажите ссылку на проект или страницу мероприятия";
  } else if (!isValidProjectUrl(projectUrl)) {
    errors.project_url = "Введите корректную ссылку (http:// или https://)";
  }

  if (!niche) {
    errors.niche = "Укажите нишу или категорию";
  }

  if (notes.length > 2000) {
    errors.notes = "Дополнительные указания — не более 2000 символов";
  }

  if (!values.selected_agents?.length) {
    errors.selected_agents = "Выберите хотя бы одного агента";
  } else if (
    values.selected_agents.some((id) => !ALL_AGENT_IDS.includes(id))
  ) {
    errors.selected_agents = "Некорректный выбор агентов";
  }

  return errors;
}

export function hasFormErrors(errors: CampaignFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

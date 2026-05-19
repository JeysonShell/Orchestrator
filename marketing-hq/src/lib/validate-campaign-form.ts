import type { CampaignFormInput } from "./types";

export type CampaignFormErrors = Partial<
  Record<keyof CampaignFormInput, string>
>;

const MIN_DESCRIPTION_LENGTH = 20;

export function validateCampaignForm(
  values: CampaignFormInput,
): CampaignFormErrors {
  const errors: CampaignFormErrors = {};

  const eventName = values.event_name.trim();
  const eventDescription = values.event_description.trim();
  const niche = values.niche.trim();

  if (!eventName) {
    errors.event_name = "Укажите название мероприятия";
  }

  if (!eventDescription) {
    errors.event_description = "Добавьте описание мероприятия";
  } else if (eventDescription.length < MIN_DESCRIPTION_LENGTH) {
    errors.event_description = `Описание должно содержать не менее ${MIN_DESCRIPTION_LENGTH} символов (сейчас ${eventDescription.length})`;
  }

  if (!niche) {
    errors.niche = "Укажите нишу или категорию";
  }

  return errors;
}

export function hasFormErrors(errors: CampaignFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

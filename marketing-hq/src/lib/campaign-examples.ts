import type { CampaignFormInput } from "./types";

export interface CampaignExample {
  label: string;
  values: CampaignFormInput;
}

export const campaignExamples: CampaignExample[] = [
  {
    label: "Камерный джазовый концерт в Москве",
    values: {
      event_name: "Камерный джазовый концерт в Москве",
      event_description:
        "Небольшой зал на 120 мест, живой джаз, акцент на атмосферу и продажу билетов через Telegram и VK.",
      niche: "Музыка и концерты",
    },
  },
  {
    label: "Конференция для предпринимателей",
    values: {
      event_name: "Конференция для предпринимателей",
      event_description:
        "Однодневная B2B-конференция: 6 спикеров, нетворкинг, продажа VIP-билетов и партнёрских пакетов.",
      niche: "Бизнес и образование",
    },
  },
  {
    label: "Семейный городской фестиваль",
    values: {
      event_name: "Семейный городской фестиваль",
      event_description:
        "Открытая площадка, детская зона, фуд-корт, анонс в соцсетях и поиск локальных партнёров.",
      niche: "Семейный досуг / фестивали",
    },
  },
];

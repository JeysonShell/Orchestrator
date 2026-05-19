export type AgentStatus = "idle" | "running" | "completed" | "error";

export type CampaignStatus =
  | "draft"
  | "queued"
  | "running"
  | "completed"
  | "failed";

export type HistoryRunStatus = "success" | "running" | "error" | "partial";

export type HistoryStatusFilter = "all" | HistoryRunStatus;

export type AgentAccent = "design" | "seo" | "smm" | "sales";

export type ResultTabId = "seo" | "design" | "smm" | "sales" | "summary";

export type AgentStepId = "seo" | "design" | "smm" | "sales";

export interface Agent {
  id: string;
  name: string;
  specialty: string;
  status: AgentStatus;
  progress: number;
  tasksCompleted: number;
  icon: "palette" | "search" | "megaphone" | "handshake";
  accent: AgentAccent;
}

export interface DashboardStats {
  totalRuns: number;
  lastStatus: string;
  activeRunLabel: string | null;
  avgCompletionMinutes: number;
}

export interface CampaignFormInput {
  project_url: string;
  niche: string;
  notes?: string;
  selected_agents: AgentStepId[];
}

export interface Run {
  id: string;
  eventName: string;
  eventDescription: string;
  niche: string;
  currentStep: string;
  status: CampaignStatus;
  progress: number;
  agents: string[];
  createdAt: string;
}

export interface HistoryRunItem {
  id: string;
  eventName: string;
  niche: string;
  status: HistoryRunStatus;
  createdAt: string;
  finishedAt?: string;
  duration: string;
}

export interface ResultArtifact {
  tabId: ResultTabId;
  label: string;
  filename: string;
  markdown: string | null;
  imageUrl?: string;
}

export interface CampaignResults {
  runId: string;
  eventName: string;
  niche: string;
  artifacts: ResultArtifact[];
}

export interface ActiveRun {
  id: string;
  eventName: string;
  niche: string;
  currentStep: string;
  status: CampaignStatus;
  progress: number;
  agents: string[];
}

export interface Campaign {
  id: string;
  title: string;
  brief: string;
  status: CampaignStatus;
  createdAt: string;
  agents: string[];
  progress: number;
  niche?: string;
  currentStep?: string;
}

export interface CampaignHistoryItem extends Campaign {
  finishedAt?: string;
  outputPreview?: string;
}

export type ApiKeyConnectionStatus = "connected" | "not_found";

export interface ApiKeySetting {
  id: string;
  label: string;
  /** Internal env variable name — never shown in UI */
  envKey: string;
  description?: string;
  status: ApiKeyConnectionStatus;
}

export interface DocLink {
  id: string;
  label: string;
  href: string;
}

export interface AppSettings {
  apiKeys: ApiKeySetting[];
  telegramNotificationsEnabled: boolean;
  docs: DocLink[];
}

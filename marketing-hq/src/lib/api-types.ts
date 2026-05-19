/** Types matching the Python REST API contract */

export type ApiRunStatus = "idle" | "running" | "success" | "error" | "partial";
export type ApiAgentStep = "seo" | "design" | "smm" | "sales";

export const API_AGENT_STEPS: ApiAgentStep[] = ["seo", "design", "smm", "sales"];
export type ApiLogAgent = "seo" | "design" | "smm" | "sales" | "system";
export type ApiLogLevel = "info" | "warning" | "error";

export interface ApiCreateRunRequest {
  project_url: string;
  niche: string;
  notes?: string | null;
  selected_agents: ApiAgentStep[];
}

export interface ApiCreateRunResponse {
  run_id: string;
}

export interface ApiRunAgent {
  id: ApiAgentStep;
  name: string;
  status: "idle" | "running" | "completed" | "error";
  progress: number;
}

export interface ApiRunDetail {
  id: string;
  project_url: string;
  event_name: string;
  event_description: string;
  niche: string;
  selected_agents: ApiAgentStep[];
  status: ApiRunStatus;
  current_step: ApiAgentStep | null;
  progress: number;
  started_at: string;
  finished_at: string | null;
  agents: ApiRunAgent[];
  error_message?: string | null;
  failed_step?: ApiAgentStep | null;
}

export interface ApiLogEntry {
  timestamp: string;
  agent: ApiLogAgent;
  level: ApiLogLevel;
  message: string;
}

export interface ApiRunResults {
  seo_task_md: string | null;
  design_task_md: string | null;
  smm_task_md: string | null;
  sales_task_md: string | null;
  final_report: string | null;
  banner_url: string | null;
}

export interface ApiRunListItem {
  id: string;
  date: string;
  event_name: string;
  niche: string;
  status: string;
  duration: string;
}

export interface ApiSettingsStatus {
  openai: boolean;
  serper: boolean;
  telegram_bot: boolean;
  telegram_chat: boolean;
  telegram_enabled: boolean;
}

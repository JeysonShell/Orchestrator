import { apiRequest } from "./api-client";
import type {
  ApiCreateRunRequest,
  ApiCreateRunResponse,
  ApiLogEntry,
  ApiRunDetail,
  ApiRunListItem,
  ApiRunResults,
  ApiSettingsStatus,
} from "./api-types";
import {
  buildDashboardStats,
  getDefaultAgents,
  mapHistoryItem,
  mapResultsToCampaignResults,
  mapRunDetailToView,
  mapRunToActiveRun,
  mapSettingsStatus,
} from "./mappers";
import type {
  ActiveRun,
  Agent,
  AppSettings,
  CampaignFormInput,
  CampaignResults,
  DashboardStats,
  HistoryRunItem,
} from "./types";

export async function createRun(
  input: CampaignFormInput,
): Promise<{ runId: string }> {
  const body: ApiCreateRunRequest = {
    project_url: input.project_url.trim(),
    niche: input.niche.trim(),
    notes: input.notes?.trim() || null,
    selected_agents: input.selected_agents,
  };
  const data = await apiRequest<ApiCreateRunResponse>("/api/runs", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return { runId: data.run_id };
}

export async function fetchRun(runId: string) {
  const data = await apiRequest<ApiRunDetail>(`/api/runs/${runId}`);
  return mapRunDetailToView(data);
}

export async function fetchRunRaw(runId: string): Promise<ApiRunDetail> {
  return apiRequest<ApiRunDetail>(`/api/runs/${runId}`);
}

export async function fetchRunLogs(runId: string): Promise<ApiLogEntry[]> {
  return apiRequest<ApiLogEntry[]>(`/api/runs/${runId}/logs`);
}

export async function fetchRunResults(runId: string): Promise<CampaignResults> {
  const [run, results] = await Promise.all([
    apiRequest<ApiRunDetail>(`/api/runs/${runId}`),
    apiRequest<ApiRunResults>(`/api/runs/${runId}/results`),
  ]);
  return mapResultsToCampaignResults(
    run.id,
    run.event_name,
    run.niche,
    results,
    run.selected_agents,
  );
}

export async function fetchRunHistory(): Promise<HistoryRunItem[]> {
  const data = await apiRequest<ApiRunListItem[]>("/api/runs");
  return data.map(mapHistoryItem);
}

export async function fetchRunHistoryRaw(): Promise<ApiRunListItem[]> {
  return apiRequest<ApiRunListItem[]>("/api/runs");
}

export async function fetchSettings(): Promise<AppSettings> {
  const data = await apiRequest<ApiSettingsStatus>("/api/settings/status");
  return mapSettingsStatus(data);
}

export async function updateTelegramNotifications(
  enabled: boolean,
): Promise<AppSettings> {
  const data = await apiRequest<ApiSettingsStatus>("/api/settings/telegram", {
    method: "PATCH",
    body: JSON.stringify({ enabled }),
  });
  return mapSettingsStatus(data);
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const runs = await fetchRunHistoryRaw();
  const running = runs.find((r) => r.status === "Выполняется");
  let active: ActiveRun | null = null;
  if (running) {
    const detail = await apiRequest<ApiRunDetail>(`/api/runs/${running.id}`);
    active = mapRunToActiveRun(detail);
  }
  return buildDashboardStats(runs, active);
}

export async function fetchActiveRun(): Promise<ActiveRun | null> {
  const runs = await fetchRunHistoryRaw();
  const running = runs.find((r) => r.status === "Выполняется");
  if (!running) return null;
  const detail = await apiRequest<ApiRunDetail>(`/api/runs/${running.id}`);
  return mapRunToActiveRun(detail);
}

export async function fetchAgents(): Promise<Agent[]> {
  const runs = await fetchRunHistoryRaw();
  const running = runs.find((r) => r.status === "Выполняется");
  if (running) {
    const detail = await apiRequest<ApiRunDetail>(`/api/runs/${running.id}`);
    return mapRunDetailToView(detail).agents;
  }
  return getDefaultAgents();
}

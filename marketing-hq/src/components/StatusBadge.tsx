import type { AgentStatus, CampaignStatus } from "@/lib/types";
import { StatusPill, statusIcons } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";

const agentLabels: Record<AgentStatus, string> = {
  idle: "Ожидает",
  running: "В работе",
  completed: "Готово",
  error: "Ошибка",
};

const campaignLabels: Record<CampaignStatus, string> = {
  draft: "Черновик",
  queued: "В очереди",
  running: "Выполняется",
  completed: "Завершена",
  failed: "Сбой",
};

const agentTones: Record<
  AgentStatus,
  "neutral" | "primary" | "success" | "error"
> = {
  idle: "neutral",
  running: "primary",
  completed: "success",
  error: "error",
};

const campaignTones: Record<
  CampaignStatus,
  "neutral" | "primary" | "success" | "warning" | "error"
> = {
  draft: "neutral",
  queued: "warning",
  running: "primary",
  completed: "success",
  failed: "error",
};

const campaignIcons: Record<CampaignStatus, typeof statusIcons.success> = {
  draft: statusIcons.idle,
  queued: statusIcons.partial,
  running: statusIcons.running,
  completed: statusIcons.success,
  failed: statusIcons.error,
};

interface StatusBadgeProps {
  status: AgentStatus | CampaignStatus;
  type?: "agent" | "campaign";
  className?: string;
}

export function StatusBadge({
  status,
  type = "agent",
  className,
}: StatusBadgeProps) {
  if (type === "campaign") {
    const s = status as CampaignStatus;
    return (
      <StatusPill
        label={campaignLabels[s]}
        icon={campaignIcons[s]}
        tone={campaignTones[s]}
        spinIcon={s === "running"}
        className={cn(className)}
      />
    );
  }

  const s = status as AgentStatus;
  const icon =
    s === "completed"
      ? statusIcons.success
      : s === "error"
        ? statusIcons.error
        : s === "running"
          ? statusIcons.running
          : statusIcons.idle;

  return (
    <StatusPill
      label={agentLabels[s]}
      icon={icon}
      tone={agentTones[s]}
      spinIcon={s === "running"}
      className={cn(className)}
    />
  );
}

import { historyStatusLabels } from "@/lib/history-utils";
import type { HistoryRunStatus } from "@/lib/types";
import { StatusPill, statusIcons } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";

const tones: Record<
  HistoryRunStatus,
  "primary" | "success" | "warning" | "error"
> = {
  success: "success",
  running: "primary",
  error: "error",
  partial: "warning",
};

interface HistoryStatusBadgeProps {
  status: HistoryRunStatus;
  className?: string;
}

export function HistoryStatusBadge({ status, className }: HistoryStatusBadgeProps) {
  return (
    <StatusPill
      label={historyStatusLabels[status]}
      icon={statusIcons[status]}
      tone={tones[status]}
      spinIcon={status === "running"}
      className={cn(className)}
    />
  );
}

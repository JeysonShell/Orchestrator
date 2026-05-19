import type { ApiRunStatus } from "@/lib/api-types";
import { StatusPill, statusIcons } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";

const labels: Record<ApiRunStatus, string> = {
  idle: "Ожидание",
  running: "Выполняется",
  success: "Успешно",
  error: "Ошибка",
  partial: "Частично готово",
};

const tones: Record<
  ApiRunStatus,
  "neutral" | "primary" | "success" | "warning" | "error"
> = {
  idle: "neutral",
  running: "primary",
  success: "success",
  error: "error",
  partial: "warning",
};

interface RunStatusBadgeProps {
  status: ApiRunStatus;
  className?: string;
}

export function RunStatusBadge({ status, className }: RunStatusBadgeProps) {
  const Icon = statusIcons[status === "partial" ? "partial" : status];
  return (
    <StatusPill
      label={labels[status]}
      icon={Icon}
      tone={tones[status]}
      spinIcon={status === "running"}
      className={cn(className)}
    />
  );
}

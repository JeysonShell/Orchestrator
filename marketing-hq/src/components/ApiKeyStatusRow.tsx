import { CheckCircle2, XCircle } from "lucide-react";
import type { ApiKeySetting } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusConfig = {
  connected: {
    label: "Подключен",
    className: "bg-success/10 text-success ring-success/20",
    icon: CheckCircle2,
  },
  not_found: {
    label: "Не найден",
    className: "bg-surface-alt text-text-secondary ring-1 ring-border",
    icon: XCircle,
  },
} as const;

interface ApiKeyStatusRowProps {
  apiKey: ApiKeySetting;
}

export function ApiKeyStatusRow({ apiKey }: ApiKeyStatusRowProps) {
  const config = statusConfig[apiKey.status];
  const Icon = config.icon;

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text-primary">{apiKey.label}</p>
        {apiKey.description ? (
          <p className="mt-0.5 text-xs text-text-secondary">
            {apiKey.description}
          </p>
        ) : null}
      </div>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
          config.className,
        )}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {config.label}
      </span>
    </div>
  );
}

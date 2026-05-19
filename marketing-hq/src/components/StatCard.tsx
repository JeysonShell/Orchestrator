import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  trend?: { value: string; positive?: boolean };
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  className,
}: StatCardProps) {
  return (
    <article
      className={cn(
        "rounded-xl border border-border bg-surface p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <p className="text-sm text-text-secondary">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-text-primary">
            {value}
          </p>
        </div>
        {Icon ? (
          <div className="rounded-lg bg-surface-alt p-2.5 text-primary">
            <Icon className="h-4 w-4" aria-hidden />
          </div>
        ) : null}
      </div>
      {(hint || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend ? (
            <span
              className={cn(
                "font-medium",
                trend.positive ? "text-success" : "text-text-secondary",
              )}
            >
              {trend.value}
            </span>
          ) : null}
          {hint ? <span className="text-text-secondary">{hint}</span> : null}
        </div>
      )}
    </article>
  );
}

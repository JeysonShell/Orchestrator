import {
  Handshake,
  Megaphone,
  Palette,
  Search,
  type LucideIcon,
} from "lucide-react";
import { AGENT_OPTIONS } from "@/lib/agent-options";
import { agentAccentBg, agentAccentColors } from "@/lib/agent-theme";
import type { ApiAgentStep } from "@/lib/api-types";
import { cn } from "@/lib/utils";

const iconMap: Record<ApiAgentStep, LucideIcon> = {
  seo: Search,
  design: Palette,
  smm: Megaphone,
  sales: Handshake,
};

interface AgentSelectorProps {
  value: ApiAgentStep[];
  onChange: (agents: ApiAgentStep[]) => void;
  error?: string;
  disabled?: boolean;
}

export function AgentSelector({
  value,
  onChange,
  error,
  disabled = false,
}: AgentSelectorProps) {
  const toggle = (id: ApiAgentStep) => {
    if (disabled) return;
    if (value.includes(id)) {
      if (value.length <= 1) return;
      onChange(value.filter((a) => a !== id));
    } else {
      onChange([...value, id]);
    }
  };

  const selectAll = () => {
    if (!disabled) onChange(AGENT_OPTIONS.map((a) => a.id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-text-primary">Команда для запуска</p>
        <button
          type="button"
          disabled={disabled || value.length === AGENT_OPTIONS.length}
          onClick={selectAll}
          className="text-xs font-medium text-primary hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          Выбрать всех
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {AGENT_OPTIONS.map((option) => {
          const selected = value.includes(option.id);
          const Icon = iconMap[option.id];
          const accent = agentAccentColors[option.accent];

          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => toggle(option.id)}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                selected
                  ? "border-primary bg-primary/5 ring-1 ring-primary/25"
                  : "border-border bg-surface hover:border-border/80 hover:bg-surface-alt/50",
                disabled && "opacity-60",
              )}
            >
              <div
                className={cn(
                  "rounded-lg p-2 shrink-0",
                  agentAccentBg[option.accent],
                )}
                style={{ color: accent }}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-text-primary">
                  {option.label}
                </p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {option.description}
                </p>
              </div>
              <span
                className={cn(
                  "mt-1 h-4 w-4 shrink-0 rounded border",
                  selected
                    ? "border-primary bg-primary"
                    : "border-border bg-surface",
                )}
                aria-hidden
              >
                {selected ? (
                  <svg viewBox="0 0 16 16" className="h-full w-full text-primary-foreground">
                    <path
                      fill="currentColor"
                      d="M12.2 4.2 6.5 9.9 3.8 7.2l-1.1 1.1L6.5 12.1l6.8-6.8z"
                    />
                  </svg>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-text-secondary">
        Минимум один агент. SMM и продажи используют результаты предыдущих
        этапов, если они тоже выбраны.
      </p>

      {error ? (
        <p className="text-xs text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

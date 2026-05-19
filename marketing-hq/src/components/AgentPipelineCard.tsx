import {
  CheckCircle2,
  Circle,
  Handshake,
  Loader2,
  Megaphone,
  Palette,
  Search,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { agentAccentBg, agentAccentColors } from "@/lib/agent-theme";
import type { Agent, AgentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap: Record<Agent["icon"], LucideIcon> = {
  palette: Palette,
  search: Search,
  megaphone: Megaphone,
  handshake: Handshake,
};

const statusLabels: Record<AgentStatus, string> = {
  idle: "Ожидает",
  running: "В работе",
  completed: "Готово",
  error: "Ошибка",
};

interface AgentPipelineCardProps {
  agent: Agent;
  isCurrent?: boolean;
  runStatus?: "running" | "success" | "error" | "partial" | "idle";
}

export function AgentPipelineCard({
  agent,
  isCurrent = false,
}: AgentPipelineCardProps) {
  const Icon = iconMap[agent.icon];
  const accentColor = agentAccentColors[agent.accent];

  const StatusIcon =
    agent.status === "completed"
      ? CheckCircle2
      : agent.status === "error"
        ? XCircle
        : agent.status === "running"
          ? Loader2
          : Circle;

  return (
    <article
      className={cn(
        "rounded-xl border bg-surface p-4 transition-colors",
        isCurrent && agent.status === "running"
          ? "border-primary ring-2 ring-primary/20"
          : agent.status === "error"
            ? "border-error/40 bg-error/5"
            : agent.status === "completed"
              ? "border-success/30"
              : "border-border",
      )}
    >
      <div className="flex gap-3">
        <div
          className="mt-0.5 h-full w-1 shrink-0 rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden
        />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-start gap-2.5">
              <div
                className={cn(
                  "rounded-lg p-2 shrink-0",
                  agentAccentBg[agent.accent],
                )}
                style={{ color: accentColor }}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-text-primary">
                  {agent.name}
                </h3>
                <p className="mt-0.5 line-clamp-2 text-xs text-text-secondary">
                  {agent.specialty}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
                agent.status === "running" && "bg-primary/10 text-primary",
                agent.status === "completed" && "bg-success/10 text-success",
                agent.status === "error" && "bg-error/10 text-error",
                agent.status === "idle" && "bg-surface-alt text-text-secondary",
              )}
            >
              <StatusIcon
                className={cn(
                  "h-3 w-3",
                  agent.status === "running" && "animate-spin",
                )}
                aria-hidden
              />
              {statusLabels[agent.status]}
            </span>
          </div>
          {agent.status === "running" || agent.status === "completed" ? (
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${agent.progress}%` }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

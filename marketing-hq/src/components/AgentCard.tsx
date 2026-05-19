import {
  Handshake,
  Megaphone,
  Palette,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ProgressBar";
import { StatusBadge } from "@/components/StatusBadge";
import { agentAccentBg, agentAccentColors } from "@/lib/agent-theme";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap: Record<Agent["icon"], LucideIcon> = {
  palette: Palette,
  search: Search,
  megaphone: Megaphone,
  handshake: Handshake,
};

interface AgentCardProps {
  agent: Agent;
  variant?: "overview" | "detailed";
  className?: string;
}

export function AgentCard({
  agent,
  variant = "overview",
  className,
}: AgentCardProps) {
  const Icon = iconMap[agent.icon];
  const accentColor = agentAccentColors[agent.accent];

  if (variant === "overview") {
    return (
      <Card
        className={cn(
          "border-border bg-surface shadow-none transition-colors hover:border-border/80",
          className,
        )}
      >
        <CardContent className="flex gap-4 p-5">
          <div
            className="mt-0.5 h-10 w-1 shrink-0 rounded-full"
            style={{ backgroundColor: accentColor }}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "rounded-lg p-2.5",
                  agentAccentBg[agent.accent],
                )}
                style={{ color: accentColor }}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm font-semibold">
                  {agent.name}
                </CardTitle>
                <p className="mt-1 text-sm leading-snug text-text-secondary">
                  {agent.specialty}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "border-border bg-surface shadow-none",
        className,
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
        <div className="flex items-start gap-3">
          <div
            className="mt-0.5 h-10 w-1 shrink-0 rounded-full"
            style={{ backgroundColor: accentColor }}
            aria-hidden
          />
          <div className="flex items-start gap-3">
            <div
              className={cn("rounded-lg p-2.5", agentAccentBg[agent.accent])}
              style={{ color: accentColor }}
            >
              <Icon className="h-4 w-4" aria-hidden />
            </div>
            <div>
              <CardTitle className="text-sm">{agent.name}</CardTitle>
              <p className="mt-0.5 text-xs text-text-secondary">
                {agent.specialty}
              </p>
            </div>
          </div>
        </div>
        <StatusBadge status={agent.status} />
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <ProgressBar value={agent.progress} label="Прогресс задачи" />
        <p className="text-xs text-text-secondary">
          Выполнено задач:{" "}
          <span className="font-medium text-text-primary">
            {agent.tasksCompleted}
          </span>
        </p>
      </CardContent>
    </Card>
  );
}

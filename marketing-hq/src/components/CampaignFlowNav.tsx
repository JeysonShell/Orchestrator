import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type CampaignFlowStep = "home" | "campaign" | "run" | "results";

interface CampaignFlowNavProps {
  activeStep: CampaignFlowStep;
  runId?: string;
  className?: string;
}

const steps: { id: CampaignFlowStep; label: string }[] = [
  { id: "home", label: "Главная" },
  { id: "campaign", label: "Новая кампания" },
  { id: "run", label: "Выполнение" },
  { id: "results", label: "Результаты" },
];

function stepPath(step: CampaignFlowStep, runId?: string): string | null {
  switch (step) {
    case "home":
      return "/";
    case "campaign":
      return "/campaign/new";
    case "run":
      return runId ? `/runs/${runId}` : null;
    case "results":
      return runId ? `/runs/${runId}/results` : null;
    default:
      return null;
  }
}

function stepIndex(step: CampaignFlowStep): number {
  return steps.findIndex((s) => s.id === step);
}

export function CampaignFlowNav({
  activeStep,
  runId,
  className,
}: CampaignFlowNavProps) {
  const activeIndex = stepIndex(activeStep);

  return (
    <nav
      aria-label="Этапы кампании"
      className={cn(
        "flex flex-wrap items-center gap-1 text-xs md:text-sm",
        className,
      )}
    >
      {steps.map((step, index) => {
        const path = stepPath(step.id, runId);
        const isActive = step.id === activeStep;
        const isPast = index < activeIndex;
        const isFuture = index > activeIndex;
        const isClickable = Boolean(path) && !isFuture && !isActive;

        const content = (
          <span
            className={cn(
              "rounded-md px-2 py-1 font-medium transition-colors",
              isActive && "bg-primary/10 text-primary",
              isPast && !isActive && "text-text-secondary",
              isFuture && "text-text-secondary/50",
              isClickable &&
                "hover:bg-surface-alt hover:text-text-primary cursor-pointer",
            )}
          >
            {step.label}
          </span>
        );

        return (
          <span key={step.id} className="flex items-center gap-1">
            {index > 0 ? (
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-border"
                aria-hidden
              />
            ) : null}
            {isClickable && path ? (
              <Link to={path} className="no-underline">
                {content}
              </Link>
            ) : (
              content
            )}
          </span>
        );
      })}
    </nav>
  );
}

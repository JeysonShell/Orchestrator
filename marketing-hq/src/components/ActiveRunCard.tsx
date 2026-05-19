import { ArrowRight, Radio } from "lucide-react";
import { Link } from "react-router-dom";
import { EventTitle } from "@/components/EventTitle";
import { ProgressBar } from "@/components/ProgressBar";
import { RunStatusBadge } from "@/components/RunStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ActiveRun } from "@/lib/types";

interface ActiveRunCardProps {
  run: ActiveRun;
}

export function ActiveRunCard({ run }: ActiveRunCardProps) {
  return (
    <Card className="border-primary/20 bg-surface shadow-none">
      <CardHeader className="flex flex-col gap-4 pb-0 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-primary">
            <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden />
            Активный запуск
          </div>
          <EventTitle as="h2">{run.eventName}</EventTitle>
          <p className="text-sm text-text-secondary break-words">{run.niche}</p>
        </div>
        <RunStatusBadge status="running" />
      </CardHeader>
      <CardContent className="space-y-5 pt-5">
        <div className="rounded-lg border border-border bg-surface-alt px-4 py-3">
          <p className="text-xs font-medium text-text-secondary">
            Текущий шаг
          </p>
          <p className="mt-1 text-sm text-text-primary">{run.currentStep}</p>
        </div>
        <ProgressBar value={run.progress} label="Общий прогресс" />
        <Button asChild className="w-full md:w-auto">
          <Link to={`/runs/${run.id}`}>
            Открыть выполнение
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

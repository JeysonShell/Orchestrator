import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Radio } from "lucide-react";
import { AgentPipelineCard } from "@/components/AgentPipelineCard";
import { CampaignFlowNav } from "@/components/CampaignFlowNav";
import { ErrorState } from "@/components/ErrorState";
import { EventTitle } from "@/components/EventTitle";
import { LiveLogPanel } from "@/components/LiveLogPanel";
import { ProgressBar } from "@/components/ProgressBar";
import { RunOutcomeBanner } from "@/components/RunOutcomeBanner";
import { RunStatusBadge } from "@/components/RunStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { fetchRunLogs, fetchRunResults } from "@/lib/api";
import { AGENT_OPTIONS } from "@/lib/agent-options";
import { mapRunDetailToView } from "@/lib/mappers";
import { useRunQuery } from "@/hooks/use-run-query";
import type { ApiRunStatus } from "@/lib/api-types";

const STEP_LABELS: Record<string, string> = {
  seo: "SEO: сбор ключевых слов и анализ конкурентов",
  design: "Дизайн: концепты баннеров",
  smm: "SMM: подготовка контент-плана",
  sales: "Продажи: поиск площадок для анонсов",
};

const AGENT_STEP_ID: Record<string, string> = {
  designer: "design",
  seo: "seo",
  smm: "smm",
  sales: "sales",
};

export function RunPage() {
  const { id } = useParams<{ id: string }>();

  const runQuery = useRunQuery(id);
  const logsQuery = useQuery({
    queryKey: ["run-logs", id],
    queryFn: () => fetchRunLogs(id!),
    enabled: Boolean(id),
    refetchInterval: () =>
      runQuery.data?.status === "running" ? 2500 : false,
  });

  const resultsProbe = useQuery({
    queryKey: ["run-results-probe", id],
    queryFn: () => fetchRunResults(id!),
    enabled: Boolean(id),
    retry: false,
  });

  const hasAnyResult =
    resultsProbe.data?.artifacts.some((a) => a.markdown) ?? false;

  if (!id) {
    return (
      <ErrorState
        title="Некорректная ссылка"
        message="Не указан идентификатор запуска."
        action={
          <Button asChild variant="outline">
            <Link to="/">На главную</Link>
          </Button>
        }
      />
    );
  }

  if (runQuery.isError) {
    const message =
      runQuery.error instanceof ApiError
        ? runQuery.error.message
        : "Не удалось загрузить статус запуска.";
    return (
      <ErrorState
        message={message}
        onRetry={() => void runQuery.refetch()}
        action={
          <Button asChild variant="outline">
            <Link to="/campaign/new">Новая кампания</Link>
          </Button>
        }
      />
    );
  }

  if (runQuery.isLoading || !runQuery.data) {
    return (
      <div className="mx-auto max-w-4xl space-y-8 px-0 md:px-0">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-full max-w-2xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  const apiRun = runQuery.data;
  const run = mapRunDetailToView(apiRun);
  const status = apiRun.status as ApiRunStatus;
  const isRunning = status === "running";
  const isQueued = status === "idle";
  const showLiveUi = isRunning || isQueued;
  const currentStepKey = apiRun.current_step;
  const currentStepLabel = currentStepKey
    ? STEP_LABELS[currentStepKey] ?? run.currentStep
    : run.currentStep;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>
      </Button>

      <CampaignFlowNav activeStep="run" runId={id} className="pb-2" />

      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-primary">
          <Radio
            className={
              showLiveUi ? "h-3.5 w-3.5 animate-pulse" : "h-3.5 w-3.5"
            }
            aria-hidden
          />
          {isRunning
            ? "Выполнение кампании"
            : isQueued
              ? "Подготовка запуска"
              : "Кампания"}
        </div>
        <EventTitle as="h1">{run.eventName}</EventTitle>
        {run.projectUrl ? (
          <a
            href={run.projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{run.projectUrl}</span>
          </a>
        ) : null}
        <p className="text-sm text-text-secondary break-words">{run.niche}</p>
        {run.selectedAgents.length > 0 ? (
          <p className="text-xs text-text-secondary">
            Команда:{" "}
            {run.selectedAgents
              .map(
                (id) =>
                  AGENT_OPTIONS.find((o) => o.id === id)?.label ?? id,
              )
              .join(" · ")}
          </p>
        ) : null}
      </header>

      <RunOutcomeBanner
        status={status}
        runId={run.id}
        errorMessage={run.errorMessage}
        failedStep={run.failedStep}
        hasPartialResults={hasAnyResult}
      />

      <Card className="border-border shadow-none">
        <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
          <CardTitle className="text-base">Прогресс</CardTitle>
          <RunStatusBadge status={status} />
        </CardHeader>
        <CardContent className="space-y-5">
          {showLiveUi ? (
            <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
              <p className="text-xs font-medium text-primary">
                {isQueued ? "Статус" : "Текущий шаг"}
              </p>
              <p className="mt-1 text-sm text-text-primary">
                {isQueued
                  ? "Ожидание старта — агенты скоро начнут работу по очереди."
                  : currentStepLabel}
              </p>
            </div>
          ) : (
            <p className="text-sm text-text-secondary">{currentStepLabel}</p>
          )}
          <ProgressBar
            value={run.progress}
            label="Общий прогресс"
            showValue
          />
          {isRunning && run.progress < 100 ? (
            <p className="text-xs text-text-secondary">
              Следующие агенты в статусе «Ожидает» начнут работу по очереди.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {run.eventDescription ? (
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Бриф</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm leading-relaxed text-text-secondary break-words">
              {run.eventDescription}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <LiveLogPanel
        logs={logsQuery.data ?? []}
        isLive={showLiveUi}
      />

      <section className="space-y-4" aria-label="Команда агентов">
        <h2 className="text-lg font-semibold text-text-primary">
          AI-команда
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {run.agents.map((agent) => {
            const stepId = AGENT_STEP_ID[agent.id] ?? agent.id;
            return (
              <AgentPipelineCard
                key={agent.id}
                agent={agent}
                isCurrent={currentStepKey === stepId}
                runStatus={status}
              />
            );
          })}
        </div>
      </section>

      {isRunning && hasAnyResult ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-alt px-4 py-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-text-secondary">
            Часть результатов уже доступна, пока выполнение продолжается.
          </p>
          <Button asChild size="sm" variant="outline" className="w-full md:w-auto">
            <Link to={`/runs/${run.id}/results`}>Предпросмотр результатов</Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

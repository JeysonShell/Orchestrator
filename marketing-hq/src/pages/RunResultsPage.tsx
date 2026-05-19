import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ErrorState } from "@/components/ErrorState";
import { CampaignFlowNav } from "@/components/CampaignFlowNav";
import { EventTitle } from "@/components/EventTitle";
import { ResultTabPanel } from "@/components/ResultTabPanel";
import { RunOutcomeBanner } from "@/components/RunOutcomeBanner";
import { RunStatusBadge } from "@/components/RunStatusBadge";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { fetchRunResults } from "@/lib/api";
import { useRunQuery } from "@/hooks/use-run-query";
import type { ApiRunStatus } from "@/lib/api-types";
import type { ResultTabId } from "@/lib/types";

export function RunResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<ResultTabId>("seo");

  const runQuery = useRunQuery(id);

  const resultsQuery = useQuery({
    queryKey: ["run-results", id],
    queryFn: () => fetchRunResults(id!),
    enabled: Boolean(id),
    refetchInterval: () =>
      runQuery.data?.status === "running" ? 2500 : false,
  });

  const tabs: TabItem[] = useMemo(
    () =>
      resultsQuery.data?.artifacts.map((a) => ({
        id: a.tabId,
        label: a.label,
        ready: Boolean(a.markdown?.trim()),
      })) ?? [],
    [resultsQuery.data],
  );

  useEffect(() => {
    if (tabs.length > 0 && !tabs.some((t) => t.id === activeTab)) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  const activeArtifact = resultsQuery.data?.artifacts.find(
    (a) => a.tabId === activeTab,
  );

  const runStatus = runQuery.data?.status as ApiRunStatus | undefined;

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

  if (runQuery.isError || resultsQuery.isError) {
    const error = runQuery.error ?? resultsQuery.error;
    const message =
      error instanceof ApiError
        ? error.message
        : "Не удалось загрузить результаты.";
    return (
      <ErrorState
        message={message}
        onRetry={() => {
          void runQuery.refetch();
          void resultsQuery.refetch();
        }}
      />
    );
  }

  const isLoading = runQuery.isLoading || resultsQuery.isLoading;

  if (!isLoading && runQuery.isFetched && !runQuery.data) {
    return (
      <ErrorState
        title="Запуск не найден"
        message="Создайте новую кампанию или вернитесь на главную."
        action={
          <Button asChild variant="outline">
            <Link to="/campaign/new">Новая кампания</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Button variant="ghost" size="sm" asChild>
        <Link to={`/runs/${id}`}>
          <ArrowLeft className="h-4 w-4" />
          К выполнению
        </Link>
      </Button>

      <CampaignFlowNav activeStep="results" runId={id} />

      <header className="space-y-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            Результаты кампании
          </h1>
          {runStatus ? <RunStatusBadge status={runStatus} /> : null}
        </div>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-6 w-full max-w-md" />
            <Skeleton className="h-4 w-48" />
          </div>
        ) : resultsQuery.data ? (
          <div className="space-y-1">
            <EventTitle as="h2">{resultsQuery.data.eventName}</EventTitle>
            <p className="text-sm text-text-secondary break-words">
              {resultsQuery.data.niche}
            </p>
          </div>
        ) : null}
      </header>

      {runStatus && runStatus !== "running" && runStatus !== "idle" ? (
        <RunOutcomeBanner
          status={runStatus}
          runId={id}
          errorMessage={runQuery.data?.error_message}
          failedStep={runQuery.data?.failed_step}
          hasPartialResults={tabs.some((t) => t.ready)}
        />
      ) : null}

      <Card className="border-border shadow-none">
        {isLoading ? (
          <CardContent className="space-y-4 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-64 w-full" />
          </CardContent>
        ) : resultsQuery.data ? (
          <>
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            <CardContent className="p-4 md:p-6">
              <div
                role="tabpanel"
                id={`panel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
              >
                {activeArtifact ? (
                  <ResultTabPanel
                    artifact={activeArtifact}
                    eventName={resultsQuery.data.eventName}
                    runStatus={runStatus}
                  />
                ) : null}
              </div>
            </CardContent>
          </>
        ) : null}
      </Card>
    </div>
  );
}

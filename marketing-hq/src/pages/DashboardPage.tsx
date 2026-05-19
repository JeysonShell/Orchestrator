import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Clock,
  Layers,
  PlayCircle,
  Radio,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ActiveRunCard } from "@/components/ActiveRunCard";
import { CampaignFlowNav } from "@/components/CampaignFlowNav";
import { AgentCard } from "@/components/AgentCard";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import {
  fetchActiveRun,
  fetchAgents,
  fetchDashboardStats,
} from "@/lib/api";

export function DashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardStats,
  });
  const agentsQuery = useQuery({
    queryKey: ["agents"],
    queryFn: fetchAgents,
  });
  const activeRunQuery = useQuery({
    queryKey: ["active-run"],
    queryFn: fetchActiveRun,
  });

  const isLoading =
    statsQuery.isLoading ||
    agentsQuery.isLoading ||
    activeRunQuery.isLoading;
  const isError =
    statsQuery.isError || agentsQuery.isError || activeRunQuery.isError;

  if (isError) {
    const err = statsQuery.error ?? agentsQuery.error ?? activeRunQuery.error;
    const message =
      err instanceof ApiError
        ? err.message
        : "Проверьте подключение к серверу оркестратора или повторите попытку позже.";
    return (
      <ErrorState
        message={message}
        onRetry={() => {
          void statsQuery.refetch();
          void agentsQuery.refetch();
          void activeRunQuery.refetch();
        }}
      />
    );
  }

  const stats = statsQuery.data;
  const activeRun = activeRunQuery.data;

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      {/* Header */}
      <header className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary">
            Маркетинг-Штаб
          </h1>
          <p className="text-base text-text-secondary">
            AI-команда для продвижения мероприятий
          </p>
        </div>
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link to="/campaign/new">Новая кампания</Link>
        </Button>
      </header>

      <CampaignFlowNav activeStep="home" />

      {/* KPI */}
      <section aria-label="Ключевые показатели">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[7.5rem] rounded-xl" />
            ))
          ) : stats ? (
            <>
              <StatCard
                label="Всего запусков"
                value={stats.totalRuns}
                icon={Layers}
                hint="за всё время"
              />
              <StatCard
                label="Последний статус"
                value={stats.lastStatus}
                icon={Activity}
              />
              <StatCard
                label="Активный запуск"
                value={stats.activeRunLabel ?? "—"}
                icon={Radio}
                hint={
                  stats.activeRunLabel ? "выполняется сейчас" : "нет в работе"
                }
              />
              <StatCard
                label="Среднее время"
                value={`${stats.avgCompletionMinutes} мин`}
                icon={Clock}
                hint="на кампанию"
              />
            </>
          ) : null}
        </div>
      </section>

      {/* Active run */}
      <section aria-label="Активный запуск" className="space-y-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Текущее выполнение
        </h2>
        {activeRunQuery.isLoading ? (
          <Skeleton className="h-56 rounded-xl" />
        ) : activeRun ? (
          <ActiveRunCard run={activeRun} />
        ) : (
          <EmptyState
            icon={PlayCircle}
            title="Сейчас нет активного запуска"
            description="Создайте кампанию — оркестратор распределит задачи между агентами."
            action={
              <Button asChild>
                <Link to="/campaign/new">Создать кампанию</Link>
              </Button>
            }
          />
        )}
      </section>

      {/* Agents */}
      <section aria-label="Команда агентов" className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Команда агентов
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Специалисты CrewAI для маркетинга мероприятий
          </p>
        </div>
        {agentsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {agentsQuery.data?.map((agent) => (
              <AgentCard key={agent.id} agent={agent} variant="overview" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

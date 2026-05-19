import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History as HistoryIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { HistoryRunCard } from "@/components/HistoryRunCard";
import { HistoryRunRow } from "@/components/HistoryRunRow";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api-client";
import { fetchRunHistory } from "@/lib/api";
import { historyFilterOptions } from "@/lib/history-utils";
import type { HistoryStatusFilter } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HistoryPage() {
  const [statusFilter, setStatusFilter] = useState<HistoryStatusFilter>("all");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["run-history"],
    queryFn: fetchRunHistory,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    if (statusFilter === "all") return data;
    return data.filter((item) => item.status === statusFilter);
  }, [data, statusFilter]);

  if (isError) {
    const message =
      error instanceof ApiError
        ? error.message
        : "Не удалось загрузить историю запусков.";
    return (
      <div className="mx-auto max-w-5xl space-y-8">
        <PageHeader title="История" description="Прошлые запуски AI-команды." />
        <ErrorState message={message} onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageHeader
        title="История"
        description="Прошлые запуски AI-команды: статусы, длительность и быстрый доступ к результатам."
      />

      <div className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div
          role="group"
          aria-label="Фильтр по статусу"
          className="flex min-w-max gap-2"
        >
          {historyFilterOptions.map((option) => {
            const active = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatusFilter(option.value)}
                className={cn(
                  "shrink-0 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-surface text-text-secondary hover:bg-surface-alt hover:text-text-primary",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="hidden h-12 rounded-xl md:block" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl md:h-14" />
          ))}
        </div>
      ) : !data?.length ? (
        <EmptyState
          icon={HistoryIcon}
          title="История пуста"
          description="Запустите первую кампанию — она появится в этом списке."
          action={
            <Button asChild>
              <Link to="/campaign/new">Создать кампанию</Link>
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="Нет запусков с таким статусом"
          description="Выберите другой фильтр или сбросьте на «Все»."
          action={
            <Button variant="outline" onClick={() => setStatusFilter("all")}>
              Показать все
            </Button>
          }
        />
      ) : (
        <>
          <div className="hidden md:block overflow-hidden rounded-xl border border-border bg-surface">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-surface-alt/60 text-xs font-medium uppercase tracking-wide text-text-secondary">
                  <th className="px-4 py-3">Дата</th>
                  <th className="px-4 py-3">Мероприятие</th>
                  <th className="px-4 py-3">Ниша</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3">Длительность</th>
                  <th className="px-4 py-3 text-right">
                    <span className="sr-only">Действие</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <HistoryRunRow key={item.id} item={item} />
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {filtered.map((item) => (
              <HistoryRunCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

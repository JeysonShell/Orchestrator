import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ExternalLink, KeyRound, Send } from "lucide-react";
import { ApiKeyStatusRow } from "@/components/ApiKeyStatusRow";
import { ErrorState } from "@/components/ErrorState";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { ApiError } from "@/lib/api-client";
import { fetchSettings, updateTelegramNotifications } from "@/lib/api";

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["settings"],
    queryFn: fetchSettings,
  });

  const [notificationsOn, setNotificationsOn] = useState<boolean | null>(null);
  const [patchError, setPatchError] = useState<string | null>(null);

  useEffect(() => {
    if (data && notificationsOn === null) {
      setNotificationsOn(data.telegramNotificationsEnabled);
    }
  }, [data, notificationsOn]);

  const telegramMutation = useMutation({
    mutationFn: updateTelegramNotifications,
    onSuccess: (settings) => {
      setNotificationsOn(settings.telegramNotificationsEnabled);
      setPatchError(null);
      queryClient.setQueryData(["settings"], settings);
    },
    onError: (err) => {
      setPatchError(
        err instanceof ApiError
          ? err.message
          : "Не удалось обновить настройки Telegram.",
      );
    },
  });

  const telegramKeys =
    data?.apiKeys.filter((k) => k.id.startsWith("telegram")) ?? [];
  const telegramReady =
    telegramKeys.length > 0 &&
    telegramKeys.every((k) => k.status === "connected");

  const enabled = notificationsOn ?? data?.telegramNotificationsEnabled ?? false;

  if (isError) {
    const message =
      error instanceof ApiError
        ? error.message
        : "Не удалось загрузить настройки.";
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        <PageHeader
          title="Настройки"
          description="Статус интеграций и уведомлений."
        />
        <ErrorState message={message} onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title="Настройки"
        description="Статус интеграций и уведомлений. Ключи читаются из .env на сервере — в интерфейсе значения не отображаются."
      />

      <Card className="border-border shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4 text-primary" aria-hidden />
            Интеграции
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))
          ) : (
            data?.apiKeys.map((key) => (
              <ApiKeyStatusRow key={key.id} apiKey={key} />
            ))
          )}
          <p className="pt-2 text-xs text-text-secondary">
            Добавьте переменные в{" "}
            <code className="rounded bg-surface-alt px-1 py-0.5 font-mono">
              ai-team/.env
            </code>{" "}
            и перезапустите сервер оркестратора.
          </p>
        </CardContent>
      </Card>

      <Card className="border-border shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Send className="h-4 w-4 text-primary" aria-hidden />
            Telegram уведомления
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <Skeleton className="h-20 rounded-lg" />
          ) : (
            <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-surface-alt/50 px-4 py-4">
              <div className="space-y-1 pr-4">
                <label
                  htmlFor="telegram-notifications"
                  className="text-sm font-medium text-text-primary"
                >
                  Включить уведомления
                </label>
                <p className="text-sm text-text-secondary">
                  Будем отправлять статус задач и сообщение о готовности
                  кампании.
                </p>
                {!telegramReady ? (
                  <p className="text-xs text-warning">
                    Сначала настройте бота и чат Telegram в файле .env на
                    сервере.
                  </p>
                ) : null}
                {patchError ? (
                  <p className="text-xs text-error">{patchError}</p>
                ) : null}
              </div>
              <Switch
                id="telegram-notifications"
                checked={enabled}
                disabled={!telegramReady || telegramMutation.isPending}
                onCheckedChange={(checked) => {
                  setNotificationsOn(checked);
                  telegramMutation.mutate(checked);
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-primary" aria-hidden />
            Документация
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pt-0">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-11 rounded-lg" />
            ))
          ) : (
            <ul className="divide-y divide-border">
              {data?.docs.map((doc) => (
                <li key={doc.id}>
                  <a
                    href={doc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-sm text-text-primary transition-colors hover:bg-surface-alt"
                  >
                    <span>{doc.label}</span>
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-text-secondary"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

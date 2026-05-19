import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Collapsible } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import type { ApiRunStatus } from "@/lib/api-types";
import { cn } from "@/lib/utils";

const STEP_NAMES: Record<string, string> = {
  seo: "SEO",
  design: "Дизайн",
  smm: "SMM",
  sales: "Продажи",
};

interface RunOutcomeBannerProps {
  status: ApiRunStatus;
  runId: string;
  errorMessage?: string | null;
  failedStep?: string | null;
  hasPartialResults?: boolean;
}

export function RunOutcomeBanner({
  status,
  runId,
  errorMessage,
  failedStep,
  hasPartialResults = false,
}: RunOutcomeBannerProps) {
  if (status === "running" || status === "idle") {
    return null;
  }

  if (status === "success") {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-success/25 bg-success/10 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden />
          <div>
            <p className="text-sm font-medium text-text-primary">
              Кампания успешно завершена
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              Все шаги выполнены. Итоговый отчёт и материалы доступны для
              просмотра.
            </p>
          </div>
        </div>
        <Button asChild className="w-full shrink-0 md:w-auto">
          <Link to={`/runs/${runId}/results`}>
            Открыть результаты
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  if (status === "partial") {
    return (
      <div className="space-y-3">
        <div className="flex flex-col gap-4 rounded-xl border border-warning/25 bg-warning/10 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-3">
            <AlertTriangle
              className="h-5 w-5 shrink-0 text-warning"
              aria-hidden
            />
            <div>
              <p className="text-sm font-medium text-text-primary">
                Частично готово
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                Часть материалов сформирована. Готовые файлы можно открыть в
                результатах.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" className="w-full md:w-auto">
            <Link to={`/runs/${runId}/results`}>
              Открыть готовые результаты
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        {errorMessage ? (
          <Collapsible title="Технические детали">
            <TechnicalDetails
              message={errorMessage}
              failedStep={failedStep}
            />
          </Collapsible>
        ) : null}
      </div>
    );
  }

  if (status === "error") {
    const stepLabel = failedStep ? STEP_NAMES[failedStep] : null;
    return (
      <div className="space-y-3">
        <div
          className={cn(
            "rounded-xl border border-error/25 bg-error/5 px-4 py-4",
          )}
        >
          <div className="flex gap-3">
            <XCircle className="h-5 w-5 shrink-0 text-error" aria-hidden />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-medium text-text-primary">
                {stepLabel
                  ? `Ошибка на этапе «${stepLabel}»`
                  : "Выполнение прервано"}
              </p>
              <p className="text-sm text-text-secondary">
                {errorMessage
                  ? userFriendlyError(errorMessage)
                  : "Проверьте журнал выполнения и настройки API-ключей в разделе «Настройки»."}
              </p>
              {hasPartialResults ? (
                <Button asChild variant="outline" size="sm" className="mt-2">
                  <Link to={`/runs/${runId}/results`}>
                    Посмотреть готовые файлы
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
        {errorMessage ? (
          <Collapsible title="Технические детали">
            <TechnicalDetails
              message={errorMessage}
              failedStep={failedStep}
            />
          </Collapsible>
        ) : null}
      </div>
    );
  }

  return null;
}

function userFriendlyError(message: string): string {
  if (message.includes("OPENAI") || message.includes("OpenAI")) {
    return "Не настроен или недействителен ключ OpenAI. Проверьте файл .env на сервере.";
  }
  if (message.includes("SERPER") || message.includes("Serper")) {
    return "Не настроен ключ Serper. Проверьте файл .env на сервере.";
  }
  if (message.includes("Missing required")) {
    return "На сервере не хватает обязательных переменных окружения.";
  }
  return "Произошла ошибка при выполнении crew. Подробности — в блоке ниже.";
}

function TechnicalDetails({
  message,
  failedStep,
}: {
  message: string;
  failedStep?: string | null;
}) {
  return (
    <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono text-xs text-text-secondary">
      {failedStep ? `Этап: ${failedStep}\n\n` : ""}
      {message}
    </pre>
  );
}

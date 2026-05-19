import { FileText, Loader2 } from "lucide-react";
import { DesignPreview } from "@/components/DesignPreview";
import { EmptyState } from "@/components/EmptyState";
import { MarkdownViewer } from "@/components/MarkdownViewer";
import { ResultActions } from "@/components/ResultActions";
import type { ResultArtifact } from "@/lib/types";

interface ResultTabPanelProps {
  artifact: ResultArtifact;
  eventName: string;
  runStatus?: "running" | "success" | "error" | "partial" | "idle";
}

export function ResultTabPanel({
  artifact,
  eventName,
  runStatus,
}: ResultTabPanelProps) {
  const hasContent = Boolean(artifact.markdown?.trim());

  if (!hasContent) {
    const isRunning = runStatus === "running" || runStatus === "idle";
    return (
      <EmptyState
        icon={Loader2}
        title={
          isRunning ? "Результат ещё готовится" : "Результат недоступен"
        }
        description={
          isRunning
            ? "Агент завершает задачу. Страница обновится автоматически."
            : "Файл не был создан на этом этапе. Проверьте журнал выполнения."
        }
        className="py-12"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-2 text-sm text-text-secondary">
          <FileText className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate font-mono text-text-primary">
            {artifact.filename}
          </span>
        </div>
        <ResultActions
          filename={artifact.filename}
          content={artifact.markdown}
        />
      </div>

      {artifact.tabId === "design" && artifact.imageUrl ? (
        <DesignPreview
          imageUrl={artifact.imageUrl}
          alt={`Баннер: ${eventName}`}
        />
      ) : null}

      <MarkdownViewer content={artifact.markdown!} />
    </div>
  );
}

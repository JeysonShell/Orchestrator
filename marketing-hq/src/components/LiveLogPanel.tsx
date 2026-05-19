import { useEffect, useRef } from "react";
import { Radio } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApiLogEntry } from "@/lib/api-types";
import { cn } from "@/lib/utils";

interface LiveLogPanelProps {
  logs: ApiLogEntry[];
  isLive?: boolean;
}

const levelClass: Record<ApiLogEntry["level"], string> = {
  info: "text-text-primary",
  warning: "text-warning",
  error: "text-error",
};

export function LiveLogPanel({ logs, isLive = false }: LiveLogPanelProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLive && endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, isLive]);

  return (
    <Card className="border-border shadow-none">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">Журнал выполнения</CardTitle>
        {isLive ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <Radio className="h-3 w-3 animate-pulse" aria-hidden />
            Онлайн
          </span>
        ) : null}
      </CardHeader>
      <CardContent className="pt-0">
        {logs.length === 0 ? (
          <p className="py-6 text-center text-sm text-text-secondary">
            Записи появятся по ходу выполнения…
          </p>
        ) : (
          <div
            className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-border bg-surface-alt/50 p-3 md:max-h-64"
            role="log"
            aria-live={isLive ? "polite" : "off"}
          >
            {logs.map((entry, index) => (
              <div
                key={`${entry.timestamp}-${index}`}
                className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs"
              >
                <time
                  className="shrink-0 font-mono text-[10px] text-text-secondary"
                  dateTime={entry.timestamp}
                >
                  {new Date(entry.timestamp).toLocaleTimeString("ru-RU")}
                </time>
                <span className="shrink-0 uppercase text-text-secondary">
                  {entry.agent}
                </span>
                <span className={cn("min-w-0 break-words", levelClass[entry.level])}>
                  {entry.message}
                </span>
              </div>
            ))}
            <div ref={endRef} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

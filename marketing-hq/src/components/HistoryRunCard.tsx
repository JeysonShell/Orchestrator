import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HistoryStatusBadge } from "@/components/HistoryStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatHistoryDate, getRunOpenPath } from "@/lib/history-utils";
import type { HistoryRunItem } from "@/lib/types";

interface HistoryRunCardProps {
  item: HistoryRunItem;
}

export function HistoryRunCard({ item }: HistoryRunCardProps) {
  const openPath = getRunOpenPath(item);

  return (
    <Card className="border-border shadow-none">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p
              className="text-sm font-medium text-text-primary break-words line-clamp-2"
              title={item.eventName}
            >
              {item.eventName}
            </p>
            <p className="text-xs text-text-secondary break-words line-clamp-2">
              {item.niche}
            </p>
          </div>
          <HistoryStatusBadge status={item.status} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
          <span>{formatHistoryDate(item.createdAt)}</span>
          <span>·</span>
          <span>{item.duration}</span>
        </div>
        <Button variant="outline" size="sm" className="w-full" asChild>
          <Link to={openPath}>
            Открыть
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

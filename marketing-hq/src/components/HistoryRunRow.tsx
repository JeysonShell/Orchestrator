import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HistoryStatusBadge } from "@/components/HistoryStatusBadge";
import { Button } from "@/components/ui/button";
import { formatHistoryDate, getRunOpenPath } from "@/lib/history-utils";
import type { HistoryRunItem } from "@/lib/types";

interface HistoryRunRowProps {
  item: HistoryRunItem;
}

export function HistoryRunRow({ item }: HistoryRunRowProps) {
  const openPath = getRunOpenPath(item);

  return (
    <tr className="border-b border-border last:border-0 hover:bg-surface-alt/50">
      <td className="px-4 py-3.5 text-sm text-text-secondary whitespace-nowrap">
        {formatHistoryDate(item.createdAt)}
      </td>
      <td className="max-w-[12rem] px-4 py-3.5 text-sm font-medium text-text-primary md:max-w-xs lg:max-w-sm">
        <span
          className="line-clamp-2 break-words"
          title={item.eventName}
        >
          {item.eventName}
        </span>
      </td>
      <td className="px-4 py-3.5 text-sm text-text-secondary max-w-[12rem] truncate">
        {item.niche}
      </td>
      <td className="px-4 py-3.5">
        <HistoryStatusBadge status={item.status} />
      </td>
      <td className="px-4 py-3.5 text-sm text-text-secondary whitespace-nowrap">
        {item.duration}
      </td>
      <td className="px-4 py-3.5 text-right">
        <Button variant="outline" size="sm" asChild>
          <Link to={openPath}>
            Открыть
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </td>
    </tr>
  );
}

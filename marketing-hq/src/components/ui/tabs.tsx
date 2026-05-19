import { cn } from "@/lib/utils";
import type { ResultTabId } from "@/lib/types";

export interface TabItem {
  id: ResultTabId;
  label: string;
  ready?: boolean;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: ResultTabId;
  onChange: (id: ResultTabId) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div
      className={cn(
        "overflow-x-auto border-b border-border [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      <div
        role="tablist"
        aria-label="Результаты кампании"
        className="flex min-w-max gap-1 px-2 md:px-3"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative shrink-0 rounded-t-lg px-3 py-2.5 text-sm font-medium transition-colors md:px-4",
                isActive
                  ? "border-b-2 border-primary bg-primary/5 text-primary"
                  : "text-text-secondary hover:bg-surface-alt hover:text-text-primary",
              )}
            >
              <span className="flex items-center gap-1.5">
                {tab.label}
                {tab.ready === true ? (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-success"
                    title="Готово"
                  />
                ) : tab.ready === false ? (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-border"
                    title="Ожидает"
                  />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

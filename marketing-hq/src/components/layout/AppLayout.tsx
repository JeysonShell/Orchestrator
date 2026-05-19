import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useMediaQuery, TABLET_QUERY } from "@/hooks/use-media-query";

const pageTitles: Record<string, string> = {
  "/": "Главная",
  "/campaign/new": "Новая кампания",
  "/history": "История",
  "/settings": "Настройки",
};

export function AppLayout() {
  const location = useLocation();
  const isTablet = useMediaQuery(TABLET_QUERY);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const title = location.pathname.endsWith("/results")
    ? "Результаты"
    : location.pathname.startsWith("/runs/")
      ? "Выполнение"
      : (pageTitles[location.pathname] ?? "Маркетинг-Штаб");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={isTablet && !sidebarOpen}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

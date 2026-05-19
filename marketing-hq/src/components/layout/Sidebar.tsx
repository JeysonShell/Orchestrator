import { NavLink } from "react-router-dom";
import {
  History,
  LayoutDashboard,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Главная", icon: LayoutDashboard, end: true },
  { to: "/campaign/new", label: "Новая кампания", icon: PlusCircle },
  { to: "/history", label: "История", icon: History },
  { to: "/settings", label: "Настройки", icon: Settings },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed?: boolean;
}

export function Sidebar({ open, onClose, collapsed }: SidebarProps) {
  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Закрыть меню"
          className="fixed inset-0 z-40 bg-text-primary/20 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-surface transition-transform duration-200 ease-out md:static md:translate-x-0",
          collapsed ? "w-[4.5rem]" : "w-[var(--sidebar-width)]",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <div className={cn("flex items-center gap-2.5", collapsed && "justify-center w-full")}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              М
            </div>
            {!collapsed ? (
              <div>
                <p className="text-sm font-semibold leading-none">Маркетинг-Штаб</p>
                <p className="mt-0.5 text-[11px] text-text-secondary">
                  AI-оркестратор
                </p>
              </div>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onClose}
            aria-label="Закрыть боковую панель"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Separator />

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-text-secondary hover:bg-surface-alt hover:text-text-primary",
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {!collapsed ? <span>{label}</span> : null}
            </NavLink>
          ))}
        </nav>

        {!collapsed ? (
          <div className="border-t border-border p-4">
            <p className="text-xs text-text-secondary">
              Команда: 4 агента · CrewAI
            </p>
          </div>
        ) : null}
      </aside>
    </>
  );
}

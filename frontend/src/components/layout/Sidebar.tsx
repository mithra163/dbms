import {
  BookOpen,
  Bot,
  Database,
  LayoutDashboard,
  TerminalSquare,
  TrendingUp,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import type { NavItemId } from "@/types/navigation";
import { cn } from "@/utils/cn";
import { NAVIGATION_ITEMS } from "@/utils/navigation";

const NAV_ICONS: Record<NavItemId, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  learn: BookOpen,
  playground: TerminalSquare,
  "ai-teacher": Bot,
  progress: TrendingUp,
};

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800/90 bg-slate-950 transition-transform duration-200 lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/90 px-5">
          <NavLink
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-slate-100">
                SQLVision
              </span>
              <span className="block text-xs text-slate-400">
                DBMS Studio
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-900 hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
          {NAVIGATION_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === "/"}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-slate-900 text-cyan-300 ring-1 ring-slate-800"
                      : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100",
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/90 p-4">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <p className="font-mono text-xs font-medium text-cyan-400">
              DBMS &amp; SQL STUDIO
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Don&apos;t just learn SQL syntax. See how SQL works.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

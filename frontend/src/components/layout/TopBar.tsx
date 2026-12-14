import { Menu, RefreshCw } from "lucide-react";
import { useLocation } from "react-router-dom";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import type { HealthCheckState } from "@/hooks/useHealthCheck";
import { cn } from "@/utils/cn";
import { NAVIGATION_ITEMS } from "@/utils/navigation";

interface TopBarProps {
  onOpenMobile: () => void;
  health: HealthCheckState;
}

function getHealthBadge(health: HealthCheckState): {
  tone: BadgeTone;
  label: string;
} {
  switch (health.status) {
    case "loading":
      return { tone: "neutral", label: "Checking API..." };
    case "healthy":
      return {
        tone: "success",
        label: `API Online · ${health.data?.database.dialect ?? "sqlite"}`,
      };
    case "degraded":
      return { tone: "warning", label: "API Degraded" };
    case "error":
      return { tone: "danger", label: "Backend Offline" };
  }
}

export function TopBar({ onOpenMobile, health }: TopBarProps) {
  const { pathname } = useLocation();
  const currentNav =
    NAVIGATION_ITEMS.find((item) =>
      item.path === "/" ? pathname === "/" : pathname.startsWith(item.path),
    ) ?? NAVIGATION_ITEMS[0];

  const badge = getHealthBadge(health);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/90 bg-slate-950/90 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div>
          <h1 className="text-sm font-semibold text-slate-100 sm:text-base">
            {currentNav.label}
          </h1>
          <p className="hidden text-xs text-slate-400 sm:block">
            {currentNav.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <StatusBadge tone={badge.tone}>
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              health.status === "healthy" && "bg-emerald-400",
              health.status === "degraded" && "bg-amber-400",
              health.status === "error" && "bg-rose-400",
              health.status === "loading" && "bg-slate-400",
            )}
          />
          <span className="font-mono">{badge.label}</span>
        </StatusBadge>

        <button
          type="button"
          onClick={health.refresh}
          disabled={health.status === "loading"}
          title="Re-check backend health endpoint"
          aria-label="Refresh backend health check"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            className={cn(
              "h-3.5 w-3.5",
              health.status === "loading" && "animate-spin",
            )}
          />
        </button>
      </div>
    </header>
  );
}

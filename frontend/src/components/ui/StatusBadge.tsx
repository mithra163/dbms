import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type BadgeTone = "success" | "warning" | "danger" | "accent" | "neutral";

const TONE_STYLES: Record<BadgeTone, string> = {
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  danger: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  accent: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  neutral: "border-slate-700 bg-slate-800/80 text-slate-300",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = "neutral",
  children,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        TONE_STYLES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

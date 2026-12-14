import {
  CheckCircle2,
  CircleDot,
  HelpCircle,
  MinusCircle,
  Pencil,
  PlusCircle,
  Trash2,
} from "lucide-react";
import type { RowEvaluationStatus } from "@/types/visualizer";
import { cn } from "@/utils/cn";

export const ROW_STATUS_CONFIG: Record<
  RowEvaluationStatus,
  {
    rowClass: string;
    badgeClass: string;
    label: string;
    Icon: typeof CheckCircle2;
  }
> = {
  neutral: {
    rowClass: "bg-transparent",
    badgeClass: "border-slate-800 bg-slate-900 text-slate-400",
    label: "READY",
    Icon: CircleDot,
  },
  evaluating: {
    rowClass: "bg-cyan-500/10 ring-1 ring-inset ring-cyan-500/40",
    badgeClass: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
    label: "ACTIVE",
    Icon: CircleDot,
  },
  matched: {
    rowClass: "bg-emerald-500/10",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    label: "MATCH",
    Icon: CheckCircle2,
  },
  rejected: {
    rowClass: "bg-slate-950/80 opacity-50",
    badgeClass: "border-slate-700 bg-slate-900 text-slate-400",
    label: "SKIP",
    Icon: MinusCircle,
  },
  inserted: {
    rowClass: "bg-emerald-500/15",
    badgeClass: "border-emerald-500/40 bg-emerald-500/20 text-emerald-300",
    label: "ADDED",
    Icon: PlusCircle,
  },
  updated: {
    rowClass: "bg-amber-500/12",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    label: "UPDATED",
    Icon: Pencil,
  },
  deleted: {
    rowClass: "bg-rose-500/12 line-through decoration-rose-400/70",
    badgeClass: "border-rose-500/40 bg-rose-500/15 text-rose-300",
    label: "DELETED",
    Icon: Trash2,
  },
  unmatched_padded: {
    rowClass: "bg-sky-500/10",
    badgeClass: "border-sky-500/40 bg-sky-500/15 text-sky-300",
    label: "NULL PAD",
    Icon: HelpCircle,
  },
};

export function RowHighlight({ status }: { status: RowEvaluationStatus }) {
  const cfg = ROW_STATUS_CONFIG[status];
  const Icon = cfg.Icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
        cfg.badgeClass,
      )}
    >
      <Icon className="h-2.5 w-2.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

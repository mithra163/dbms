import { Code2, Info } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { LogicalStage } from "@/types/visualizer";

interface QueryDisplayProps {
  sqlQuery: string;
  activeStage: LogicalStage;
  dialectNote?: string;
}

export function QueryDisplay({
  sqlQuery,
  activeStage,
  dialectNote,
}: QueryDisplayProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <Code2 className="h-3.5 w-3.5 text-cyan-400" />
          <span>Executed SQL Statement</span>
        </div>
        <StatusBadge tone="accent">
          Active Stage: {activeStage}
        </StatusBadge>
      </div>

      <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-200 sm:text-sm">
        <code>{sqlQuery}</code>
      </pre>

      {dialectNote ? (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>{dialectNote}</span>
        </div>
      ) : null}
    </div>
  );
}

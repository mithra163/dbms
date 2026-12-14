import { AlertTriangle, Bot, Lightbulb } from "lucide-react";
import type { SqlErrorInfo } from "@/types/playground";

interface SqlErrorPanelProps {
  error: SqlErrorInfo;
  onAskAiExplainError?: () => void;
}

export function SqlErrorPanel({ error, onAskAiExplainError }: SqlErrorPanelProps) {
  return (
    <div className="space-y-3 rounded-xl border border-rose-500/35 bg-rose-500/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-rose-200">
          <AlertTriangle className="h-4 w-4 text-rose-400" />
          <span>SQL Error: {error.error_type.replace(/_/g, " ")}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {error.line ? (
            <span className="rounded bg-rose-950/70 px-2 py-0.5 font-mono text-xs text-rose-200">
              Line {error.line}
              {error.column ? `, Col ${error.column}` : ""}
            </span>
          ) : null}
          {onAskAiExplainError ? (
            <button
              type="button"
              onClick={onAskAiExplainError}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/25"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>Ask AI why this failed</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="rounded-lg border border-rose-500/25 bg-slate-950/90 p-3 font-mono text-xs text-rose-200">
        {error.message}
      </div>

      <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
        {error.explanation}
      </p>

      {error.hint ? (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span>
            <strong>Hint:</strong> {error.hint}
          </span>
        </div>
      ) : null}
    </div>
  );
}

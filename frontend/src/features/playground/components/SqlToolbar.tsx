import {
  BookMarked,
  Eraser,
  Play,
  RotateCcw,
  Wand2,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface SqlToolbarProps {
  onExecute: () => void;
  onFormat: () => void;
  onClear: () => void;
  onToggleExamples: () => void;
  onRequestReset: () => void;
  isExecuting: boolean;
  examplesOpen: boolean;
  inTransaction: boolean;
  sessionId: string;
}

export function SqlToolbar({
  onExecute,
  onFormat,
  onClear,
  onToggleExamples,
  onRequestReset,
  isExecuting,
  examplesOpen,
  inTransaction,
  sessionId,
}: SqlToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onExecute}
          disabled={isExecuting}
          title="Execute current SQL statement (Ctrl+Enter)"
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5" />
          <span>{isExecuting ? "Running..." : "Run SQL"}</span>
          <kbd className="hidden rounded bg-slate-950/20 px-1 py-0.5 font-mono text-[10px] sm:inline">
            Ctrl+Enter
          </kbd>
        </button>

        <button
          type="button"
          onClick={onFormat}
          title="Format SQL keywords onto readable lines"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
        >
          <Wand2 className="h-3.5 w-3.5 text-cyan-400" />
          <span>Format</span>
        </button>

        <button
          type="button"
          onClick={onClear}
          title="Clear SQL editor"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
        >
          <Eraser className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>

        <button
          type="button"
          onClick={onToggleExamples}
          aria-expanded={examplesOpen}
          title="Browse verified example queries"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
        >
          <BookMarked className="h-3.5 w-3.5 text-cyan-400" />
          <span>{examplesOpen ? "Hide Examples" : "Examples"}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {inTransaction ? (
          <StatusBadge tone="warning">OPEN TRANSACTION</StatusBadge>
        ) : null}

        <span
          title="Isolated in-memory SQLite session ID"
          className="hidden rounded-md border border-slate-800 bg-slate-950 px-2 py-1 font-mono text-[11px] text-slate-400 md:inline"
        >
          {sessionId}
        </span>

        <button
          type="button"
          onClick={onRequestReset}
          title="Restore the original University Database"
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset DB</span>
        </button>
      </div>
    </div>
  );
}

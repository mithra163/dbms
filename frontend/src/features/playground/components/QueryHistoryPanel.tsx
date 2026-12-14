import { CheckCircle2, FileCode2, Play, Trash2, XCircle } from "lucide-react";
import type { QueryHistoryItem } from "@/types/playground";

interface QueryHistoryPanelProps {
  history: QueryHistoryItem[];
  onLoadQuery: (sql: string) => void;
  onRerunQuery: (sql: string) => void;
  onClearHistory: () => void;
}

export function QueryHistoryPanel({
  history,
  onLoadQuery,
  onRerunQuery,
  onClearHistory,
}: QueryHistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
        No queries executed in this session yet. Run a SQL query to populate
        your session history (up to the latest 50 statements).
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-slate-400">
          Showing latest {history.length} queries in this session
        </p>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-300"
        >
          <Trash2 className="h-3 w-3" />
          <span>Clear History</span>
        </button>
      </div>

      <ul className="max-h-[340px] divide-y divide-slate-800/80 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/70">
        {history.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {item.success ? (
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    {item.statement_type}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-rose-400">
                    <XCircle className="h-3 w-3" />
                    FAILED
                  </span>
                )}
                <span className="font-mono text-slate-500">
                  {item.execution_time_ms.toFixed(2)} ms
                </span>
                <span className="font-mono text-slate-400">
                  {item.rows_returned > 0
                    ? `${item.rows_returned} returned`
                    : item.rows_affected > 0
                      ? `${item.rows_affected} affected`
                      : "0 rows"}
                </span>
                <span className="text-slate-500">
                  {new Date(item.executed_at).toLocaleTimeString()}
                </span>
              </div>

              <pre className="overflow-x-auto rounded border border-slate-800/80 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-200">
                <code>{item.query}</code>
              </pre>

              {item.error_summary ? (
                <p className="text-xs text-rose-300">{item.error_summary}</p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onLoadQuery(item.query)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-700 hover:text-white"
              >
                <FileCode2 className="h-3 w-3" />
                <span>Load</span>
              </button>
              <button
                type="button"
                onClick={() => onRerunQuery(item.query)}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
              >
                <Play className="h-3 w-3" />
                <span>Re-run</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

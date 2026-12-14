import { Clock, Database, Rows3 } from "lucide-react";
import type { PlaygroundExecuteResponse } from "@/types/playground";

interface ExecutionMetadataPanelProps {
  result: PlaygroundExecuteResponse | null;
}

export function ExecutionMetadataPanel({ result }: ExecutionMetadataPanelProps) {
  if (!result) {
    return null;
  }

  const rowMetric =
    result.columns.length > 0
      ? `${result.rows_returned} row(s) returned`
      : `${result.rows_affected} row(s) affected`;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-slate-800/80 bg-slate-950/70 px-3.5 py-2 font-mono text-xs text-slate-400">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-cyan-400" />
        <span>{result.execution_time_ms.toFixed(2)} ms</span>
      </span>

      <span className="inline-flex items-center gap-1.5">
        <Rows3 className="h-3.5 w-3.5 text-cyan-400" />
        <span>{rowMetric}</span>
      </span>

      <span className="inline-flex items-center gap-1.5">
        <Database className="h-3.5 w-3.5 text-cyan-400" />
        <span>
          Schema/Data:{" "}
          <strong className="text-slate-200">
            {result.database_changed ? "Modified" : "Read-only"}
          </strong>
        </span>
      </span>

      {result.session_reinitialized ? (
        <span className="text-amber-300">
          New in-memory session initialized
        </span>
      ) : null}
    </div>
  );
}

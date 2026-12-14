import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { PlaygroundExecuteResponse } from "@/types/playground";

interface QueryExecutionStatusProps {
  isExecuting: boolean;
  result: PlaygroundExecuteResponse | null;
  inspectingTableName: string | null;
}

export function QueryExecutionStatus({
  isExecuting,
  result,
  inspectingTableName,
}: QueryExecutionStatusProps) {
  if (isExecuting) {
    return (
      <StatusBadge tone="accent">
        <Loader2 className="h-3 w-3 animate-spin" />
        <span>Executing in SQLite...</span>
      </StatusBadge>
    );
  }

  if (inspectingTableName) {
    return (
      <StatusBadge tone="accent">
        Inspecting Table: {inspectingTableName}
      </StatusBadge>
    );
  }

  if (!result) {
    return <StatusBadge tone="neutral">Ready</StatusBadge>;
  }

  if (!result.success) {
    return (
      <StatusBadge tone="danger">
        <AlertCircle className="h-3 w-3" />
        <span>Execution Error ({result.statement_type})</span>
      </StatusBadge>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge tone="success">
        <CheckCircle2 className="h-3 w-3" />
        <span>Success · {result.statement_type}</span>
      </StatusBadge>
      {result.truncated ? (
        <StatusBadge tone="warning">Row Limit Reached (Capped)</StatusBadge>
      ) : null}
    </div>
  );
}

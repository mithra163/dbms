import { useEffect, useState } from "react";
import { ArrowRight, Bot, Film, History, Sparkles, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { getTopicById, getTopicPath } from "@/features/learning/data/curriculum";
import { ExecutionMetadataPanel } from "@/features/playground/components/ExecutionMetadataPanel";
import { QueryExecutionStatus } from "@/features/playground/components/QueryExecutionStatus";
import { QueryHistoryPanel } from "@/features/playground/components/QueryHistoryPanel";
import { ResultTable } from "@/features/playground/components/ResultTable";
import { SqlErrorPanel } from "@/features/playground/components/SqlErrorPanel";
import { SqlVisualizerWorkspace } from "@/features/visualizer";
import { isTopicVisualizable } from "@/features/visualizer/engine/traceGenerator";
import type {
  PlaygroundExecuteResponse,
  QueryHistoryItem,
  TableRowsResponse,
} from "@/types/playground";
import type { ExecutionTrace } from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface QueryResultPanelProps {
  isExecuting: boolean;
  isVisualizing?: boolean;
  result: PlaygroundExecuteResponse | null;
  liveTrace?: ExecutionTrace | null;
  animationFocusKey?: number;
  inspectedTable: TableRowsResponse | null;
  history: QueryHistoryItem[];
  linkedTopicId?: string;
  onLoadHistoryQuery: (sql: string) => void;
  onRerunHistoryQuery: (sql: string) => void;
  onClearHistory: () => void;
  onVisualizeQuery?: () => void;
  onAskAiExplainQuery?: () => void;
  onAskAiExplainError?: (sqliteError: string) => void;
}

export function QueryResultPanel({
  isExecuting,
  isVisualizing = false,
  result,
  liveTrace,
  animationFocusKey = 0,
  inspectedTable,
  history,
  linkedTopicId,
  onLoadHistoryQuery,
  onRerunHistoryQuery,
  onClearHistory,
  onVisualizeQuery,
  onAskAiExplainQuery,
  onAskAiExplainError,
}: QueryResultPanelProps) {
  const [activeTab, setActiveTab] = useState<"results" | "animation" | "history">(
    "results",
  );

  useEffect(() => {
    if (animationFocusKey > 0) {
      setActiveTab("animation");
    }
  }, [animationFocusKey]);

  const activeTrace = liveTrace ?? result?.trace ?? null;
  const resolvedLinkedTopic = linkedTopicId ? getTopicById(linkedTopicId) : undefined;
  const hasVisualizer = linkedTopicId ? isTopicVisualizable(linkedTopicId) : false;

  return (
    <Card className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("results")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              activeTab === "results"
                ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
            )}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Execution Output</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("animation");
              if (!activeTrace && onVisualizeQuery) {
                onVisualizeQuery();
              }
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              activeTab === "animation"
                ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
            )}
          >
            <Film className="h-3.5 w-3.5" />
            <span>
              Query Animation{activeTrace ? ` (${activeTrace.steps.length})` : ""}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              activeTab === "history"
                ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
            )}
          >
            <History className="h-3.5 w-3.5" />
            <span>History ({history.length})</span>
          </button>
        </div>

        <QueryExecutionStatus
          isExecuting={isExecuting}
          result={result}
          inspectingTableName={inspectedTable?.table_name ?? null}
        />
      </div>

      {activeTab === "animation" ? (
        isVisualizing ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center text-xs text-slate-300">
            Tracing your SQL query against your live session database...
          </div>
        ) : activeTrace ? (
          <SqlVisualizerWorkspace
            topicId="live-playground"
            lessonExecutionSteps={[]}
            externalTrace={activeTrace}
            titleOverride="Live Animation of Your SQL Query"
          />
        ) : (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center space-y-3">
            <Film className="mx-auto h-6 w-6 text-cyan-400" />
            <p className="text-sm font-medium text-slate-200">
              Watch how your SQL transforms your tables
            </p>
            <p className="mx-auto max-w-md text-xs text-slate-400">
              Execute any query with Run SQL or click Preview Animation below to
              generate a real-data visual trace on your session tables.
            </p>
            {onVisualizeQuery ? (
              <button
                type="button"
                onClick={onVisualizeQuery}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                <Film className="h-3.5 w-3.5" />
                <span>Animate Current SQL</span>
              </button>
            ) : null}
          </div>
        )
      ) : activeTab === "history" ? (
        <QueryHistoryPanel
          history={history}
          onLoadQuery={(sql) => {
            onLoadHistoryQuery(sql);
          }}
          onRerunQuery={(sql) => {
            setActiveTab("results");
            onRerunHistoryQuery(sql);
          }}
          onClearHistory={onClearHistory}
        />
      ) : inspectedTable ? (
        <div className="space-y-3">
          <p className="font-mono text-xs text-slate-400">
            Showing {inspectedTable.rows.length} of {inspectedTable.total_rows}{" "}
            row(s) in <strong className="text-slate-200">{inspectedTable.table_name}</strong>
          </p>
          <ResultTable
            columns={inspectedTable.columns}
            rows={inspectedTable.rows}
            emptyMessage={`Table '${inspectedTable.table_name}' currently has 0 rows.`}
          />
        </div>
      ) : !result ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center">
          <p className="text-sm font-medium text-slate-300">
            Write a SQL query above and click Run SQL (or press Ctrl+Enter).
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Your isolated in-memory SQLite session is pre-seeded with the 5
            University Database tables.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <ExecutionMetadataPanel result={result} />

          {!result.success && result.error ? (
            <SqlErrorPanel
              error={result.error}
              onAskAiExplainError={
                onAskAiExplainError && result.error
                  ? () => onAskAiExplainError(result.error!.message)
                  : undefined
              }
            />
          ) : result.columns.length > 0 ? (
            <ResultTable columns={result.columns} rows={result.rows} />
          ) : (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200 sm:text-sm">
              <strong>{result.statement_type}</strong> completed cleanly.{" "}
              {result.rows_affected > 0
                ? `${result.rows_affected} row(s) affected.`
                : "Database schema/transaction state updated."}
            </div>
          )}

          {result.success ? (
            <div className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                <span>
                  {activeTrace
                    ? `Live step-by-step table animation generated (${activeTrace.steps.length} scenes from your session data).`
                    : "Live SQL execution completed. Preview a visual animation or open the related lesson visualizer."}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeTrace ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab("animation")}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Watch Animation</span>
                  </button>
                ) : onVisualizeQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      onVisualizeQuery();
                      setActiveTab("animation");
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-medium text-cyan-200 transition-colors hover:bg-cyan-500/25"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Animate Query</span>
                  </button>
                ) : null}

                {onAskAiExplainQuery ? (
                  <button
                    type="button"
                    onClick={onAskAiExplainQuery}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-cyan-200 transition-colors hover:border-cyan-500/40 hover:bg-slate-800"
                  >
                    <Bot className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Explain Output with AI</span>
                  </button>
                ) : null}

                {resolvedLinkedTopic ? (
                  <Link
                    to={getTopicPath(
                      resolvedLinkedTopic.chapter.id,
                      resolvedLinkedTopic.topic.id,
                    )}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20"
                  >
                    <span>
                      {hasVisualizer
                        ? `Open ${resolvedLinkedTopic.topic.title} Visualizer`
                        : `Review ${resolvedLinkedTopic.topic.title} Lesson`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}

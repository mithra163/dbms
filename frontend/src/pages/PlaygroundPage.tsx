import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Bot, Film, Info } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  buildPlaygroundAIContext,
  useAITeacher,
} from "@/features/ai-teacher";
import { getTopicPath } from "@/features/learning/data/curriculum";
import {
  DatabaseExplorer,
  DatabaseResetDialog,
  ExampleQueriesPanel,
  getOrCreatePlaygroundSessionId,
  QueryResultPanel,
  SqlEditor,
  SqlToolbar,
} from "@/features/playground";
import { formatSqlQuery } from "@/features/playground/utils/formatSql";
import type { HealthCheckState } from "@/hooks/useHealthCheck";
import { playgroundService } from "@/services/playgroundService";
import type {
  ExampleQueryItem,
  PlaygroundExecuteResponse,
  PlaygroundRouteState,
  QueryHistoryItem,
  TableRowsResponse,
  TableSummary,
} from "@/types/playground";
import type { ExecutionTrace } from "@/types/visualizer";

interface PlaygroundPageProps {
  health: HealthCheckState;
}

const DEFAULT_PLAYGROUND_QUERY = `SELECT s.student_id, s.student_name, d.department_name, s.marks
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id
ORDER BY s.student_id;`;

export function PlaygroundPage({ health }: PlaygroundPageProps) {
  const location = useLocation();
  const routeState = (location.state as PlaygroundRouteState | null) ?? null;

  const [sessionId] = useState<string>(() => getOrCreatePlaygroundSessionId());
  const [query, setQuery] = useState<string>(
    () => routeState?.initialQuery ?? DEFAULT_PLAYGROUND_QUERY,
  );
  const [linkedTopicId, setLinkedTopicId] = useState<string | undefined>(
    () => routeState?.sourceTopicId ?? "ch-09-inner-join",
  );
  const [sourceLessonBanner, setSourceLessonBanner] = useState<{
    title: string;
    chapterId: string;
    topicId: string;
  } | null>(() =>
    routeState?.sourceLessonTitle &&
    routeState?.sourceChapterId &&
    routeState?.sourceTopicId
      ? {
          title: routeState.sourceLessonTitle,
          chapterId: routeState.sourceChapterId,
          topicId: routeState.sourceTopicId,
        }
      : null,
  );

  const [tables, setTables] = useState<TableSummary[]>([]);
  const [isLoadingTables, setIsLoadingTables] = useState<boolean>(true);
  const [inTransaction, setInTransaction] = useState<boolean>(false);
  const [sessionReinitializedNotice, setSessionReinitializedNotice] =
    useState<boolean>(false);

  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isVisualizing, setIsVisualizing] = useState<boolean>(false);
  const [result, setResult] = useState<PlaygroundExecuteResponse | null>(null);
  const [liveTrace, setLiveTrace] = useState<ExecutionTrace | null>(null);
  const [animationFocusKey, setAnimationFocusKey] = useState<number>(0);
  const [inspectedTable, setInspectedTable] =
    useState<TableRowsResponse | null>(null);
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);

  const [examplesOpen, setExamplesOpen] = useState<boolean>(false);
  const [resetDialogOpen, setResetDialogOpen] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const { setPlaygroundContext, askExplainQuery, askExplainError } =
    useAITeacher();

  useEffect(() => {
    setPlaygroundContext(
      buildPlaygroundAIContext({
        sessionId,
        currentSql: query,
        inTransaction,
        tables,
        result,
      }),
    );
    return () => {
      setPlaygroundContext(null);
    };
  }, [
    inTransaction,
    query,
    result,
    sessionId,
    setPlaygroundContext,
    tables,
  ]);

  // Sync incoming query if user navigates from another lesson while mounted
  useEffect(() => {
    if (routeState?.initialQuery) {
      setQuery(routeState.initialQuery);
      setLinkedTopicId(routeState.sourceTopicId);
      if (
        routeState.sourceLessonTitle &&
        routeState.sourceChapterId &&
        routeState.sourceTopicId
      ) {
        setSourceLessonBanner({
          title: routeState.sourceLessonTitle,
          chapterId: routeState.sourceChapterId,
          topicId: routeState.sourceTopicId,
        });
      }
      setInspectedTable(null);
    }
  }, [
    routeState?.initialQuery,
    routeState?.sourceTopicId,
    routeState?.sourceChapterId,
    routeState?.sourceLessonTitle,
  ]);

  const loadExplorerAndHistory = useCallback(async () => {
    setIsLoadingTables(true);
    setNetworkError(null);
    try {
      const [tablesRes, historyRes] = await Promise.all([
        playgroundService.listTables(sessionId),
        playgroundService.getHistory(sessionId),
      ]);
      setTables(tablesRes.tables);
      setInTransaction(tablesRes.in_transaction);
      setHistory(historyRes.history);
      if (tablesRes.session_reinitialized) {
        setSessionReinitializedNotice(true);
      }
    } catch (err: unknown) {
      setNetworkError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the SQL Playground backend.",
      );
    } finally {
      setIsLoadingTables(false);
    }
  }, [sessionId]);

  useEffect(() => {
    void loadExplorerAndHistory();
  }, [loadExplorerAndHistory]);

  const runSql = useCallback(
    async (sqlToExecute: string) => {
      setIsExecuting(true);
      setInspectedTable(null);
      setNetworkError(null);
      setLiveTrace(null);

      try {
        const res = await playgroundService.executeQuery(
          sessionId,
          sqlToExecute,
          undefined,
          true,
        );
        setResult(res);
        setLiveTrace(res.trace ?? null);
        setInTransaction(res.in_transaction);
        if (res.session_reinitialized) {
          setSessionReinitializedNotice(true);
        }

        // Refresh explorer & history after execution
        const [historyRes, tablesRes] = await Promise.all([
          playgroundService.getHistory(sessionId),
          res.database_changed || res.success
            ? playgroundService.listTables(sessionId)
            : Promise.resolve(null),
        ]);
        setHistory(historyRes.history);
        if (tablesRes) {
          setTables(tablesRes.tables);
        }
      } catch (err: unknown) {
        setNetworkError(
          err instanceof Error
            ? err.message
            : "Failed to execute query against backend.",
        );
      } finally {
        setIsExecuting(false);
      }
    },
    [sessionId],
  );

  const visualizeCurrentSql = useCallback(async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsVisualizing(true);
    setNetworkError(null);
    try {
      const visRes = await playgroundService.visualizeQuery(sessionId, trimmed);
      if (visRes.success && visRes.trace) {
        setLiveTrace(visRes.trace);
        setAnimationFocusKey((k) => k + 1);
      } else if (!visRes.success && visRes.error) {
        setResult({
          success: false,
          statement_type: visRes.statement_type,
          columns: [],
          rows: [],
          rows_returned: 0,
          rows_affected: 0,
          execution_time_ms: 0,
          error: visRes.error,
          database_changed: false,
          session_id: sessionId,
          in_transaction: inTransaction,
          truncated: false,
          session_reinitialized: visRes.session_reinitialized,
        });
      }
    } catch (err: unknown) {
      setNetworkError(
        err instanceof Error
          ? err.message
          : "Unable to generate animation trace for this query.",
      );
    } finally {
      setIsVisualizing(false);
    }
  }, [inTransaction, query, sessionId]);

  const handleInspectRows = useCallback(
    async (tableName: string) => {
      setNetworkError(null);
      try {
        const rowsRes = await playgroundService.getTableRows(
          sessionId,
          tableName,
          50,
        );
        setInspectedTable(rowsRes);
      } catch (err: unknown) {
        setNetworkError(
          err instanceof Error ? err.message : "Unable to load table rows.",
        );
      }
    },
    [sessionId],
  );

  const handleConfirmReset = useCallback(async () => {
    setIsResetting(true);
    setNetworkError(null);
    try {
      const resetRes = await playgroundService.resetDatabase(sessionId);
      setTables(resetRes.tables);
      setInTransaction(false);
      setInspectedTable(null);
      setResult(null);
      setLiveTrace(null);
      setResetDialogOpen(false);
    } catch (err: unknown) {
      setNetworkError(
        err instanceof Error ? err.message : "Failed to reset database.",
      );
    } finally {
      setIsResetting(false);
    }
  }, [sessionId]);

  const handleClearHistory = useCallback(async () => {
    try {
      const res = await playgroundService.clearHistory(sessionId);
      setHistory(res.history);
    } catch (err: unknown) {
      setNetworkError(
        err instanceof Error ? err.message : "Failed to clear query history.",
      );
    }
  }, [sessionId]);

  const handleSelectExample = (example: ExampleQueryItem) => {
    setQuery(example.sql);
    setLinkedTopicId(example.relatedTopicId);
    setExamplesOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Compact Header Bar */}
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-100">
              SQL Playground
            </h2>
            <StatusBadge tone="accent">
              {health.data?.database.dialect ?? "sqlite"} · Isolated Session
            </StatusBadge>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Create your own tables, run SQL queries, and click Animate Query to watch your data move step by step.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            disabled={!query.trim() || isVisualizing}
            onClick={() => void visualizeCurrentSql()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-50"
          >
            <Film className="h-3.5 w-3.5" />
            <span>{isVisualizing ? "Tracing..." : "Animate Query"}</span>
          </button>
          <button
            type="button"
            disabled={!query.trim()}
            onClick={() => void askExplainQuery(query)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-medium text-cyan-200 transition-colors hover:border-cyan-500/40 hover:bg-slate-800 disabled:opacity-50"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Explain with AI</span>
          </button>
        </div>
      </Card>

      {sourceLessonBanner ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
          <span>
            Loaded example from lesson:{" "}
            <strong>{sourceLessonBanner.title}</strong>
          </span>
          <Link
            to={getTopicPath(
              sourceLessonBanner.chapterId,
              sourceLessonBanner.topicId,
            )}
            className="inline-flex items-center gap-1 font-medium text-cyan-300 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Lesson</span>
          </Link>
        </div>
      ) : null}

      {sessionReinitializedNotice ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Info className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>
              In-memory playground sessions are temporary and automatically
              re-seed the University Database after inactivity or server
              restarts.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSessionReinitializedNotice(false)}
            className="text-slate-400 hover:text-slate-200"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {networkError ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <strong>Connection Error:</strong> {networkError}
        </div>
      ) : null}

      {/* Main Three-Area Workspace */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Left Panel: Database Explorer */}
        <div className="lg:col-span-4 xl:col-span-3">
          <DatabaseExplorer
            tables={tables}
            isLoading={isLoadingTables}
            onRefresh={() => void loadExplorerAndHistory()}
            onInspectRows={(name) => void handleInspectRows(name)}
          />
        </div>

        {/* Center + Bottom/Right Panels: SQL Editor + Execution Results */}
        <div className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
          <div className="space-y-3">
            <SqlToolbar
              onExecute={() => void runSql(query)}
              onFormat={() => setQuery((prev) => formatSqlQuery(prev))}
              onClear={() => {
                setQuery("");
                setLinkedTopicId(undefined);
              }}
              onToggleExamples={() => setExamplesOpen((prev) => !prev)}
              onRequestReset={() => setResetDialogOpen(true)}
              isExecuting={isExecuting}
              examplesOpen={examplesOpen}
              inTransaction={inTransaction}
              sessionId={sessionId}
            />

            {examplesOpen ? (
              <ExampleQueriesPanel onSelectExample={handleSelectExample} />
            ) : null}

            <SqlEditor
              value={query}
              onChange={setQuery}
              onExecute={() => void runSql(query)}
              error={result && !result.success ? result.error : null}
            />
          </div>

          <QueryResultPanel
            isExecuting={isExecuting}
            isVisualizing={isVisualizing}
            result={result}
            liveTrace={liveTrace}
            animationFocusKey={animationFocusKey}
            inspectedTable={inspectedTable}
            history={history}
            linkedTopicId={linkedTopicId}
            onLoadHistoryQuery={(sql) => setQuery(sql)}
            onRerunHistoryQuery={(sql) => {
              setQuery(sql);
              void runSql(sql);
            }}
            onClearHistory={() => void handleClearHistory()}
            onVisualizeQuery={() => void visualizeCurrentSql()}
            onAskAiExplainQuery={() =>
              void askExplainQuery(
                query,
                "Explain why my SQL query produced this execution output.",
              )
            }
            onAskAiExplainError={(sqliteErr) =>
              void askExplainError(query, sqliteErr)
            }
          />
        </div>
      </div>

      <DatabaseResetDialog
        open={resetDialogOpen}
        isResetting={isResetting}
        onCancel={() => setResetDialogOpen(false)}
        onConfirm={() => void handleConfirmReset()}
      />
    </div>
  );
}

export { PlaygroundPage as SqlPlaygroundPage };

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Check, Layers, X } from "lucide-react";
import type { VideoScene } from "@/features/visualizer/engine/videoSceneExpander";
import type { ExecutionTrace, LogicalStage, TableSnapshot } from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface DbmsVideoStageProps {
  trace: ExecutionTrace;
  scene: VideoScene;
}

function isLineActiveForStage(line: string, stage: LogicalStage): boolean {
  const upper = line.trim().toUpperCase();
  if (!upper) return false;
  switch (stage) {
    case "FROM":
      return upper.startsWith("FROM") || upper.startsWith("WITH");
    case "JOIN":
    case "ON":
      return upper.includes("JOIN") || upper.startsWith("ON ");
    case "WHERE":
      return upper.startsWith("WHERE");
    case "GROUP BY":
      return upper.includes("GROUP BY");
    case "HAVING":
      return upper.startsWith("HAVING");
    case "SELECT":
    case "DISTINCT":
      return upper.startsWith("SELECT");
    case "ORDER BY":
      return upper.includes("ORDER BY");
    case "LIMIT / OFFSET":
      return upper.includes("LIMIT") || upper.includes("OFFSET");
    case "SCHEMA":
      return (
        upper.startsWith("CREATE") ||
        upper.startsWith("ALTER") ||
        upper.startsWith("DROP") ||
        upper.startsWith("--")
      );
    case "DML_TARGET":
      return (
        upper.startsWith("INSERT") ||
        upper.startsWith("UPDATE") ||
        upper.startsWith("DELETE") ||
        upper.startsWith("BEGIN") ||
        upper.startsWith("VALUES") ||
        upper.startsWith("SET")
      );
    case "RESULT":
      return upper.includes(";") || upper.startsWith("COMMIT") || upper.startsWith("ROLLBACK") || upper.startsWith("SELECT");
  }
}

function formatTokenSummary(
  row: Array<string | number | null>,
  columns: string[],
): { idPart: string; mainPart: string; metaPart: string | null } {
  const c0 = row[0] === null ? "NULL" : String(row[0]);
  const c1 = row.length > 1 ? (row[1] === null ? "NULL" : String(row[1])) : "";
  const extraIdx = columns.findIndex((c) => c === "marks" || c === "grade" || c === "credits" || c === "budget");
  const meta =
    extraIdx > 1 && extraIdx < row.length
      ? `${columns[extraIdx]}: ${row[extraIdx] === null ? "NULL" : row[extraIdx]}`
      : row.length > 2
        ? `${columns[2]}: ${row[2] === null ? "NULL" : row[2]}`
        : null;

  return {
    idPart: c1 ? c0 : columns[0] ?? "#",
    mainPart: c1 || c0,
    metaPart: meta,
  };
}

function SourceTokenTrack({
  label,
  table,
  activeRowIndex,
  statusMap,
}: {
  label: string;
  table: TableSnapshot;
  activeRowIndex: number | null;
  statusMap: VideoScene["progressiveStatusMap"];
}) {
  const prefersReducedMotion = useReducedMotion();

  if (table.schemaColumns && table.rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-4">
        <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span>
            {label}: <span className="font-mono text-cyan-300">{table.name}</span>
          </span>
          <span className="font-mono">{table.schemaColumns.length} columns</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {table.schemaColumns.map((col, idx) => (
            <motion.div
              key={col.name}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className="rounded-xl border border-indigo-500/35 bg-slate-950 px-3.5 py-2.5 shadow-xs"
            >
              <div className="font-mono text-xs font-semibold text-slate-100">
                {col.name}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-cyan-300">
                {col.dataType}
              </div>
              {col.constraints.length > 0 ? (
                <div className="mt-1 flex flex-wrap gap-1">
                  {col.constraints.map((c) => (
                    <span
                      key={c}
                      className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] text-amber-200"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              ) : null}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-slate-400">
          {label}:{" "}
          <span className="font-mono text-cyan-300">{table.name}</span>
        </span>
        <span className="font-mono text-slate-500">
          {table.rows.length} {table.rows.length === 1 ? "record" : "records"}
        </span>
      </div>

      {table.rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-800 py-5 text-center font-mono text-xs text-slate-500">
          Empty table (0 records)
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-2.5">
          {table.rows.slice(0, 12).map((row, idx) => {
            const isActive = activeRowIndex === idx;
            const status = statusMap[idx] ?? "neutral";
            const summary = formatTokenSummary(row, table.columns);

            return (
              <div key={`${table.id}-tok-${idx}`} className="flex flex-col items-center">
                <motion.div
                  layout={!prefersReducedMotion}
                  animate={{
                    scale: !prefersReducedMotion && isActive ? 1.04 : 1,
                    opacity: status === "rejected" || status === "deleted" ? 0.42 : 1,
                    y: !prefersReducedMotion && isActive ? -3 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className={cn(
                    "min-w-[116px] rounded-xl border px-3 py-2 text-left transition-colors",
                    isActive
                      ? "border-cyan-400 bg-cyan-500/15 shadow-md shadow-cyan-950/50 ring-2 ring-cyan-400/25"
                      : status === "matched" || status === "inserted"
                        ? "border-emerald-500/45 bg-emerald-500/12"
                        : status === "updated"
                          ? "border-amber-400/45 bg-amber-500/12"
                          : status === "unmatched_padded"
                            ? "border-sky-400/45 bg-sky-500/12"
                            : "border-slate-700/80 bg-slate-950/90",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-slate-400">
                      #{summary.idPart}
                    </span>
                    {status === "matched" || status === "inserted" ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : status === "rejected" || status === "deleted" ? (
                      <X className="h-3 w-3 text-slate-400" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs font-semibold text-slate-100">
                    {summary.mainPart}
                  </p>
                  {summary.metaPart ? (
                    <p className="mt-0.5 truncate font-mono text-[10px] text-cyan-300/90">
                      {summary.metaPart}
                    </p>
                  ) : null}
                </motion.div>

                {isActive ? (
                  <motion.div
                    layoutId={`pointer-${table.id}`}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="mt-1.5 flex flex-col items-center text-[10px] font-semibold text-rose-400"
                  >
                    <span className="leading-none">▲</span>
                    <span className="font-mono uppercase tracking-wide">
                      current
                    </span>
                  </motion.div>
                ) : (
                  <div className="mt-1.5 h-6" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DbmsVideoStage({ trace, scene }: DbmsVideoStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const step = scene.sourceStep;
  const primaryTable =
    step.overrideTables?.[scene.activeTableId] ??
    trace.initialTables[scene.activeTableId] ??
    Object.values(trace.initialTables)[0];

  const secondaryId = scene.secondaryTableId ?? step.inputTableIds[1];
  const secondaryTable = secondaryId
    ? step.overrideTables?.[secondaryId] ?? trace.initialTables[secondaryId]
    : undefined;

  const outputColumns =
    step.outputTable?.columns ?? primaryTable?.columns ?? ["result"];
  const outputRows = scene.progressiveOutputRows;

  const sqlLines = trace.sqlQuery
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  const actionToneClasses: Record<typeof scene.actionTone, string> = {
    info: "border-cyan-500/35 bg-cyan-500/12 text-cyan-200",
    success: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
    warning: "border-amber-500/40 bg-amber-500/15 text-amber-200",
    danger: "border-rose-500/40 bg-rose-500/15 text-rose-200",
  };

  return (
    <div className="space-y-4">
      {/* Upper Spatial Visual Stage: Source -> Group Buckets / Flow -> Output Stream */}
      <div className="space-y-3">
        {primaryTable ? (
          <SourceTokenTrack
            label="Source"
            table={primaryTable}
            activeRowIndex={scene.activeRowIndex}
            statusMap={scene.progressiveStatusMap}
          />
        ) : null}

        {secondaryTable && secondaryTable.id !== primaryTable?.id ? (
          <SourceTokenTrack
            label="Linked Table"
            table={secondaryTable}
            activeRowIndex={scene.secondaryRowIndex ?? null}
            statusMap={step.tableHighlights[secondaryTable.id]?.rowStatuses ?? {}}
          />
        ) : null}

        {/* Optional animated GROUP BY buckets */}
        {step.groupBuckets && step.groupBuckets.length > 0 ? (
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
              <Layers className="h-3.5 w-3.5" />
              <span>Group Buckets</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {step.groupBuckets.map((b, i) => (
                <motion.div
                  key={b.groupKey}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: i * 0.05 }}
                  className={cn(
                    "rounded-xl border p-3 text-xs",
                    b.status === "kept"
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : b.status === "rejected"
                        ? "border-slate-800 bg-slate-950 opacity-50"
                        : "border-cyan-500/35 bg-slate-950",
                  )}
                >
                  <p className="font-mono font-semibold text-slate-100">
                    {b.groupKey}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {b.memberRowLabels.join(", ")}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-emerald-300">
                    {b.aggregateLabel}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Flow Connector Indicator */}
        <div className="flex items-center justify-center py-0.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-[11px] font-mono text-cyan-300">
            <ArrowDown className="h-3.5 w-3.5" />
            <span>
              {step.isFinal
                ? "Final Result Produced"
                : `Stage: ${scene.logicalStage}`}
            </span>
          </div>
        </div>

        {/* Output / Result Token Stream */}
        <div
          className={cn(
            "rounded-xl border p-4 transition-colors",
            step.isFinal
              ? "border-emerald-500/40 bg-emerald-500/5"
              : "border-slate-800/90 bg-slate-900/50",
          )}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-slate-400">
              Result Output{" "}
              <span className="font-mono text-emerald-300">
                ({outputColumns.slice(0, 4).join(", ")})
              </span>
            </span>
            <span className="font-mono text-slate-400">
              {outputRows ? `${outputRows.length} rows` : "waiting..."}
            </span>
          </div>

          {!outputRows ? (
            <div className="rounded-lg border border-dashed border-slate-800 py-4 text-center font-mono text-xs text-slate-500">
              Press Play or Next to watch matching rows move into Output...
            </div>
          ) : outputRows.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-800 py-4 text-center font-mono text-xs text-slate-400">
              0 rows matched so far
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <AnimatePresence initial={false}>
                {outputRows.slice(0, 12).map((row, idx) => {
                  const summary = formatTokenSummary(row, outputColumns);
                  return (
                    <motion.div
                      key={`out-${summary.idPart}-${summary.mainPart}-${idx}`}
                      layout={!prefersReducedMotion}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: -14, scale: 0.92 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }
                      }
                      transition={{ type: "spring", stiffness: 300, damping: 24 }}
                      className="min-w-[116px] rounded-xl border border-emerald-500/40 bg-slate-950 px-3 py-2 shadow-xs"
                    >
                      <span className="font-mono text-[10px] text-emerald-400">
                        #{summary.idPart}
                      </span>
                      <p className="truncate font-mono text-xs font-semibold text-slate-100">
                        {summary.mainPart}
                      </p>
                      {summary.metaPart ? (
                        <p className="truncate font-mono text-[10px] text-emerald-300/90">
                          {summary.metaPart}
                        </p>
                      ) : null}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Bottom 2-Column Split (Inspired by reference video ACTION + GRAMMAR) */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left: Focal ACTION Box */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Action
          </span>

          <div className="my-3 flex items-center justify-center">
            <div
              className={cn(
                "w-full rounded-xl border px-4 py-3 text-center font-mono text-xs font-semibold sm:text-sm",
                actionToneClasses[scene.actionTone],
              )}
            >
              {scene.actionBadge}
            </div>
          </div>

          <div className="space-y-1 text-center text-xs">
            <p className="font-mono font-medium text-slate-200">
              {scene.actionLine1}
            </p>
            <p className="leading-relaxed text-slate-400">{scene.actionLine2}</p>
          </div>
        </div>

        {/* Right: Highlighted SQL Execution Rules */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              SQL Query Pipeline
            </span>
            <span className="font-mono text-[10px] text-cyan-300">
              {trace.logicalPipeline.join(" → ")}
            </span>
          </div>

          <div className="space-y-1 font-mono text-xs">
            {sqlLines.map((line, i) => {
              const active = isLineActiveForStage(line, scene.logicalStage);
              return (
                <div
                  key={`${i}-${line}`}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2.5 py-1.5 transition-colors",
                    active
                      ? "border border-cyan-500/40 bg-cyan-500/15 font-semibold text-cyan-100"
                      : "text-slate-400",
                  )}
                >
                  <ArrowRight
                    className={cn(
                      "h-3 w-3 shrink-0 transition-opacity",
                      active ? "text-cyan-400 opacity-100" : "opacity-0",
                    )}
                  />
                  <code className="overflow-x-auto whitespace-pre">{line}</code>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

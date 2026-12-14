import { SlidersHorizontal } from "lucide-react";
import type {
  AggregateFunctionName,
  ComparisonOperator,
  JoinKind,
  VisualizerControlCapabilities,
  VisualizerParameters,
} from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface ParameterControlsPanelProps {
  capabilities: VisualizerControlCapabilities;
  params: VisualizerParameters;
  onChange: (patch: Partial<VisualizerParameters>) => void;
}

const OPERATORS: ComparisonOperator[] = [">=", ">", "<", "<=", "=", "<>"];
const SELECTABLE_COLS = ["student_id", "student_name", "department_id", "age", "marks", "city"];
const AGG_FUNCS: AggregateFunctionName[] = ["COUNT", "SUM", "AVG", "MIN", "MAX"];
const JOIN_KINDS: Array<{ label: string; value: JoinKind }> = [
  { label: "INNER", value: "INNER" },
  { label: "LEFT", value: "LEFT" },
  { label: "RIGHT", value: "RIGHT" },
  { label: "FULL OUTER", value: "FULL_OUTER" },
];

export function ParameterControlsPanel({
  capabilities,
  params,
  onChange,
}: ParameterControlsPanelProps) {
  const hasAnyControl = Object.values(capabilities).some(Boolean);
  if (!hasAnyControl) {
    return null;
  }

  const toggleColumn = (col: string) => {
    const exists = params.selectedColumns.includes(col);
    if (exists && params.selectedColumns.length === 1) {
      return; // Always retain at least 1 projected column
    }
    const next = exists
      ? params.selectedColumns.filter((c) => c !== col)
      : [...params.selectedColumns, col];
    onChange({ selectedColumns: next });
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Experiment With Query Parameters</span>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs">
        {capabilities.showOperator ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Operator:</span>
            <select
              value={params.operator}
              onChange={(e) =>
                onChange({ operator: e.target.value as ComparisonOperator })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              {OPERATORS.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {capabilities.showFilterValue ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Custom Marks Threshold:</span>
            <input
              type="number"
              min={0}
              max={100}
              value={params.filterValue}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed)) {
                  onChange({ filterValue: Math.max(0, Math.min(100, parsed)) });
                }
              }}
              className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100 focus:border-cyan-500/50 focus:outline-none"
            />
          </label>
        ) : null}

        {capabilities.showLogicMode ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Logic:</span>
            {(["AND", "OR", "NOT"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ logicMode: mode })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.logicMode === mode
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showPatternMode ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Filter Type:</span>
            {(["IN", "BETWEEN", "LIKE"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ patternMode: mode })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.patternMode === mode
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showLikePattern && params.patternMode === "LIKE" ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Pattern:</span>
            <select
              value={params.likePattern}
              onChange={(e) =>
                onChange({
                  likePattern: e.target.value as VisualizerParameters["likePattern"],
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              <option value="CS%">CS%</option>
              <option value="%Data%">%Data%</option>
              <option value="%a%">%a%</option>
            </select>
          </label>
        ) : null}

        {capabilities.showNullMode ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">NULL Check:</span>
            {(["IS NULL", "IS NOT NULL"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ nullCheckMode: mode })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.nullCheckMode === mode
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showColumnPicker ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400">Columns:</span>
            {SELECTABLE_COLS.map((col) => {
              const selected = params.selectedColumns.includes(col);
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => toggleColumn(col)}
                  className={cn(
                    "rounded-md border px-2 py-1 font-mono text-[11px]",
                    selected
                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-800 bg-slate-900 text-slate-400",
                  )}
                >
                  {col}
                </button>
              );
            })}
          </div>
        ) : null}

        {capabilities.showDistinctColumn ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Column:</span>
            {(["city", "department_id"] as const).map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => onChange({ distinctColumn: col })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.distinctColumn === col
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {col}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showSortColumn ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Sort By:</span>
            <select
              value={params.sortColumn}
              onChange={(e) =>
                onChange({
                  sortColumn: e.target.value as VisualizerParameters["sortColumn"],
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              <option value="marks">marks</option>
              <option value="age">age</option>
              <option value="student_name">student_name</option>
            </select>
          </label>
        ) : null}

        {capabilities.showSortDirection ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Direction:</span>
            {(["ASC", "DESC"] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => onChange({ sortDirection: dir })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.sortDirection === dir
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {dir}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showLimit ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">LIMIT:</span>
            <select
              value={params.limitCount}
              onChange={(e) => onChange({ limitCount: Number(e.target.value) })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {capabilities.showOffset ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">OFFSET:</span>
            <select
              value={params.offsetCount}
              onChange={(e) => onChange({ offsetCount: Number(e.target.value) })}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {capabilities.showAggregateFunc ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Function:</span>
            {AGG_FUNCS.map((fn) => (
              <button
                key={fn}
                type="button"
                onClick={() => onChange({ aggregateFunc: fn })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.aggregateFunc === fn
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {fn}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showHavingThreshold ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">HAVING COUNT &gt;=:</span>
            <select
              value={params.havingThreshold}
              onChange={(e) =>
                onChange({ havingThreshold: Number(e.target.value) })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              {[1, 2, 3].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {capabilities.showWherePreFilter ? (
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={params.includeWherePreFilter}
              onChange={(e) =>
                onChange({ includeWherePreFilter: e.target.checked })
              }
              className="rounded border-slate-700 bg-slate-900 accent-cyan-400"
            />
            <span className="text-slate-200">
              Include <code className="text-cyan-300">WHERE age &lt;= 21</code> pre-filter
            </span>
          </label>
        ) : null}

        {capabilities.showJoinKind ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400">Join Type:</span>
            {JOIN_KINDS.map((jk) => (
              <button
                key={jk.value}
                type="button"
                onClick={() => onChange({ joinKind: jk.value })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.joinKind === jk.value
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {jk.label}
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showJoinDataset ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Tables:</span>
            <select
              value={params.joinDataset}
              onChange={(e) =>
                onChange({
                  joinDataset: e.target.value as VisualizerParameters["joinDataset"],
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              <option value="STUDENTS_ENROLLMENTS">
                STUDENTS ↔ ENROLLMENTS
              </option>
              <option value="DEPARTMENTS_STUDENTS">
                DEPARTMENTS ↔ STUDENTS
              </option>
            </select>
          </label>
        ) : null}

        {capabilities.showDmlWhereToggle ? (
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={params.includeWhereInDml}
              onChange={(e) =>
                onChange({ includeWhereInDml: e.target.checked })
              }
              className="rounded border-slate-700 bg-slate-900 accent-cyan-400"
            />
            <span className="text-slate-200">
              Include <code className="text-cyan-300">WHERE</code> clause (uncheck to see missing-WHERE hazard)
            </span>
          </label>
        ) : null}

        {capabilities.showUpdateBonus ? (
          <label className="flex items-center gap-2">
            <span className="text-slate-400">Bonus Marks:</span>
            <select
              value={params.updateBonus}
              onChange={(e) =>
                onChange({ updateBonus: Number(e.target.value) })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-slate-100"
            >
              {[2, 5, 10].map((n) => (
                <option key={n} value={n}>
                  +{n}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {capabilities.showDeleteGrade ? (
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Delete Grade:</span>
            {(["B", "A"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChange({ deleteGrade: g })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.deleteGrade === g
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                &apos;{g}&apos;
              </button>
            ))}
          </div>
        ) : null}

        {capabilities.showInsertPreset ? (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Row Preset:</span>
              <button
                type="button"
                onClick={() => onChange({ insertPreset: "valid" })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.insertPreset === "valid"
                    ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                Valid New ID (107)
              </button>
              <button
                type="button"
                onClick={() => onChange({ insertPreset: "duplicate_pk" })}
                className={cn(
                  "rounded-md border px-2 py-1 font-mono text-[11px]",
                  params.insertPreset === "duplicate_pk"
                    ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                Duplicate PK (101)
              </button>
            </div>

            {capabilities.showCustomInsertFields ? (
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5">
                  <span className="text-slate-400">Custom Name:</span>
                  <input
                    type="text"
                    maxLength={32}
                    value={params.customInsertName ?? "Zoya Khan"}
                    onChange={(e) =>
                      onChange({ customInsertName: e.target.value })
                    }
                    className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100 focus:border-cyan-500/50 focus:outline-none"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  <span className="text-slate-400">Marks:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={params.customInsertMarks ?? 89}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isNaN(v)) {
                        onChange({
                          customInsertMarks: Math.max(0, Math.min(100, v)),
                        });
                      }
                    }}
                    className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-xs text-slate-100 focus:border-cyan-500/50 focus:outline-none"
                  />
                </label>
              </div>
            ) : null}
          </div>
        ) : null}

        {capabilities.showConstraintToggle ? (
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={params.includeConstraints}
              onChange={(e) =>
                onChange({ includeConstraints: e.target.checked })
              }
              className="rounded border-slate-700 bg-slate-900 accent-cyan-400"
            />
            <span className="text-slate-200">
              Enforce PK / FK / NOT NULL / CHECK constraints
            </span>
          </label>
        ) : null}
      </div>
    </div>
  );
}

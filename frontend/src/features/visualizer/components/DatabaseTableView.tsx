import { motion, useReducedMotion } from "framer-motion";
import { ColumnHighlight } from "@/features/visualizer/components/ColumnHighlight";
import {
  ROW_STATUS_CONFIG,
  RowHighlight,
} from "@/features/visualizer/components/RowHighlight";
import type { TableHighlightSpec, TableSnapshot } from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface DatabaseTableViewProps {
  table: TableSnapshot;
  highlight?: TableHighlightSpec;
}

export function DatabaseTableView({
  table,
  highlight,
}: DatabaseTableViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const highlightedCols = new Set(highlight?.highlightedColumns ?? []);
  const mutedCols = new Set(highlight?.mutedColumns ?? []);

  // Schema view for CREATE TABLE steps
  if (table.schemaColumns && table.rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-3.5 py-2">
          <span className="font-mono text-xs font-semibold text-cyan-300">
            {table.name}
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            {table.schemaColumns.length} columns · 0 rows
          </span>
        </div>

        <div className="divide-y divide-slate-800/70">
          {table.schemaColumns.map((col) => {
            const isHighlighted = highlightedCols.has(col.name);
            return (
              <motion.div
                key={col.name}
                initial={prefersReducedMotion ? false : { opacity: 0.5, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs",
                  isHighlighted && "bg-cyan-500/5",
                )}
              >
                <div className="flex items-center gap-2 font-mono">
                  <span className="font-semibold text-slate-100">
                    {col.name}
                  </span>
                  <span className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[11px] text-cyan-300">
                    {col.dataType}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {col.constraints.length === 0 ? (
                    <span className="font-mono text-[11px] text-slate-500">
                      no constraints
                    </span>
                  ) : (
                    col.constraints.map((c) => (
                      <span
                        key={c}
                        className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-300"
                      >
                        {c}
                      </span>
                    ))
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-3.5 py-2">
        <span className="font-mono text-xs font-semibold text-cyan-300">
          {table.name}
        </span>
        <span className="font-mono text-[11px] text-slate-400">
          {table.rows.length} {table.rows.length === 1 ? "row" : "rows"}
        </span>
      </div>

      {table.rows.length === 0 ? (
        <div className="px-4 py-6 text-center font-mono text-xs text-slate-500">
          Empty table (0 rows)
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="w-24 px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  State
                </th>
                {table.columns.map((col) => (
                  <th
                    key={col}
                    className={cn(
                      "px-3 py-2 transition-colors",
                      highlightedCols.has(col) && "bg-cyan-500/10",
                    )}
                  >
                    <ColumnHighlight
                      name={col}
                      isHighlighted={highlightedCols.has(col)}
                      isMuted={mutedCols.has(col)}
                      isPrimaryKey={table.primaryKey === col}
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {table.rows.map((row, rowIdx) => {
                const status = highlight?.rowStatuses[rowIdx] ?? "neutral";
                const statusCfg = ROW_STATUS_CONFIG[status];
                const rowShiftX =
                  status === "rejected" || status === "deleted"
                    ? 8
                    : status === "matched" || status === "inserted"
                      ? -2
                      : 0;

                return (
                  <motion.tr
                    key={`${table.id}-${row[0] ?? rowIdx}-${rowIdx}`}
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                    animate={{
                      opacity: status === "rejected" || status === "deleted" ? 0.52 : 1,
                      y: 0,
                      x: prefersReducedMotion ? 0 : rowShiftX,
                      scale: !prefersReducedMotion && status === "evaluating" ? 1.01 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className={cn("transition-colors", statusCfg.rowClass)}
                  >
                    <td className="px-3 py-2">
                      <RowHighlight status={status} />
                    </td>
                    {row.map((cell, colIdx) => {
                      const colName = table.columns[colIdx];
                      const isColHighlighted = highlightedCols.has(colName);
                      const isColMuted = mutedCols.has(colName);
                      const cellNote = highlight?.cellNotes?.[`${rowIdx}:${colIdx}`];

                      return (
                        <td
                          key={colIdx}
                          className={cn(
                            "px-3 py-2 font-mono transition-colors",
                            isColHighlighted && "bg-cyan-500/8 text-slate-100",
                            isColMuted && "opacity-40",
                            !isColHighlighted && !isColMuted && "text-slate-300",
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            {cell === null ? (
                              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] italic text-slate-500">
                                NULL
                              </span>
                            ) : (
                              <span>{String(cell)}</span>
                            )}
                            {cellNote ? (
                              <span className="rounded border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-200">
                                {cellNote}
                              </span>
                            ) : null}
                          </div>
                        </td>
                      );
                    })}
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

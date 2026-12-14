import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Table2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { TableSnapshot } from "@/types/visualizer";

interface ResultTableViewProps {
  table: TableSnapshot | null;
  isFinal: boolean;
}

export function ResultTableView({ table, isFinal }: ResultTableViewProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!table) {
    return (
      <div className="flex h-full min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-5 text-center">
        <Table2 className="h-5 w-5 text-slate-600" />
        <p className="mt-2 text-xs font-medium text-slate-400">
          Output table has not been materialized yet.
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Press Play Video or Next to watch rows flow into the result.
        </p>
      </div>
    );
  }

  // Schema result for CREATE TABLE
  if (table.schemaColumns && table.rows.length === 0) {
    return (
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="overflow-hidden rounded-xl border border-emerald-500/30 bg-slate-950"
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-emerald-500/10 px-3.5 py-2">
          <span className="font-mono text-xs font-semibold text-emerald-300">
            {table.name}
          </span>
          <StatusBadge tone={isFinal ? "success" : "neutral"}>
            {isFinal ? "Final Schema" : "Intermediate Schema"}
          </StatusBadge>
        </div>
        <div className="divide-y divide-slate-800/60">
          {table.schemaColumns.map((c) => (
            <div
              key={c.name}
              className="flex items-center justify-between gap-2 px-3.5 py-2 font-mono text-xs text-slate-300"
            >
              <span className="font-semibold text-slate-100">{c.name}</span>
              <span className="text-cyan-300">{c.dataType}</span>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0.7, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.24 }}
      className={
        isFinal
          ? "overflow-hidden rounded-xl border border-emerald-500/40 bg-slate-950 shadow-lg shadow-emerald-950/20"
          : "overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
      }
    >
      <div
        className={
          isFinal
            ? "flex items-center justify-between border-b border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2"
            : "flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-3.5 py-2"
        }
      >
        <div className="flex items-center gap-2">
          <CheckCircle2
            className={
              isFinal ? "h-3.5 w-3.5 text-emerald-400" : "h-3.5 w-3.5 text-cyan-400"
            }
          />
          <span className="font-mono text-xs font-semibold text-slate-100">
            {table.name}
          </span>
        </div>
        <StatusBadge tone={isFinal ? "success" : "accent"}>
          {isFinal
            ? `Final Result (${table.rows.length})`
            : `Intermediate (${table.rows.length})`}
        </StatusBadge>
      </div>

      {table.rows.length === 0 ? (
        <div className="px-4 py-6 text-center font-mono text-xs text-slate-400">
          0 matching rows returned ({table.columns.join(", ")})
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60">
                {table.columns.map((col) => (
                  <th
                    key={col}
                    className="px-3.5 py-2 font-mono font-semibold text-slate-200"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              <AnimatePresence initial={false}>
                {table.rows.map((row, rIdx) => {
                  const rowKey = `${table.id}-${row[0] ?? rIdx}-${rIdx}`;
                  return (
                    <motion.tr
                      key={rowKey}
                      layout={!prefersReducedMotion}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, x: -20 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, x: 12 }}
                      transition={{
                        duration: 0.24,
                        delay: prefersReducedMotion ? 0 : Math.min(rIdx * 0.035, 0.25),
                      }}
                      className="hover:bg-slate-900/40"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3.5 py-2 font-mono text-slate-200"
                        >
                          {cell === null ? (
                            <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] italic text-slate-500">
                              NULL
                            </span>
                          ) : (
                            String(cell)
                          )}
                        </td>
                      ))}
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}

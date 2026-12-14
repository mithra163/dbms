import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, HelpCircle, Layers, XCircle } from "lucide-react";
import type { ExecutionStep } from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface ConditionPanelProps {
  step: ExecutionStep;
}

export function ConditionPanel({ step }: ConditionPanelProps) {
  const hasConditions = step.evaluatedConditions.length > 0;
  const hasBuckets = Boolean(step.groupBuckets && step.groupBuckets.length > 0);
  const hasJoins = Boolean(
    step.joinConnections && step.joinConnections.length > 0,
  );

  if (!hasConditions && !hasBuckets && !hasJoins) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
      {hasBuckets ? (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
            <Layers className="h-3.5 w-3.5" />
            <span>GROUP BY Buckets</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {step.groupBuckets?.map((bucket, idx) => (
              <motion.div
                key={bucket.groupKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.06 }}
                className={cn(
                  "rounded-lg border p-3 text-xs",
                  bucket.status === "kept"
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : bucket.status === "rejected"
                      ? "border-slate-800 bg-slate-950 opacity-55"
                      : "border-cyan-500/30 bg-cyan-500/5",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-slate-100">
                    {bucket.groupKey}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-cyan-300">
                    {bucket.status}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-400">
                  {bucket.memberRowLabels.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <p className="mt-2 border-t border-slate-800/80 pt-1.5 font-mono text-[11px] font-medium text-emerald-300">
                  {bucket.aggregateLabel}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      ) : null}

      {hasJoins ? (
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
            Join Row Pairings
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {step.joinConnections?.map((conn, idx) => (
              <motion.div
                key={`${conn.leftLabel}-${idx}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.3) }}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs",
                  conn.status === "matched"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-sky-500/30 bg-sky-500/10 text-sky-200",
                )}
              >
                <span className="truncate font-mono text-[11px]">
                  {conn.leftLabel}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0" />
                <span className="truncate font-mono text-[11px]">
                  {conn.rightLabel ?? "NULL padded"}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      ) : null}

      {hasConditions && !hasJoins ? (
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Evaluated Conditions
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {step.evaluatedConditions.map((cond, idx) => {
              const Icon =
                cond.outcome === "TRUE" || cond.outcome === "APPLIED"
                  ? CheckCircle2
                  : cond.outcome === "UNKNOWN"
                    ? HelpCircle
                    : XCircle;

              return (
                <div
                  key={`${cond.rowLabel}-${idx}`}
                  className={cn(
                    "flex items-start gap-2 rounded-lg border px-3 py-2 text-xs",
                    cond.outcome === "TRUE" || cond.outcome === "APPLIED"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                      : cond.outcome === "UNKNOWN"
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
                        : "border-slate-800 bg-slate-900/70 text-slate-400",
                  )}
                >
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold">
                      {cond.rowLabel}: {cond.outcome}
                    </p>
                    <p className="text-[11px] opacity-90">{cond.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

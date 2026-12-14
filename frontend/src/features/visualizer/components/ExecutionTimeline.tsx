import { ArrowRight } from "lucide-react";
import type { ExecutionStep, LogicalStage } from "@/types/visualizer";
import { cn } from "@/utils/cn";

interface ExecutionTimelineProps {
  logicalPipeline: LogicalStage[];
  steps: ExecutionStep[];
  currentStepIndex: number;
  onSelectStep: (stepIndex: number) => void;
}

export function ExecutionTimeline({
  logicalPipeline,
  steps,
  currentStepIndex,
  onSelectStep,
}: ExecutionTimelineProps) {
  const currentStage = steps[currentStepIndex]?.logicalStage;

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Conceptual Logical Execution Order
        </span>
        <span className="text-[11px] text-slate-500">
          Logical sequence — not the physical query optimizer plan
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {logicalPipeline.map((stage, idx) => {
          const isCurrent = stage === currentStage;
          return (
            <div key={`${stage}-${idx}`} className="flex items-center gap-1.5">
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors",
                  isCurrent
                    ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-900 text-slate-400",
                )}
              >
                {stage}
              </span>
              {idx < logicalPipeline.length - 1 ? (
                <ArrowRight className="h-3 w-3 text-slate-600" />
              ) : null}
            </div>
          );
        })}
      </div>

      <div
        className="flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2.5"
        role="tablist"
        aria-label="Execution steps timeline"
      >
        {steps.map((step) => {
          const active = step.stepIndex === currentStepIndex;
          const completed = step.stepIndex < currentStepIndex;
          return (
            <button
              key={step.stepIndex}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectStep(step.stepIndex)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-200"
                  : completed
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:border-emerald-500/50"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200",
              )}
            >
              <span className="font-mono text-[11px]">
                {step.stepIndex + 1}.
              </span>
              <span className="truncate max-w-[160px]">
                {step.logicalStage}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

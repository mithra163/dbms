import { Cpu } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ExecutionStep } from "@/types/visualizer";

interface ExecutionStepPanelProps {
  step: ExecutionStep;
  totalSteps: number;
  lessonExecutionSteps: string[];
}

export function ExecutionStepPanel({
  step,
  totalSteps,
  lessonExecutionSteps,
}: ExecutionStepPanelProps) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-cyan-400" />
          <h4 className="text-sm font-semibold text-slate-100">
            {step.title}
          </h4>
        </div>
        <StatusBadge tone={step.isFinal ? "success" : "accent"}>
          {step.isFinal
            ? "Final Step"
            : `Step ${step.stepIndex + 1} / ${totalSteps}`}
        </StatusBadge>
      </div>

      <p className="text-sm leading-relaxed text-slate-300">
        {step.explanation}
      </p>

      {lessonExecutionSteps.length > 0 ? (
        <div className="border-t border-slate-800/80 pt-3">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Lesson Execution Concept Alignment
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {
              lessonExecutionSteps[
                Math.min(step.stepIndex, lessonExecutionSteps.length - 1)
              ]
            }
          </p>
        </div>
      ) : null}
    </div>
  );
}

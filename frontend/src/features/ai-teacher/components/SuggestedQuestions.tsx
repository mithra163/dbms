import { Sparkles } from "lucide-react";
import { getSuggestedQuestionsForContext } from "@/features/ai-teacher/utils/contextBuilders";
import type { AIContextPayload, TeachingMode } from "@/types/ai";
import { cn } from "@/utils/cn";

interface SuggestedQuestionsProps {
  context: AIContextPayload;
  activeMode: TeachingMode;
  dynamicFollowups?: string[];
  disabled?: boolean;
  onSelectMode: (mode: TeachingMode) => void;
  onAskQuestion: (prompt: string, mode: TeachingMode) => void;
}

const MODE_OPTIONS: Array<{ id: TeachingMode; label: string }> = [
  { id: "concept", label: "Concept" },
  { id: "syntax", label: "SQL Syntax" },
  { id: "query_explanation", label: "Query" },
  { id: "sql_error", label: "SQL Error" },
  { id: "visualizer", label: "Visualizer" },
  { id: "practice", label: "Practice" },
];

export function SuggestedQuestions({
  context,
  activeMode,
  dynamicFollowups,
  disabled,
  onSelectMode,
  onAskQuestion,
}: SuggestedQuestionsProps) {
  const contextualPrompts = getSuggestedQuestionsForContext(context);

  return (
    <div className="space-y-2.5 border-b border-slate-800/80 px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-1">
        {MODE_OPTIONS.map((mode) => (
          <button
            key={mode.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectMode(mode.id)}
            className={cn(
              "rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
              activeMode === mode.id
                ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200",
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {dynamicFollowups && dynamicFollowups.length > 0
          ? dynamicFollowups.map((item) => (
              <button
                key={item}
                type="button"
                disabled={disabled}
                onClick={() => onAskQuestion(item, activeMode)}
                className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:opacity-50"
              >
                <Sparkles className="h-2.5 w-2.5 shrink-0" />
                <span>{item}</span>
              </button>
            ))
          : contextualPrompts.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={disabled}
                onClick={() => onAskQuestion(item.prompt, item.mode)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200 disabled:opacity-50"
              >
                <Sparkles className="h-2.5 w-2.5 shrink-0 text-cyan-400" />
                <span>{item.label}</span>
              </button>
            ))}
      </div>
    </div>
  );
}

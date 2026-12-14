import { useState } from "react";
import { GraduationCap, HelpCircle, Lightbulb, Sparkles } from "lucide-react";
import type { DifficultyLevel, PracticeFormat } from "@/types/ai";

interface PracticeQuestionCardProps {
  disabled?: boolean;
  defaultDifficulty?: DifficultyLevel;
  currentSql?: string;
  onRequestPractice: (params: {
    difficulty: DifficultyLevel;
    questionType: PracticeFormat;
    requestKind: "question" | "hint" | "solution";
    studentAttempt?: string;
  }) => void;
}

const FORMAT_OPTIONS: Array<{ value: PracticeFormat; label: string }> = [
  { value: "query_writing", label: "Write SQL" },
  { value: "predict_output", label: "Predict Output" },
  { value: "find_error", label: "Find Error" },
  { value: "conceptual", label: "Conceptual" },
];

export function PracticeQuestionCard({
  disabled,
  defaultDifficulty = "Beginner",
  currentSql,
  onRequestPractice,
}: PracticeQuestionCardProps) {
  const [difficulty, setDifficulty] =
    useState<DifficultyLevel>(defaultDifficulty);
  const [questionType, setQuestionType] =
    useState<PracticeFormat>("query_writing");

  return (
    <div className="mx-4 mt-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <GraduationCap className="h-4 w-4 text-cyan-400" />
          <span>Practice Coach</span>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          University DB
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select
          aria-label="Practice difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500/50 focus:outline-none"
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          aria-label="Practice question format"
          value={questionType}
          onChange={(e) => setQuestionType(e.target.value as PracticeFormat)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500/50 focus:outline-none"
        >
          {FORMAT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onRequestPractice({
              difficulty,
              questionType,
              requestKind: "question",
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>New Question</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onRequestPractice({
              difficulty,
              questionType,
              requestKind: "hint",
              studentAttempt: currentSql,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20 disabled:opacity-50"
        >
          <Lightbulb className="h-3.5 w-3.5" />
          <span>Hint</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onRequestPractice({
              difficulty,
              questionType,
              requestKind: "solution",
              studentAttempt: currentSql,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100 disabled:opacity-50"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Solution</span>
        </button>
      </div>
    </div>
  );
}

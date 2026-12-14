import { BookOpen, Database, Globe, Layers } from "lucide-react";
import type { AIContextPayload, ContextSource } from "@/types/ai";
import { cn } from "@/utils/cn";

interface ContextIndicatorProps {
  context: AIContextPayload;
  availableSources: ContextSource[];
  activeSource: ContextSource;
  onSelectSource: (source: ContextSource) => void;
}

const SOURCE_LABELS: Record<
  ContextSource,
  { label: string; icon: typeof Globe }
> = {
  lesson: { label: "Lesson", icon: BookOpen },
  visualizer: { label: "Visualizer", icon: Layers },
  playground: { label: "Playground", icon: Database },
  general: { label: "General", icon: Globe },
};

export function ContextIndicator({
  context,
  availableSources,
  activeSource,
  onSelectSource,
}: ContextIndicatorProps) {
  let detailText = "University Database reference active";
  if (activeSource === "visualizer" && context.visualizer) {
    detailText = `${context.visualizer.trace_title ?? "Execution Trace"} · Step ${context.visualizer.step_index + 1}/${context.visualizer.total_steps}`;
  } else if (activeSource === "playground" && context.playground) {
    const tableCount = context.playground.schema_tables?.length ?? 0;
    detailText = context.playground.last_error
      ? `Playground (${tableCount} tables) · Error ready to diagnose`
      : `Playground (${tableCount} tables · Session isolated)`;
  } else if (activeSource === "lesson" && context.lesson) {
    detailText = `${context.lesson.topic_title ?? "Active Topic"}${context.lesson.level ? ` · ${context.lesson.level}` : ""}`;
  }

  return (
    <div className="space-y-2 border-b border-slate-800/80 bg-slate-950/70 px-4 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Grounded Context
        </span>
        {availableSources.length > 1 ? (
          <div className="flex flex-wrap items-center gap-1">
            {availableSources.map((src) => {
              const meta = SOURCE_LABELS[src];
              const Icon = meta.icon;
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => onSelectSource(src)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                    activeSource === src
                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                      : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200",
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <p className="truncate text-xs text-slate-300" title={detailText}>
        {detailText}
      </p>
    </div>
  );
}

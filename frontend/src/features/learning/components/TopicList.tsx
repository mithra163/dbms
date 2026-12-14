import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import { getTopicPath } from "@/features/learning/data/curriculum";
import type { Topic } from "@/types/curriculum";
import { cn } from "@/utils/cn";

interface TopicListProps {
  chapterId: string;
  topics: Topic[];
  completedSet: ReadonlySet<string>;
  onToggleComplete?: (topicId: string) => void;
  activeTopicId?: string;
}

export function TopicList({
  chapterId,
  topics,
  completedSet,
  onToggleComplete,
  activeTopicId,
}: TopicListProps) {
  return (
    <ul className="divide-y divide-slate-800/70 rounded-lg border border-slate-800/80 bg-slate-950/60">
      {topics.map((topic) => {
        const isCompleted = completedSet.has(topic.id);
        const isActive = activeTopicId === topic.id;

        return (
          <li
            key={topic.id}
            className={cn(
              "flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors",
              isActive
                ? "bg-cyan-500/10"
                : "hover:bg-slate-900/70",
            )}
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              {onToggleComplete ? (
                <button
                  type="button"
                  onClick={() => onToggleComplete(topic.id)}
                  aria-label={
                    isCompleted
                      ? `Mark ${topic.title} as incomplete`
                      : `Mark ${topic.title} as completed`
                  }
                  title={
                    isCompleted ? "Completed (click to toggle)" : "Mark completed"
                  }
                  className="mt-0.5 shrink-0 text-slate-500 transition-colors hover:text-cyan-300"
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                </button>
              ) : (
                <span className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-600" />
                  )}
                </span>
              )}

              <Link
                to={getTopicPath(chapterId, topic.id)}
                className="min-w-0 flex-1 group"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-slate-500">
                    {String(topic.order).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "truncate text-sm font-medium transition-colors",
                      isActive
                        ? "text-cyan-300"
                        : "text-slate-200 group-hover:text-cyan-300",
                    )}
                  >
                    {topic.title}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                  {topic.description}
                </p>
              </Link>
            </div>

            <Link
              to={getTopicPath(chapterId, topic.id)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
            >
              <span>Open</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

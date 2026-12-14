import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { LevelBadge } from "@/features/learning/components/LevelBadge";
import { TopicList } from "@/features/learning/components/TopicList";
import { getTopicPath } from "@/features/learning/data/curriculum";
import type { Chapter } from "@/types/curriculum";
import type { ChapterProgressSummary } from "@/types/progress";
import { cn } from "@/utils/cn";

interface ChapterCardProps {
  chapter: Chapter;
  progressSummary: ChapterProgressSummary;
  completedSet: ReadonlySet<string>;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleTopicComplete?: (topicId: string) => void;
}

export function ChapterCard({
  chapter,
  progressSummary,
  completedSet,
  isExpanded,
  onToggleExpand,
  onToggleTopicComplete,
}: ChapterCardProps) {
  const firstPendingTopic =
    chapter.topics.find((t) => !completedSet.has(t.id)) ?? chapter.topics[0];

  return (
    <Card className="overflow-hidden">
      <div className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-cyan-400">
                CHAPTER {String(chapter.number).padStart(2, "0")}
              </span>
              <LevelBadge level={chapter.level} />
              {progressSummary.isCompleted ? (
                <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed
                </span>
              ) : null}
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-100 sm:text-lg">
                {chapter.title}
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-slate-400">
                {chapter.description}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {firstPendingTopic ? (
              <Link
                to={getTopicPath(chapter.id, firstPendingTopic.id)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
              >
                {progressSummary.completedTopics > 0 &&
                !progressSummary.isCompleted
                  ? "Resume"
                  : "Start Chapter"}
              </Link>
            ) : null}

            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              aria-controls={`chapter-topics-${chapter.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
            >
              <span>
                {isExpanded ? "Hide" : "Topics"} ({chapter.topics.length})
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  isExpanded && "rotate-180",
                )}
              />
            </button>
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar
            value={progressSummary.completedTopics}
            max={progressSummary.totalTopics}
            size="sm"
            label={`${progressSummary.completedTopics} of ${progressSummary.totalTopics} topics completed`}
            showPercentage
          />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            id={`chapter-topics-${chapter.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="overflow-hidden border-t border-slate-800/80 bg-slate-900/40"
          >
            <div className="p-4 sm:p-5">
              <TopicList
                chapterId={chapter.id}
                topics={chapter.topics}
                completedSet={completedSet}
                onToggleComplete={onToggleTopicComplete}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Card>
  );
}

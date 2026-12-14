import { CheckCircle2, RotateCcw, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  DBMS_CURRICULUM,
  getTopicPath,
  LevelBadge,
  useLearningProgress,
} from "@/features/learning";
import type { LearningLevel } from "@/types/curriculum";

const LEVELS: LearningLevel[] = ["Beginner", "Intermediate", "Advanced"];

export function ProgressPage() {
  const { overall, getChapterProgress, resetSampleProgress, progress } =
    useLearningProgress();

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="accent">Progress Foundation</StatusBadge>
            <StatusBadge tone="neutral">Sample Progress Active</StatusBadge>
          </div>
          <h2 className="text-xl font-semibold text-slate-100">
            My DBMS Progress
          </h2>
          <p className="max-w-2xl text-sm text-slate-400">
            Tracks chapter completion, topic completion, and recently accessed
            lessons locally via a persistence adapter ready for backend sync.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-300">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <span className="font-mono">
              {overall.completedTopics}/{overall.totalTopics} Topics (
              {overall.percentage}%)
            </span>
          </div>

          <button
            type="button"
            onClick={resetSampleProgress}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </Card>

      {/* Level Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        {LEVELS.map((level) => {
          const item = overall.byLevel[level];
          return (
            <Card key={level} className="p-5">
              <div className="flex items-center justify-between">
                <LevelBadge level={level} />
                <span className="font-mono text-xs text-slate-400">
                  {item.completedChapters}/{item.totalChapters} chapters
                </span>
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-slate-100">
                {item.percentage}%
              </p>
              <ProgressBar
                value={item.completedTopics}
                max={item.totalTopics}
                size="sm"
                label={`${item.completedTopics} of ${item.totalTopics} topics`}
                className="mt-3"
              />
            </Card>
          );
        })}
      </div>

      {/* Chapter-by-chapter Breakdown */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="Chapter Breakdown"
          title="Completion by Chapter"
          description="Click any chapter to open its next topic or mark topics complete inside the Chapter Explorer."
        />

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {DBMS_CURRICULUM.map((chapter) => {
            const summary = getChapterProgress(chapter);
            const nextTopic =
              chapter.topics.find(
                (t) => !progress.completedTopicIds.includes(t.id),
              ) ?? chapter.topics[0];

            return (
              <Link
                key={chapter.id}
                to={getTopicPath(chapter.id, nextTopic.id)}
                className="group block"
              >
                <Card interactive className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-400">
                      CH {String(chapter.number).padStart(2, "0")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {summary.isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : null}
                      <LevelBadge level={chapter.level} />
                    </div>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-100 group-hover:text-cyan-300">
                    {chapter.title}
                  </h3>
                  <ProgressBar
                    value={summary.completedTopics}
                    max={summary.totalTopics}
                    size="sm"
                    label={`${summary.completedTopics}/${summary.totalTopics} topics`}
                    showPercentage
                    className="mt-3"
                  />
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

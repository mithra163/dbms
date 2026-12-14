import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  Play,
  TerminalSquare,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  DBMS_CURRICULUM,
  getTopicById,
  getTopicPath,
  LevelBadge,
  useLearningProgress,
} from "@/features/learning";
import type { HealthCheckState } from "@/hooks/useHealthCheck";
import type { LearningLevel } from "@/types/curriculum";

interface DashboardPageProps {
  health: HealthCheckState;
}

const LEARNING_JOURNEY: Array<{
  level: LearningLevel;
  range: string;
  summary: string;
}> = [
  {
    level: "Beginner",
    range: "Chapters 1–6",
    summary:
      "Relational foundations, DDL, DML, DQL projections, WHERE filtering, and sorting.",
  },
  {
    level: "Intermediate",
    range: "Chapters 7–12",
    summary:
      "Aggregates, GROUP BY/HAVING, SQL joins, subqueries, constraints, and set operations.",
  },
  {
    level: "Advanced",
    range: "Chapters 13–15",
    summary:
      "Views, indexes, CTEs, window functions, ACID transactions, and normalization through BCNF.",
  },
];

export function DashboardPage({ health }: DashboardPageProps) {
  const { progress, overall, getChapterProgress } = useLearningProgress();

  const continueEntry =
    (progress.lastAccessedTopicId
      ? getTopicById(progress.lastAccessedTopicId)
      : undefined) ?? getTopicById("ch-01-data-and-information");

  const recentEntries = progress.recentTopicIds
    .map((id) => getTopicById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <div className="space-y-8">
      {/* Welcome & Continue Learning */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="relative overflow-hidden p-6 sm:p-7 lg:col-span-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="accent">Welcome Back</StatusBadge>
            <StatusBadge tone="neutral">
              {overall.totalChapters} Chapters · {overall.totalTopics} Topics
            </StatusBadge>
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Don&apos;t just learn SQL syntax.{" "}
            <span className="text-cyan-400">See how SQL works.</span>
          </h2>

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
            Master Database Management Systems from relational fundamentals and
            basic queries through joins, subqueries, transactions, and BCNF
            normalization.
          </p>

          <div className="mt-5 max-w-xl">
            <ProgressBar
              value={overall.completedTopics}
              max={overall.totalTopics}
              label={`Overall DBMS Progress (${overall.completedTopics} of ${overall.totalTopics} topics)`}
              showPercentage
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
            >
              <BookOpen className="h-4 w-4" />
              <span>Explore Curriculum</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/playground"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              <TerminalSquare className="h-4 w-4 text-cyan-400" />
              <span>SQL Playground</span>
            </Link>

            <Link
              to="/ai-teacher"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              <Bot className="h-4 w-4 text-cyan-400" />
              <span>AI Teacher</span>
            </Link>
          </div>
        </Card>

        {/* Continue Learning Card */}
        <Card className="flex flex-col justify-between p-6 lg:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Continue Learning
              </span>
              {continueEntry ? (
                <LevelBadge level={continueEntry.chapter.level} />
              ) : null}
            </div>

            {continueEntry ? (
              <div className="space-y-1.5">
                <p className="font-mono text-xs text-slate-400">
                  Chapter {String(continueEntry.chapter.number).padStart(2, "0")}{" "}
                  · {continueEntry.chapter.title}
                </p>
                <h3 className="text-lg font-semibold text-slate-100">
                  {continueEntry.topic.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  {continueEntry.topic.description}
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-4">
            {continueEntry ? (
              <Link
                to={getTopicPath(
                  continueEntry.chapter.id,
                  continueEntry.topic.id,
                )}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/25"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Resume Topic</span>
              </Link>
            ) : null}

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                API:{" "}
                <strong className="font-mono text-slate-300">
                  {health.status === "healthy"
                    ? `${health.data?.database.dialect ?? "sqlite"} online`
                    : health.status}
                </strong>
              </span>
              <Link to="/progress" className="text-cyan-400 hover:underline">
                View Progress
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Calm Progress Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-6">
          <span>
            Chapters:{" "}
            <strong className="font-mono text-slate-100">
              {overall.completedChapters}/{overall.totalChapters}
            </strong>
          </span>
          <span>
            Topics Completed:{" "}
            <strong className="font-mono text-emerald-400">
              {overall.completedTopics}/{overall.totalTopics}
            </strong>
          </span>
          <span>
            Progress:{" "}
            <strong className="font-mono text-cyan-300">
              {overall.percentage}%
            </strong>
          </span>
        </div>

        <Link
          to="/learn/ch-05/ch-05-where"
          className="inline-flex items-center gap-1.5 font-medium text-cyan-300 hover:underline"
        >
          <Play className="h-3 w-3" />
          <span>Watch WHERE Filtering Animation</span>
        </Link>
      </div>

      {/* Progress Visualization + Recently Accessed */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Beginner-to-Advanced Learning Journey
              </h3>
            </div>
            <Link
              to="/progress"
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              Details
            </Link>
          </div>

          <div className="mt-4 space-y-4">
            {LEARNING_JOURNEY.map((stage) => {
              const levelSummary = overall.byLevel[stage.level];
              return (
                <div
                  key={stage.level}
                  className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <LevelBadge level={stage.level} />
                      <span className="font-mono text-xs text-slate-400">
                        {stage.range}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-300">
                      {levelSummary.completedTopics}/{levelSummary.totalTopics}{" "}
                      topics
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{stage.summary}</p>
                  <ProgressBar
                    value={levelSummary.completedTopics}
                    max={levelSummary.totalTopics}
                    size="sm"
                    className="mt-3"
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Recently Accessed Topics
              </h3>
            </div>
            <Link
              to="/learn"
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              Browse All
            </Link>
          </div>

          {recentEntries.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              No topics opened yet. Pick any chapter to begin.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-800/80 rounded-lg border border-slate-800/80 bg-slate-950/60">
              {recentEntries.map(({ chapter, topic }) => (
                <li key={topic.id}>
                  <Link
                    to={getTopicPath(chapter.id, topic.id)}
                    className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-900/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-200">
                        {topic.title}
                      </p>
                      <p className="truncate font-mono text-xs text-slate-400">
                        Ch {String(chapter.number).padStart(2, "0")} ·{" "}
                        {chapter.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Chapter Overview */}
      <section className="space-y-4">
        <SectionHeader
          eyebrow="Curriculum Overview"
          title="All 15 DBMS Chapters"
          description="Jump straight into any chapter or open the Chapter Explorer to search and browse individual topics."
          action={
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
            >
              <span>Open Chapter Explorer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {DBMS_CURRICULUM.map((chapter) => {
            const summary = getChapterProgress(chapter);
            const targetTopic =
              chapter.topics.find(
                (t) => !progress.completedTopicIds.includes(t.id),
              ) ?? chapter.topics[0];

            return (
              <Link
                key={chapter.id}
                to={getTopicPath(chapter.id, targetTopic.id)}
                className="group block"
              >
                <Card
                  interactive
                  className="flex h-full flex-col justify-between p-4"
                >
                  <div>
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

                    <h3 className="mt-2 text-sm font-semibold text-slate-100 transition-colors group-hover:text-cyan-300">
                      {chapter.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {chapter.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2">
                    <ProgressBar
                      value={summary.completedTopics}
                      max={summary.totalTopics}
                      size="sm"
                      label={`${summary.completedTopics}/${summary.totalTopics} topics`}
                      showPercentage
                    />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

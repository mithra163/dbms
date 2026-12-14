import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Circle,
  Code2,
  Cpu,
  Database,
  Eye,
  Film,
  HelpCircle,
  KeyRound,
  Layers,
  Lightbulb,
  Link2,
  ListChecks,
  PlaySquare,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAITeacher } from "@/features/ai-teacher";
import { LevelBadge } from "@/features/learning/components/LevelBadge";
import {
  getTopicById,
  getTopicPath,
} from "@/features/learning/data/curriculum";
import { getUniversityTables } from "@/features/learning/data/universityDatabase";
import {
  isTopicVisualizable,
  SqlVisualizerWorkspace,
} from "@/features/visualizer";
import type { AdjacentTopics, Chapter, Topic } from "@/types/curriculum";
import type {
  DatabaseTable,
  LessonContent,
  PracticeExercise,
} from "@/types/lesson";
import { cn } from "@/utils/cn";

interface LessonLayoutProps {
  chapter: Chapter;
  topic: Topic;
  lesson: LessonContent;
  adjacent: AdjacentTopics;
  isCompleted: boolean;
  onToggleComplete: () => void;
}

function SchemaTableView({ table }: { table: DatabaseTable }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-cyan-300">
            {table.name}
          </span>
          <span className="text-xs text-slate-400">— {table.description}</span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {table.rows.length} rows
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              {table.columns.map((col) => (
                <th
                  key={col.name}
                  className="px-3.5 py-2.5 align-top font-mono text-slate-200"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold">{col.name}</span>
                    {col.key ? (
                      <span
                        title={
                          col.references
                            ? `${col.key} -> ${col.references}`
                            : col.key
                        }
                        className={cn(
                          "inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold",
                          col.key === "PK"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-cyan-500/15 text-cyan-300",
                        )}
                      >
                        <KeyRound className="h-2.5 w-2.5" />
                        {col.key}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 text-[10px] font-normal text-slate-500">
                    {col.dataType}
                    {col.nullable === false ? " NOT NULL" : ""}
                    {col.references ? ` -> ${col.references}` : ""}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {table.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-slate-900/40">
                {row.map((cell, colIdx) => (
                  <td
                    key={colIdx}
                    className="px-3.5 py-2 font-mono text-slate-300"
                  >
                    {cell === null ? (
                      <span className="italic text-slate-500">NULL</span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OutputTableView({
  columns,
  rows,
}: {
  columns: string[];
  rows: Array<Array<string | number | null>>;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-400">
        0 rows returned ({columns.join(", ")})
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/80">
            {columns.map((col) => (
              <th
                key={col}
                className="px-3.5 py-2 font-mono font-semibold text-slate-200"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-slate-900/40">
              {row.map((cell, colIdx) => (
                <td
                  key={colIdx}
                  className="px-3.5 py-2 font-mono text-slate-300"
                >
                  {cell === null ? (
                    <span className="italic text-slate-500">NULL</span>
                  ) : (
                    String(cell)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExerciseCard({ exercise }: { exercise: PracticeExercise }) {
  const [showSolution, setShowSolution] = useState(false);

  const badgeTone =
    exercise.difficulty === "Beginner"
      ? "success"
      : exercise.difficulty === "Intermediate"
        ? "accent"
        : "warning";

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge tone={badgeTone}>{exercise.difficulty}</StatusBadge>
        <button
          type="button"
          onClick={() => setShowSolution((prev) => !prev)}
          aria-expanded={showSolution}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{showSolution ? "Hide Solution" : "Show Solution"}</span>
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              showSolution && "rotate-180",
            )}
          />
        </button>
      </div>

      <p className="text-sm leading-relaxed text-slate-200">{exercise.prompt}</p>
      <p className="text-xs text-slate-400">
        <span className="font-semibold text-slate-300">Hint:</span>{" "}
        {exercise.hint}
      </p>

      {showSolution ? (
        <div className="space-y-2 border-t border-slate-800/80 pt-3">
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-emerald-200">
            <code>{exercise.solutionSql}</code>
          </pre>
          <p className="text-xs leading-relaxed text-slate-300">
            {exercise.solutionExplanation}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function LessonLayout({
  chapter,
  topic,
  lesson,
  adjacent,
  isCompleted,
  onToggleComplete,
}: LessonLayoutProps) {
  const navigate = useNavigate();
  const { sendMessage } = useAITeacher();
  const [selectedTableTab, setSelectedTableTab] = useState(0);
  const [activeLessonTab, setActiveLessonTab] = useState<
    "visual" | "learn" | "practice"
  >("visual");

  const tables: DatabaseTable[] = [
    ...getUniversityTables(lesson.universityTableIds),
    ...(lesson.supplementaryTables ?? []),
  ];

  useEffect(() => {
    setSelectedTableTab(0);
    setActiveLessonTab("visual");
  }, [topic.id]);

  const activeTable = tables[selectedTableTab] ?? tables[0];

  const prerequisiteLinks = lesson.prerequisiteTopicIds
    .map((id) => getTopicById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const relatedLinks = lesson.relatedTopicIds
    .map((id) => getTopicById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <article className="space-y-6">
      {/* A. Introduction */}
      <Card className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                to="/learn"
                className="font-mono text-cyan-400 hover:underline"
              >
                Chapter {String(chapter.number).padStart(2, "0")}:{" "}
                {chapter.title}
              </Link>
              <span className="text-slate-600">/</span>
              <span className="font-mono text-slate-400">
                Topic {String(topic.order).padStart(2, "0")}
              </span>
              <LevelBadge level={chapter.level} />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-slate-50">
              {lesson.title}
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {lesson.simpleDefinition}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleComplete}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
              isCompleted
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20"
                : "border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-500/40 hover:text-cyan-300",
            )}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <Circle className="h-4 w-4 text-slate-400" />
            )}
            <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          {/* Calm 3-Tab Switcher so students aren't overwhelmed by scrolling */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Lesson sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeLessonTab === "visual"}
              onClick={() => setActiveLessonTab("visual")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
                activeLessonTab === "visual"
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
              )}
            >
              <Film className="h-3.5 w-3.5" />
              <span>Visual Animation</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeLessonTab === "learn"}
              onClick={() => setActiveLessonTab("learn")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
                activeLessonTab === "learn"
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
              )}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Concept &amp; Syntax</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeLessonTab === "practice"}
              onClick={() => setActiveLessonTab("practice")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
                activeLessonTab === "practice"
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
              )}
            >
              <PlaySquare className="h-3.5 w-3.5" />
              <span>Examples &amp; Practice</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void sendMessage(
                  `Explain ${lesson.title} more simply with an intuitive example.`,
                  { source: "lesson", mode: "concept", open: true },
                )
              }
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-950 px-3 py-1 text-xs text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
            >
              <Bot className="h-3 w-3 text-cyan-400" />
              <span>Explain simply</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void sendMessage(
                  `Give me a practice question on ${lesson.title} without revealing the answer yet.`,
                  { source: "lesson", mode: "practice", open: true },
                )
              }
              className="rounded-full border border-slate-800 bg-slate-950 px-3 py-1 text-xs text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
            >
              Practice question
            </button>
          </div>
        </div>
      </Card>

      {activeLessonTab === "visual" ? (
        <div className="space-y-5">
          {isTopicVisualizable(topic.id) ? (
            <SqlVisualizerWorkspace
              topicId={topic.id}
              lessonExecutionSteps={lesson.executionSteps}
            />
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Real-World Analogy</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {lesson.analogy}
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Why It Matters</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {lesson.whyItMatters}
              </p>
            </Card>
          </div>

          {lesson.workedExamples[0] ? (
            <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-300 sm:text-sm">
                Want to test <strong className="text-slate-100">{lesson.title}</strong> with your own tables and rows?
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate("/playground", {
                    state: {
                      initialQuery: lesson.workedExamples[0].sqlQuery,
                      sourceLessonTitle: lesson.title,
                      sourceTopicId: topic.id,
                      sourceChapterId: chapter.id,
                    },
                  })
                }
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
              >
                <PlaySquare className="h-3.5 w-3.5" />
                <span>Try &amp; Animate in Playground</span>
              </button>
            </Card>
          ) : null}
        </div>
      ) : null}

      {activeLessonTab === "learn" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <Lightbulb className="h-3.5 w-3.5" />
                <span>Real-World Analogy</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {lesson.analogy}
              </p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Why It Matters</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {lesson.whyItMatters}
              </p>
            </Card>
          </div>

      {/* B. Concept Explanation */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <BookOpen className="h-4 w-4 text-cyan-400" />
          <h3>Concept Explanation</h3>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Deep Dive
            </h4>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {lesson.explanation}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                How It Works Conceptually
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {lesson.howItWorks}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                When To Use It
              </h4>
              <ul className="mt-2 space-y-1.5">
                {lesson.whenToUse.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {lesson.terminology.length > 0 ? (
          <div className="border-t border-slate-800/80 pt-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Key Terminology
            </h4>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {lesson.terminology.map((item) => (
                <div
                  key={item.term}
                  className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3"
                >
                  <p className="font-mono text-xs font-semibold text-slate-100">
                    {item.term}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      {/* C. Syntax */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Code2 className="h-4 w-4 text-cyan-400" />
          <h3>Syntax &amp; Components</h3>
        </div>

        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-sm leading-relaxed text-cyan-100">
          <code>{lesson.generalSyntax}</code>
        </pre>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {lesson.syntaxComponents.map((comp) => (
            <div
              key={comp.token}
              className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <code className="font-mono text-xs font-semibold text-cyan-300">
                  {comp.token}
                </code>
                <span
                  className={cn(
                    "font-mono text-[10px] uppercase",
                    comp.required ? "text-amber-300" : "text-slate-500",
                  )}
                >
                  {comp.required ? "Required" : "Optional"}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {comp.explanation}
              </p>
            </div>
          ))}
        </div>

        {lesson.syntaxVariations && lesson.syntaxVariations.length > 0 ? (
          <div className="space-y-2 border-t border-slate-800/80 pt-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Syntax Variations
            </h4>
            <div className="grid gap-3 md:grid-cols-2">
              {lesson.syntaxVariations.map((variation) => (
                <div
                  key={variation.label}
                  className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5"
                >
                  <p className="text-xs font-semibold text-slate-200">
                    {variation.label}
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded border border-slate-800 bg-slate-950 p-2.5 font-mono text-xs text-cyan-100">
                    <code>{variation.syntax}</code>
                  </pre>
                  <p className="mt-2 text-xs text-slate-400">
                    {variation.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      {/* D. Sample University Database */}
      {activeTable ? (
        <Card className="p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
              <Database className="h-4 w-4 text-cyan-400" />
              <h3>Sample Database Tables</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {tables.map((tbl, idx) => (
                <button
                  key={tbl.name}
                  type="button"
                  onClick={() => setSelectedTableTab(idx)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors",
                    selectedTableTab === idx
                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200",
                  )}
                >
                  {tbl.name}
                </button>
              ))}
            </div>
          </div>

          <SchemaTableView table={activeTable} />
        </Card>
      ) : null}
        </div>
      ) : null}

      {activeLessonTab === "practice" ? (
        <div className="space-y-6">
      {/* E. Worked Examples */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Layers className="h-4 w-4 text-cyan-400" />
          <h3>Worked Examples</h3>
        </div>

        <div className="space-y-5">
          {lesson.workedExamples.map((example, idx) => {
            const levelTone =
              example.level === "Simple"
                ? "success"
                : example.level === "Intermediate"
                  ? "accent"
                  : "warning";

            return (
              <div
                key={example.title}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-cyan-400">
                      Example {idx + 1}
                    </span>
                    <StatusBadge tone={levelTone}>{example.level}</StatusBadge>
                    <h4 className="text-sm font-semibold text-slate-100">
                      {example.title}
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {example.inputTables.map((tbl) => (
                      <span
                        key={tbl}
                        className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {tbl}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                  <strong className="text-slate-100">Problem:</strong>{" "}
                  {example.problemStatement}
                </p>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        SQL Query
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/playground", {
                            state: {
                              initialQuery: example.sqlQuery,
                              sourceLessonTitle: lesson.title,
                              sourceTopicId: topic.id,
                              sourceChapterId: chapter.id,
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20"
                      >
                        <PlaySquare className="h-3 w-3" />
                        <span>Try this query in Playground</span>
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
                      <code>{example.sqlQuery}</code>
                    </pre>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {example.queryExplanation}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Expected Output
                    </p>
                    <OutputTableView
                      columns={example.expectedOutput.columns}
                      rows={example.expectedOutput.rows}
                    />
                    {example.expectedOutput.note ? (
                      <p className="text-xs italic text-slate-400">
                        {example.expectedOutput.note}
                      </p>
                    ) : null}
                    <p className="text-xs leading-relaxed text-slate-300">
                      {example.outputExplanation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* F. Logical Execution Understanding */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <h3>Logical Execution Understanding</h3>
          </div>
          <StatusBadge tone={isTopicVisualizable(topic.id) ? "success" : "neutral"}>
            {isTopicVisualizable(topic.id)
              ? "Synced With Interactive Visualizer"
              : "Conceptual DBMS Topic"}
          </StatusBadge>
        </div>

        <ol className="grid gap-2.5 sm:grid-cols-2">
          {lesson.executionSteps.map((step, idx) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-300"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 font-mono text-[11px] font-semibold text-cyan-300">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      {/* G. Common Mistakes */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          <h3>Common Mistakes</h3>
        </div>

        <div className="space-y-4">
          {lesson.commonMistakes.map((mistake) => (
            <div
              key={mistake.title}
              className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3"
            >
              <h4 className="text-sm font-semibold text-amber-300">
                {mistake.title}
              </h4>
              <p className="text-xs leading-relaxed text-slate-300">
                {mistake.whyItOccurs}
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <span className="font-mono text-[11px] uppercase text-rose-400">
                    Incorrect
                  </span>
                  <pre className="mt-1 overflow-x-auto rounded-lg border border-rose-500/25 bg-slate-950 p-3 font-mono text-xs text-rose-200">
                    <code>{mistake.incorrectSql}</code>
                  </pre>
                </div>

                <div>
                  <span className="font-mono text-[11px] uppercase text-emerald-400">
                    Corrected
                  </span>
                  <pre className="mt-1 overflow-x-auto rounded-lg border border-emerald-500/25 bg-slate-950 p-3 font-mono text-xs text-emerald-200">
                    <code>{mistake.correctedSql}</code>
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* H. Practice Exercises */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
            <PlaySquare className="h-4 w-4 text-cyan-400" />
            <h3>Practice Exercises</h3>
          </div>
          <Link
            to="/playground"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
          >
            <span>Open SQL Playground</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {lesson.practiceExercises.map((exercise) => (
            <ExerciseCard
              key={`${topic.id}-${exercise.difficulty}`}
              exercise={exercise}
            />
          ))}
        </div>
      </Card>

      {/* I. Related Topics */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Link2 className="h-4 w-4 text-cyan-400" />
          <h3>Prerequisites &amp; Related Topics</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Prerequisites
            </p>
            {prerequisiteLinks.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                None — great starting point!
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {prerequisiteLinks.map((item) => (
                  <Link
                    key={item.topic.id}
                    to={getTopicPath(item.chapter.id, item.topic.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
                  >
                    <ListChecks className="h-3 w-3 text-cyan-400" />
                    <span>{item.topic.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Related Lessons
            </p>
            {relatedLinks.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Explore adjacent chapters in the curriculum.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {relatedLinks.map((item) => (
                  <Link
                    key={item.topic.id}
                    to={getTopicPath(item.chapter.id, item.topic.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
                  >
                    <ArrowRight className="h-3 w-3 text-cyan-400" />
                    <span>{item.topic.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
        </div>
      ) : null}

      {/* Previous & Next Topic Navigation */}
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        {adjacent.previous ? (
          <Link
            to={getTopicPath(
              adjacent.previous.chapter.id,
              adjacent.previous.topic.id,
            )}
            className="group flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-4 py-2.5 transition-colors hover:border-slate-700 hover:bg-slate-900"
          >
            <ArrowLeft className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-cyan-300" />
            <div className="text-left">
              <span className="block font-mono text-[11px] uppercase text-slate-500">
                Previous Topic
              </span>
              <span className="block text-sm font-medium text-slate-200 group-hover:text-cyan-300">
                {adjacent.previous.topic.title}
              </span>
            </div>
          </Link>
        ) : (
          <div className="text-xs text-slate-500">Start of DBMS Curriculum</div>
        )}

        {adjacent.next ? (
          <Link
            to={getTopicPath(adjacent.next.chapter.id, adjacent.next.topic.id)}
            className="group flex items-center justify-end gap-3 rounded-lg border border-slate-800 bg-slate-950 px-4 py-2.5 text-right transition-colors hover:border-cyan-500/40 hover:bg-slate-900"
          >
            <div>
              <span className="block font-mono text-[11px] uppercase text-slate-500">
                Next Topic
              </span>
              <span className="block text-sm font-medium text-slate-200 group-hover:text-cyan-300">
                {adjacent.next.topic.title}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
          </Link>
        ) : (
          <div className="text-xs text-emerald-400">End of DBMS Curriculum</div>
        )}
      </Card>
    </article>
  );
}

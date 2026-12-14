import { useMemo, useState } from "react";
import { BookOpen, ChevronsDownUp, ChevronsUpDown, Search, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  ChapterCard,
  DBMS_CURRICULUM,
  useLearningProgress,
} from "@/features/learning";
import type { LearningLevel } from "@/types/curriculum";
import { cn } from "@/utils/cn";

const LEVEL_FILTERS: Array<"All" | LearningLevel> = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

export function LearnDbmsPage() {
  const {
    completedSet,
    overall,
    getChapterProgress,
    toggleTopicCompletion,
  } = useLearningProgress();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<"All" | LearningLevel>(
    "All",
  );
  const [expandedChapterIds, setExpandedChapterIds] = useState<string[]>([
    "ch-01-intro-dbms",
    "ch-04-dql",
  ]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredChapters = useMemo(() => {
    return DBMS_CURRICULUM.filter((chapter) => {
      if (selectedLevel !== "All" && chapter.level !== selectedLevel) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const chapterMatches =
        chapter.title.toLowerCase().includes(normalizedQuery) ||
        chapter.description.toLowerCase().includes(normalizedQuery) ||
        `chapter ${chapter.number}`.includes(normalizedQuery);

      const topicMatches = chapter.topics.some(
        (topic) =>
          topic.title.toLowerCase().includes(normalizedQuery) ||
          topic.description.toLowerCase().includes(normalizedQuery),
      );

      return chapterMatches || topicMatches;
    }).map((chapter) => {
      if (!normalizedQuery) {
        return chapter;
      }
      const chapterDirectlyMatched =
        chapter.title.toLowerCase().includes(normalizedQuery) ||
        chapter.description.toLowerCase().includes(normalizedQuery) ||
        `chapter ${chapter.number}`.includes(normalizedQuery);

      if (chapterDirectlyMatched) {
        return chapter;
      }

      return {
        ...chapter,
        topics: chapter.topics.filter(
          (topic) =>
            topic.title.toLowerCase().includes(normalizedQuery) ||
            topic.description.toLowerCase().includes(normalizedQuery),
        ),
      };
    });
  }, [normalizedQuery, selectedLevel]);

  const toggleExpand = (chapterId: string) => {
    setExpandedChapterIds((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId],
    );
  };

  const expandAllVisible = () => {
    setExpandedChapterIds(filteredChapters.map((ch) => ch.id));
  };

  const collapseAll = () => {
    setExpandedChapterIds([]);
  };

  return (
    <div className="space-y-6">
      {/* Explorer Header */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>DBMS Chapter Explorer</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-100 sm:text-2xl">
              Complete 15-Chapter SQL &amp; DBMS Curriculum
            </h2>
            <p className="max-w-2xl text-sm text-slate-400">
              Explore {overall.totalChapters} chapters and {overall.totalTopics}{" "}
              topics across Beginner, Intermediate, and Advanced levels. Every
              topic is independently accessible.
            </p>
          </div>

          <div className="w-full max-w-xs space-y-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
            <ProgressBar
              value={overall.completedTopics}
              max={overall.totalTopics}
              size="sm"
              label={`${overall.completedTopics} / ${overall.totalTopics} topics completed`}
              showPercentage
            />
            <p className="font-mono text-xs text-slate-400">
              {overall.completedChapters} of {overall.totalChapters} chapters
              finished
            </p>
          </div>
        </div>
      </Card>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search chapters or topics (e.g. JOIN, WHERE, BCNF)..."
            aria-label="Search chapters and topics"
            className="w-full rounded-lg border border-slate-800 bg-slate-900/90 py-2 pr-9 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Filter chapters by learning level"
          >
            {LEVEL_FILTERS.map((level) => {
              const active = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedLevel(level)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                      : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200",
                  )}
                >
                  {level}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 border-l border-slate-800 pl-2">
            <button
              type="button"
              onClick={expandAllVisible}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-700 hover:text-white"
            >
              <ChevronsUpDown className="h-3.5 w-3.5" />
              <span>Expand All</span>
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-700 hover:text-white"
            >
              <ChevronsDownUp className="h-3.5 w-3.5" />
              <span>Collapse</span>
            </button>
          </div>
        </div>
      </div>

      {/* Chapters List */}
      {filteredChapters.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-medium text-slate-200">
            No matching DBMS chapters or topics found for &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedLevel("All");
            }}
            className="mt-3 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-500/40"
          >
            Reset Filters
          </button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredChapters.map((chapter) => {
            const fullChapter =
              DBMS_CURRICULUM.find((item) => item.id === chapter.id) ?? chapter;
            const isExpanded =
              Boolean(normalizedQuery) ||
              expandedChapterIds.includes(chapter.id);

            return (
              <ChapterCard
                key={chapter.id}
                chapter={chapter}
                progressSummary={getChapterProgress(fullChapter)}
                completedSet={completedSet}
                isExpanded={isExpanded}
                onToggleExpand={() => toggleExpand(chapter.id)}
                onToggleTopicComplete={toggleTopicCompletion}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

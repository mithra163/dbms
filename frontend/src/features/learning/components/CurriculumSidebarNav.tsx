import { useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import {
  DBMS_CURRICULUM,
  getTopicPath,
} from "@/features/learning/data/curriculum";
import { cn } from "@/utils/cn";

interface CurriculumSidebarNavProps {
  activeChapterId: string;
  activeTopicId: string;
  completedSet: ReadonlySet<string>;
}

export function CurriculumSidebarNav({
  activeChapterId,
  activeTopicId,
  completedSet,
}: CurriculumSidebarNavProps) {
  const [expandedChapterIds, setExpandedChapterIds] = useState<string[]>([
    activeChapterId,
  ]);

  useEffect(() => {
    setExpandedChapterIds((prev) =>
      prev.includes(activeChapterId) ? prev : [...prev, activeChapterId],
    );
  }, [activeChapterId]);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapterIds((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId],
    );
  };

  return (
    <aside
      aria-label="DBMS curriculum chapters"
      className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3"
    >
      <div className="flex items-center justify-between border-b border-slate-800/80 px-2 pb-2.5">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
          Curriculum
        </span>
        <Link
          to="/learn"
          className="text-xs font-medium text-slate-400 hover:text-cyan-300"
        >
          All Chapters
        </Link>
      </div>

      <div className="mt-2 max-h-[calc(100vh-13rem)] space-y-1 overflow-y-auto pr-1">
        {DBMS_CURRICULUM.map((chapter) => {
          const isOpen = expandedChapterIds.includes(chapter.id);
          const completedCount = chapter.topics.filter((t) =>
            completedSet.has(t.id),
          ).length;

          return (
            <div
              key={chapter.id}
              className="rounded-lg border border-transparent"
            >
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                aria-expanded={isOpen}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors",
                  chapter.id === activeChapterId
                    ? "bg-slate-800/80 text-slate-100"
                    : "text-slate-300 hover:bg-slate-900 hover:text-slate-100",
                )}
              >
                <span className="min-w-0 flex-1 truncate">
                  <span className="mr-1.5 font-mono text-cyan-400">
                    {String(chapter.number).padStart(2, "0")}.
                  </span>
                  {chapter.title}
                </span>
                <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <span>
                    {completedCount}/{chapter.topics.length}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      isOpen && "rotate-180",
                    )}
                  />
                </span>
              </button>

              {isOpen ? (
                <ul className="mt-1 space-y-0.5 pl-3">
                  {chapter.topics.map((topic) => {
                    const isActive = topic.id === activeTopicId;
                    const isDone = completedSet.has(topic.id);

                    return (
                      <li key={topic.id}>
                        <Link
                          to={getTopicPath(chapter.id, topic.id)}
                          className={cn(
                            "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                            isActive
                              ? "bg-cyan-500/15 font-medium text-cyan-300 ring-1 ring-cyan-500/30"
                              : "text-slate-400 hover:bg-slate-900/70 hover:text-slate-200",
                          )}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                          )}
                          <span className="truncate">{topic.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

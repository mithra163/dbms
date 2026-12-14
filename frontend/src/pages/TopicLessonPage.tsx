import { useEffect, useState } from "react";
import { ArrowLeft, ListTree } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import {
  buildLessonAIContext,
  useAITeacher,
} from "@/features/ai-teacher";
import {
  CurriculumSidebarNav,
  getAdjacentTopics,
  getTopicByChapterAndId,
  LessonLayout,
  loadLessonForTopic,
  useLearningProgress,
} from "@/features/learning";
import type { LessonContent } from "@/types/lesson";

export function TopicLessonPage() {
  const { chapterId = "", topicId = "" } = useParams();
  const [mobileCurriculumOpen, setMobileCurriculumOpen] = useState(false);
  const [lesson, setLesson] = useState<LessonContent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const {
    completedSet,
    isTopicCompleted,
    toggleTopicCompletion,
    markTopicAccessed,
  } = useLearningProgress();

  const { setLessonContext } = useAITeacher();
  const resolved = getTopicByChapterAndId(chapterId, topicId);

  useEffect(() => {
    if (!resolved || !lesson || lesson.topicId !== resolved.topic.id) {
      setLessonContext(null);
      return;
    }
    setLessonContext(
      buildLessonAIContext({
        chapter: resolved.chapter,
        topic: resolved.topic,
        lesson,
      }),
    );
    return () => {
      setLessonContext(null);
    };
  }, [lesson, resolved, setLessonContext]);

  useEffect(() => {
    if (!resolved) {
      setLesson(null);
      return;
    }

    let cancelled = false;
    setLoadError(null);
    markTopicAccessed(resolved.topic.id);

    loadLessonForTopic(resolved.chapter, resolved.topic)
      .then((loaded) => {
        if (!cancelled) {
          setLesson(loaded);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load lesson.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chapterId, topicId, resolved?.topic.id, markTopicAccessed]);

  if (!resolved) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-100">
          Topic Not Found
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          The requested DBMS chapter or topic route does not exist in the
          curriculum.
        </p>
        <Link
          to="/learn"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Chapter Explorer</span>
        </Link>
      </Card>
    );
  }

  const { chapter, topic } = resolved;
  const adjacent = getAdjacentTopics(topic.id);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between lg:hidden">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Chapters</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileCurriculumOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200"
        >
          <ListTree className="h-3.5 w-3.5 text-cyan-400" />
          <span>{mobileCurriculumOpen ? "Hide Topics" : "Browse Topics"}</span>
        </button>
      </div>

      {mobileCurriculumOpen ? (
        <div className="lg:hidden">
          <CurriculumSidebarNav
            activeChapterId={chapter.id}
            activeTopicId={topic.id}
            completedSet={completedSet}
          />
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="hidden lg:sticky lg:top-20 lg:col-span-4 lg:block xl:col-span-3">
          <CurriculumSidebarNav
            activeChapterId={chapter.id}
            activeTopicId={topic.id}
            completedSet={completedSet}
          />
        </div>

        <div className="min-w-0 lg:col-span-8 xl:col-span-9">
          {loadError ? (
            <Card className="p-6 text-sm text-rose-300">{loadError}</Card>
          ) : !lesson || lesson.topicId !== topic.id ? (
            <Card className="p-8 text-sm text-slate-400">
              Loading lesson content...
            </Card>
          ) : (
            <LessonLayout
              chapter={chapter}
              topic={topic}
              lesson={lesson}
              adjacent={adjacent}
              isCompleted={isTopicCompleted(topic.id)}
              onToggleComplete={() => toggleTopicCompletion(topic.id)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

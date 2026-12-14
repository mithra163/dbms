import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DBMS_CURRICULUM } from "@/features/learning/data/curriculum";
import { progressService } from "@/services/progressService";
import type { Chapter } from "@/types/curriculum";
import type {
  ChapterProgressSummary,
  OverallProgressSummary,
  ProgressState,
} from "@/types/progress";
import {
  calculateChapterProgress,
  calculateOverallProgress,
} from "@/utils/progress";

interface LearningProgressContextValue {
  progress: ProgressState;
  completedSet: ReadonlySet<string>;
  overall: OverallProgressSummary;
  getChapterProgress: (chapter: Chapter) => ChapterProgressSummary;
  isTopicCompleted: (topicId: string) => boolean;
  toggleTopicCompletion: (topicId: string) => void;
  markTopicAccessed: (topicId: string) => void;
  resetSampleProgress: () => void;
}

const LearningProgressContext =
  createContext<LearningProgressContextValue | null>(null);

export function LearningProgressProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [progress, setProgress] = useState<ProgressState>(() =>
    progressService.load(),
  );

  const completedSet = useMemo(
    () => new Set(progress.completedTopicIds),
    [progress.completedTopicIds],
  );

  const overall = useMemo(
    () => calculateOverallProgress(DBMS_CURRICULUM, completedSet),
    [completedSet],
  );

  const getChapterProgress = useCallback(
    (chapter: Chapter) => calculateChapterProgress(chapter, completedSet),
    [completedSet],
  );

  const isTopicCompleted = useCallback(
    (topicId: string) => completedSet.has(topicId),
    [completedSet],
  );

  const toggleTopicCompletion = useCallback((topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      const completedTopicIds = exists
        ? prev.completedTopicIds.filter((id) => id !== topicId)
        : [...prev.completedTopicIds, topicId];

      const next: ProgressState = {
        ...prev,
        completedTopicIds,
        updatedAt: new Date().toISOString(),
      };
      progressService.save(next);
      return next;
    });
  }, []);

  const markTopicAccessed = useCallback((topicId: string) => {
    setProgress((prev) => {
      if (
        prev.lastAccessedTopicId === topicId &&
        prev.recentTopicIds[0] === topicId
      ) {
        return prev;
      }
      const recentTopicIds = [
        topicId,
        ...prev.recentTopicIds.filter((id) => id !== topicId),
      ].slice(0, 5);

      const next: ProgressState = {
        ...prev,
        lastAccessedTopicId: topicId,
        recentTopicIds,
        updatedAt: new Date().toISOString(),
      };
      progressService.save(next);
      return next;
    });
  }, []);

  const resetSampleProgress = useCallback(() => {
    const fresh = progressService.reset();
    setProgress(fresh);
  }, []);

  const value = useMemo(
    () => ({
      progress,
      completedSet,
      overall,
      getChapterProgress,
      isTopicCompleted,
      toggleTopicCompletion,
      markTopicAccessed,
      resetSampleProgress,
    }),
    [
      progress,
      completedSet,
      overall,
      getChapterProgress,
      isTopicCompleted,
      toggleTopicCompletion,
      markTopicAccessed,
      resetSampleProgress,
    ],
  );

  return (
    <LearningProgressContext.Provider value={value}>
      {children}
    </LearningProgressContext.Provider>
  );
}

export function useLearningProgress(): LearningProgressContextValue {
  const ctx = useContext(LearningProgressContext);
  if (!ctx) {
    throw new Error(
      "useLearningProgress must be used inside LearningProgressProvider",
    );
  }
  return ctx;
}

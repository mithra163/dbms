import type { Chapter, LearningLevel } from "@/types/curriculum";
import type {
  ChapterProgressSummary,
  LevelProgressSummary,
  OverallProgressSummary,
} from "@/types/progress";

export function calculateChapterProgress(
  chapter: Chapter,
  completedTopicIds: ReadonlySet<string>,
): ChapterProgressSummary {
  const totalTopics = chapter.topics.length;
  const completedTopics = chapter.topics.filter((topic) =>
    completedTopicIds.has(topic.id),
  ).length;
  const remainingTopics = Math.max(0, totalTopics - completedTopics);
  const percentage =
    totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

  return {
    chapterId: chapter.id,
    totalTopics,
    completedTopics,
    remainingTopics,
    percentage,
    isCompleted: totalTopics > 0 && completedTopics === totalTopics,
  };
}

export function calculateOverallProgress(
  chapters: Chapter[],
  completedTopicIds: ReadonlySet<string>,
): OverallProgressSummary {
  const levels: LearningLevel[] = ["Beginner", "Intermediate", "Advanced"];

  const byLevel = levels.reduce(
    (acc, level) => {
      const levelChapters = chapters.filter((ch) => ch.level === level);
      const summaries = levelChapters.map((ch) =>
        calculateChapterProgress(ch, completedTopicIds),
      );
      const totalTopics = summaries.reduce((sum, s) => sum + s.totalTopics, 0);
      const completedTopics = summaries.reduce(
        (sum, s) => sum + s.completedTopics,
        0,
      );
      const completedChapters = summaries.filter((s) => s.isCompleted).length;

      acc[level] = {
        level,
        totalChapters: levelChapters.length,
        completedChapters,
        totalTopics,
        completedTopics,
        percentage:
          totalTopics === 0
            ? 0
            : Math.round((completedTopics / totalTopics) * 100),
      };
      return acc;
    },
    {} as Record<LearningLevel, LevelProgressSummary>,
  );

  const chapterSummaries = chapters.map((ch) =>
    calculateChapterProgress(ch, completedTopicIds),
  );
  const totalTopics = chapterSummaries.reduce(
    (sum, s) => sum + s.totalTopics,
    0,
  );
  const completedTopics = chapterSummaries.reduce(
    (sum, s) => sum + s.completedTopics,
    0,
  );
  const completedChapters = chapterSummaries.filter(
    (s) => s.isCompleted,
  ).length;

  return {
    totalChapters: chapters.length,
    completedChapters,
    totalTopics,
    completedTopics,
    remainingTopics: Math.max(0, totalTopics - completedTopics),
    percentage:
      totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100),
    byLevel,
  };
}

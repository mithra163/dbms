import type { Chapter, Topic } from "@/types/curriculum";
import type { LessonContent } from "@/types/lesson";

const CHAPTER_LOADERS: Record<string, () => Promise<LessonContent[]>> = {
  "ch-01-intro-dbms": async () =>
    (await import("@/features/learning/data/lessons/chapter01"))
      .CHAPTER_01_LESSONS,
  "ch-02-ddl": async () =>
    (await import("@/features/learning/data/lessons/chapter02"))
      .CHAPTER_02_LESSONS,
  "ch-03-dml": async () =>
    (await import("@/features/learning/data/lessons/chapter03"))
      .CHAPTER_03_LESSONS,
  "ch-04-dql": async () =>
    (await import("@/features/learning/data/lessons/chapter04"))
      .CHAPTER_04_LESSONS,
  "ch-05-filtering": async () =>
    (await import("@/features/learning/data/lessons/chapter05"))
      .CHAPTER_05_LESSONS,
  "ch-06-sorting-limiting": async () =>
    (await import("@/features/learning/data/lessons/chapter06"))
      .CHAPTER_06_LESSONS,
  "ch-07-aggregate-functions": async () =>
    (await import("@/features/learning/data/lessons/chapter07"))
      .CHAPTER_07_LESSONS,
  "ch-08-grouping": async () =>
    (await import("@/features/learning/data/lessons/chapter08"))
      .CHAPTER_08_LESSONS,
  "ch-09-joins": async () =>
    (await import("@/features/learning/data/lessons/chapter09"))
      .CHAPTER_09_LESSONS,
  "ch-10-subqueries": async () =>
    (await import("@/features/learning/data/lessons/chapter10"))
      .CHAPTER_10_LESSONS,
  "ch-11-constraints": async () =>
    (await import("@/features/learning/data/lessons/chapter11"))
      .CHAPTER_11_LESSONS,
  "ch-12-set-operations": async () =>
    (await import("@/features/learning/data/lessons/chapter12"))
      .CHAPTER_12_LESSONS,
  "ch-13-advanced-sql": async () =>
    (await import("@/features/learning/data/lessons/chapter13"))
      .CHAPTER_13_LESSONS,
  "ch-14-transactions": async () =>
    (await import("@/features/learning/data/lessons/chapter14"))
      .CHAPTER_14_LESSONS,
  "ch-15-database-design": async () =>
    (await import("@/features/learning/data/lessons/chapter15"))
      .CHAPTER_15_LESSONS,
};

const chapterCache = new Map<string, LessonContent[]>();

export async function loadChapterLessons(
  chapterId: string,
): Promise<LessonContent[]> {
  const cached = chapterCache.get(chapterId);
  if (cached) {
    return cached;
  }
  const loader = CHAPTER_LOADERS[chapterId];
  if (!loader) {
    throw new Error(`No lesson loader registered for chapter '${chapterId}'.`);
  }
  const lessons = await loader();
  chapterCache.set(chapterId, lessons);
  return lessons;
}

export async function loadLessonForTopic(
  chapter: Chapter,
  topic: Topic,
): Promise<LessonContent> {
  const lessons = await loadChapterLessons(chapter.id);
  const found = lessons.find((item) => item.topicId === topic.id);
  if (!found) {
    throw new Error(
      `Missing lesson content for topic '${topic.id}' in chapter '${chapter.id}'.`,
    );
  }
  return found;
}

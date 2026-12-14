import { CHAPTER_01_LESSONS } from "@/features/learning/data/lessons/chapter01";
import { CHAPTER_02_LESSONS } from "@/features/learning/data/lessons/chapter02";
import { CHAPTER_03_LESSONS } from "@/features/learning/data/lessons/chapter03";
import { CHAPTER_04_LESSONS } from "@/features/learning/data/lessons/chapter04";
import { CHAPTER_05_LESSONS } from "@/features/learning/data/lessons/chapter05";
import { CHAPTER_06_LESSONS } from "@/features/learning/data/lessons/chapter06";
import { CHAPTER_07_LESSONS } from "@/features/learning/data/lessons/chapter07";
import { CHAPTER_08_LESSONS } from "@/features/learning/data/lessons/chapter08";
import { CHAPTER_09_LESSONS } from "@/features/learning/data/lessons/chapter09";
import { CHAPTER_10_LESSONS } from "@/features/learning/data/lessons/chapter10";
import { CHAPTER_11_LESSONS } from "@/features/learning/data/lessons/chapter11";
import { CHAPTER_12_LESSONS } from "@/features/learning/data/lessons/chapter12";
import { CHAPTER_13_LESSONS } from "@/features/learning/data/lessons/chapter13";
import { CHAPTER_14_LESSONS } from "@/features/learning/data/lessons/chapter14";
import { CHAPTER_15_LESSONS } from "@/features/learning/data/lessons/chapter15";
import type { Chapter, Topic } from "@/types/curriculum";
import type { LessonContent } from "@/types/lesson";

export const ALL_LESSONS: LessonContent[] = [
  ...CHAPTER_01_LESSONS,
  ...CHAPTER_02_LESSONS,
  ...CHAPTER_03_LESSONS,
  ...CHAPTER_04_LESSONS,
  ...CHAPTER_05_LESSONS,
  ...CHAPTER_06_LESSONS,
  ...CHAPTER_07_LESSONS,
  ...CHAPTER_08_LESSONS,
  ...CHAPTER_09_LESSONS,
  ...CHAPTER_10_LESSONS,
  ...CHAPTER_11_LESSONS,
  ...CHAPTER_12_LESSONS,
  ...CHAPTER_13_LESSONS,
  ...CHAPTER_14_LESSONS,
  ...CHAPTER_15_LESSONS,
];

export const LESSONS_BY_TOPIC_ID: Record<string, LessonContent> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.topicId, lesson]),
);

export function getLessonForTopic(chapter: Chapter, topic: Topic): LessonContent {
  const lesson = LESSONS_BY_TOPIC_ID[topic.id];
  if (!lesson) {
    throw new Error(
      `Missing lesson content for topic '${topic.id}' in chapter '${chapter.id}'.`,
    );
  }
  return lesson;
}

import type { LearningLevel } from "@/types/curriculum";

export interface ProgressState {
  completedTopicIds: string[];
  lastAccessedTopicId: string | null;
  recentTopicIds: string[];
  updatedAt: string;
}

export interface ChapterProgressSummary {
  chapterId: string;
  totalTopics: number;
  completedTopics: number;
  remainingTopics: number;
  percentage: number;
  isCompleted: boolean;
}

export interface LevelProgressSummary {
  level: LearningLevel;
  totalChapters: number;
  completedChapters: number;
  totalTopics: number;
  completedTopics: number;
  percentage: number;
}

export interface OverallProgressSummary {
  totalChapters: number;
  completedChapters: number;
  totalTopics: number;
  completedTopics: number;
  remainingTopics: number;
  percentage: number;
  byLevel: Record<LearningLevel, LevelProgressSummary>;
}

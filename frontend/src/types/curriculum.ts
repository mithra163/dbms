export type LearningLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Topic {
  id: string;
  chapterId: string;
  order: number;
  title: string;
  description: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  description: string;
  level: LearningLevel;
  order: number;
  topics: Topic[];
}

export interface AdjacentTopics {
  previous: { chapter: Chapter; topic: Topic } | null;
  next: { chapter: Chapter; topic: Topic } | null;
}

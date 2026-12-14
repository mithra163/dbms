export interface SyntaxComponent {
  token: string;
  required: boolean;
  explanation: string;
}

export interface SyntaxVariation {
  label: string;
  syntax: string;
  note: string;
}

export interface TableColumnSchema {
  name: string;
  dataType: string;
  key?: "PK" | "FK" | "PK/FK";
  references?: string;
  nullable?: boolean;
}

export interface DatabaseTable {
  name: string;
  description: string;
  columns: TableColumnSchema[];
  rows: Array<Array<string | number | null>>;
}

export interface TerminologyItem {
  term: string;
  definition: string;
}

export type ExampleDifficulty = "Simple" | "Intermediate" | "Challenging";

export interface WorkedExample {
  level: ExampleDifficulty;
  title: string;
  problemStatement: string;
  inputTables: string[];
  sqlQuery: string;
  queryExplanation: string;
  expectedOutput: {
    columns: string[];
    rows: Array<Array<string | number | null>>;
    note?: string;
  };
  outputExplanation: string;
}

export interface CommonMistakeItem {
  title: string;
  incorrectSql: string;
  whyItOccurs: string;
  correctedSql: string;
}

export type ExerciseDifficulty = "Beginner" | "Intermediate" | "Challenge";

export interface PracticeExercise {
  difficulty: ExerciseDifficulty;
  prompt: string;
  hint: string;
  solutionSql: string;
  solutionExplanation: string;
}

export interface LessonContent {
  topicId: string;
  title: string;
  // A. Introduction
  simpleDefinition: string;
  analogy: string;
  whyItMatters: string;
  // B. Concept Explanation
  explanation: string;
  howItWorks: string;
  whenToUse: string[];
  terminology: TerminologyItem[];
  relatedConcepts: string[];
  // C. Syntax
  generalSyntax: string;
  syntaxComponents: SyntaxComponent[];
  syntaxVariations?: SyntaxVariation[];
  // D. Sample Database
  universityTableIds: Array<
    "DEPARTMENTS" | "STUDENTS" | "COURSES" | "ENROLLMENTS" | "FACULTY"
  >;
  supplementaryTables?: DatabaseTable[];
  // E. Worked Examples
  workedExamples: WorkedExample[];
  // F. Execution Understanding
  executionSteps: string[];
  // G. Common Mistakes
  commonMistakes: CommonMistakeItem[];
  // H. Practice Exercises
  practiceExercises: PracticeExercise[];
  // I. Related Topics
  prerequisiteTopicIds: string[];
  relatedTopicIds: string[];
}

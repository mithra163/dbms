import type { LearningLevel } from "@/types/curriculum";

export type TeachingMode =
  | "concept"
  | "syntax"
  | "query_explanation"
  | "sql_error"
  | "visualizer"
  | "practice";

export type DifficultyLevel = LearningLevel;

export type PracticeFormat =
  | "query_writing"
  | "predict_output"
  | "find_error"
  | "conceptual";

export type ContextSource = "general" | "lesson" | "playground" | "visualizer";

export interface LessonContextPayload {
  chapter_id?: string;
  chapter_title?: string;
  topic_id?: string;
  topic_title?: string;
  level?: DifficultyLevel;
  lesson_summary?: string;
  syntax?: string;
  sample_tables?: string[];
  current_example_sql?: string;
}

export interface TableColumnBrief {
  name: string;
  data_type: string;
  is_primary_key?: boolean;
}

export interface TableSchemaBrief {
  name: string;
  row_count?: number;
  columns: TableColumnBrief[];
}

export interface ExecutionOutputBrief {
  success: boolean;
  statement_type: string;
  columns: string[];
  rows: unknown[][];
  rows_returned: number;
  rows_affected: number;
}

export interface SqlErrorBrief {
  sqlite_error: string;
  error_type?: string;
  friendly_explanation?: string;
  hint?: string | null;
}

export interface PlaygroundContextPayload {
  session_id?: string;
  current_sql?: string;
  in_transaction?: boolean;
  schema_tables?: TableSchemaBrief[];
  last_execution?: ExecutionOutputBrief;
  last_error?: SqlErrorBrief;
}

export interface VisualizerStepContextPayload {
  trace_id?: string;
  trace_title?: string;
  sql_query?: string;
  operation_type?: string;
  step_index: number;
  total_steps: number;
  step_title?: string;
  step_explanation?: string;
  logical_stage?: string;
  input_tables?: Array<Record<string, unknown>>;
  highlighted_rows?: Record<string, Array<Record<string, unknown>>>;
  evaluated_conditions?: string[];
  output_table?: Record<string, unknown>;
}

export interface AIContextPayload {
  source: ContextSource;
  lesson?: LessonContextPayload;
  playground?: PlaygroundContextPayload;
  visualizer?: VisualizerStepContextPayload;
}

export interface ApiConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AIChatRequest {
  conversation_id: string;
  message: string;
  teaching_mode: TeachingMode;
  context: AIContextPayload;
  conversation_history: ApiConversationTurn[];
  session_id?: string;
}

export interface ExplainQueryRequest {
  conversation_id: string;
  query: string;
  question?: string;
  context: AIContextPayload;
  conversation_history: ApiConversationTurn[];
  session_id?: string;
}

export interface ExplainErrorRequest {
  conversation_id: string;
  query: string;
  sqlite_error: string;
  question?: string;
  context: AIContextPayload;
  conversation_history: ApiConversationTurn[];
  session_id?: string;
}

export interface GeneratePracticeRequest {
  conversation_id: string;
  difficulty: DifficultyLevel;
  question_type: PracticeFormat;
  student_attempt?: string;
  request_kind: "question" | "hint" | "solution";
  context: AIContextPayload;
  conversation_history: ApiConversationTurn[];
  session_id?: string;
}

export interface AIChatErrorDetail {
  code: string;
  message: string;
  hint?: string | null;
}

export interface AIChatResponse {
  success: boolean;
  conversation_id: string;
  answer: string;
  teaching_mode: TeachingMode;
  suggested_followups: string[];
  context_summary?: string | null;
  error?: AIChatErrorDetail | null;
  model?: string | null;
  configured: boolean;
}

export interface ConversationResetResponse {
  success: boolean;
  conversation_id: string;
  cleared: boolean;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  teachingMode: TeachingMode;
  createdAt: string;
  contextSummary?: string | null;
  suggestedFollowups?: string[];
  error?: AIChatErrorDetail | null;
}

export interface ConversationThread {
  conversationId: string;
  title: string;
  source: ContextSource;
  sessionId?: string;
  messages: ChatMessageItem[];
  updatedAt: string;
}

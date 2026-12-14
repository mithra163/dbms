import type { ExecutionTrace } from "@/types/visualizer";

export interface SqlErrorInfo {
  error_type: string;
  message: string;
  explanation: string;
  hint?: string | null;
  line?: number | null;
  column?: number | null;
}

export interface PlaygroundExecuteResponse {
  success: boolean;
  statement_type: string;
  columns: string[];
  rows: Array<Array<string | number | null>>;
  rows_returned: number;
  rows_affected: number;
  execution_time_ms: number;
  error: SqlErrorInfo | null;
  database_changed: boolean;
  session_id: string;
  in_transaction: boolean;
  truncated: boolean;
  session_reinitialized: boolean;
  trace?: ExecutionTrace | null;
}

export interface PlaygroundVisualizeResponse {
  success: boolean;
  session_id: string;
  statement_type: string;
  trace?: ExecutionTrace | null;
  error?: SqlErrorInfo | null;
  session_reinitialized: boolean;
}

export interface TableColumnInfo {
  name: string;
  data_type: string;
  not_null: boolean;
  default_value: string | number | null;
  primary_key: boolean;
  foreign_key_target: string | null;
}

export interface TableSummary {
  name: string;
  object_type: "table" | "view";
  row_count: number;
  columns: TableColumnInfo[];
}

export interface TablesListResponse {
  session_id: string;
  in_transaction: boolean;
  session_reinitialized: boolean;
  tables: TableSummary[];
}

export interface TableSchemaResponse {
  session_id: string;
  table_name: string;
  object_type: "table" | "view";
  row_count: number;
  columns: TableColumnInfo[];
  indexes: string[];
  session_reinitialized: boolean;
}

export interface TableRowsResponse {
  session_id: string;
  table_name: string;
  columns: string[];
  rows: Array<Array<string | number | null>>;
  total_rows: number;
  truncated: boolean;
  session_reinitialized: boolean;
  trace?: ExecutionTrace | null;
}

export interface PlaygroundVisualizeResponse {
  success: boolean;
  session_id: string;
  statement_type: string;
  trace?: ExecutionTrace | null;
  error?: SqlErrorInfo | null;
  session_reinitialized: boolean;
}

export interface PlaygroundResetResponse {
  success: boolean;
  session_id: string;
  message: string;
  tables: TableSummary[];
}

export interface QueryHistoryItem {
  id: string;
  query: string;
  statement_type: string;
  executed_at: string;
  success: boolean;
  execution_time_ms: number;
  rows_returned: number;
  rows_affected: number;
  error_summary: string | null;
}

export interface QueryHistoryResponse {
  session_id: string;
  history: QueryHistoryItem[];
  session_reinitialized: boolean;
}

export type ExampleQueryCategory =
  | "Basic SELECT"
  | "Filtering"
  | "Sorting"
  | "Aggregation"
  | "GROUP BY and HAVING"
  | "Joins"
  | "Subqueries"
  | "Constraints"
  | "Set operations"
  | "Views"
  | "CTEs"
  | "Window functions"
  | "Transactions"
  | "DDL and DML";

export interface ExampleQueryItem {
  id: string;
  category: ExampleQueryCategory;
  title: string;
  description: string;
  sql: string;
  relatedTopicId?: string;
}

export interface PlaygroundRouteState {
  initialQuery?: string;
  sourceLessonTitle?: string;
  sourceTopicId?: string;
  sourceChapterId?: string;
}

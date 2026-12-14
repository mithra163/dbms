export type TraceOperationType =
  | "CREATE_TABLE"
  | "INSERT"
  | "UPDATE"
  | "DELETE"
  | "SELECT"
  | "DISTINCT"
  | "WHERE"
  | "AND_OR_NOT"
  | "IN_BETWEEN_LIKE"
  | "IS_NULL"
  | "ORDER_BY"
  | "LIMIT_OFFSET"
  | "AGGREGATE"
  | "GROUP_BY"
  | "HAVING"
  | "INNER_JOIN"
  | "LEFT_JOIN"
  | "RIGHT_JOIN"
  | "FULL_OUTER_JOIN"
  | "CROSS_JOIN"
  | "SELF_JOIN";

export type LogicalStage =
  | "SCHEMA"
  | "DML_TARGET"
  | "FROM"
  | "JOIN"
  | "ON"
  | "WHERE"
  | "GROUP BY"
  | "HAVING"
  | "SELECT"
  | "DISTINCT"
  | "ORDER BY"
  | "LIMIT / OFFSET"
  | "RESULT";

export type RowEvaluationStatus =
  | "neutral"
  | "evaluating"
  | "matched"
  | "rejected"
  | "inserted"
  | "updated"
  | "deleted"
  | "unmatched_padded";

export type ComparisonOperator = "=" | "<>" | ">" | ">=" | "<" | "<=";
export type SortDirection = "ASC" | "DESC";
export type AggregateFunctionName = "COUNT" | "SUM" | "AVG" | "MIN" | "MAX";
export type JoinKind = "INNER" | "LEFT" | "RIGHT" | "FULL_OUTER";
export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export interface SchemaColumnSpec {
  name: string;
  dataType: string;
  constraints: string[];
}

export interface TableSnapshot {
  id: string;
  name: string;
  columns: string[];
  primaryKey?: string;
  rows: Array<Array<string | number | null>>;
  schemaColumns?: SchemaColumnSpec[];
}

export interface TableHighlightSpec {
  tableId: string;
  rowStatuses: Record<number, RowEvaluationStatus>;
  highlightedColumns: string[];
  mutedColumns?: string[];
  cellNotes?: Record<string, string>;
}

export interface EvaluatedCondition {
  expression: string;
  rowLabel: string;
  outcome: "TRUE" | "FALSE" | "UNKNOWN" | "APPLIED";
  detail: string;
}

export interface GroupBucketVisual {
  groupKey: string;
  memberRowLabels: string[];
  aggregateLabel: string;
  aggregateValue: string | number;
  status: "active" | "kept" | "rejected";
}

export interface JoinConnectionVisual {
  leftLabel: string;
  rightLabel: string | null;
  status: "matched" | "unmatched_left" | "unmatched_right";
  detail: string;
}

export interface ExecutionStep {
  stepIndex: number;
  title: string;
  explanation: string;
  logicalStage: LogicalStage;
  operation: TraceOperationType;
  inputTableIds: string[];
  tableHighlights: Record<string, TableHighlightSpec>;
  overrideTables?: Record<string, TableSnapshot>;
  evaluatedConditions: EvaluatedCondition[];
  groupBuckets?: GroupBucketVisual[];
  joinConnections?: JoinConnectionVisual[];
  outputTable: TableSnapshot | null;
  isFinal: boolean;
}

export interface ExecutionTrace {
  traceId: string;
  topicId: string;
  title: string;
  sqlQuery: string;
  operationType: TraceOperationType;
  logicalPipeline: LogicalStage[];
  dialectNote?: string;
  initialTables: Record<string, TableSnapshot>;
  steps: ExecutionStep[];
  finalResult: TableSnapshot;
}

export interface VisualizerParameters {
  // Filtering & comparison
  operator: ComparisonOperator;
  filterValue: number;
  cityFilter: string;
  logicMode: "AND" | "OR" | "NOT";
  patternMode: "IN" | "BETWEEN" | "LIKE";
  likePattern: "CS%" | "%Data%" | "%a%";
  nullCheckMode: "IS NULL" | "IS NOT NULL";
  // Projection & distinct
  selectedColumns: string[];
  distinctColumn: "city" | "department_id";
  // Sorting & limiting
  sortColumn: "marks" | "age" | "student_name";
  sortDirection: SortDirection;
  limitCount: number;
  offsetCount: number;
  // Aggregation & grouping
  aggregateFunc: AggregateFunctionName;
  havingThreshold: number;
  includeWherePreFilter: boolean;
  // Joins
  joinKind: JoinKind;
  joinDataset: "STUDENTS_ENROLLMENTS" | "DEPARTMENTS_STUDENTS";
  // DML / DDL
  includeWhereInDml: boolean;
  updateBonus: number;
  deleteGrade: "B" | "A";
  insertPreset: "valid" | "duplicate_pk";
  includeConstraints: boolean;
  // Custom interactive lesson input
  customInsertName?: string;
  customInsertMarks?: number;
  customTextFilter?: string;
}

export interface ParameterOption<T> {
  label: string;
  value: T;
}

export interface VisualizerControlCapabilities {
  showOperator?: boolean;
  showFilterValue?: boolean;
  showLogicMode?: boolean;
  showPatternMode?: boolean;
  showLikePattern?: boolean;
  showNullMode?: boolean;
  showColumnPicker?: boolean;
  showDistinctColumn?: boolean;
  showSortColumn?: boolean;
  showSortDirection?: boolean;
  showLimit?: boolean;
  showOffset?: boolean;
  showAggregateFunc?: boolean;
  showHavingThreshold?: boolean;
  showWherePreFilter?: boolean;
  showJoinKind?: boolean;
  showJoinDataset?: boolean;
  showDmlWhereToggle?: boolean;
  showUpdateBonus?: boolean;
  showDeleteGrade?: boolean;
  showInsertPreset?: boolean;
  showConstraintToggle?: boolean;
  showCustomInsertFields?: boolean;
}

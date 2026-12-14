import {
  buildAdvancedSqlTrace,
  buildTransactionTrace,
} from "@/features/visualizer/engine/advancedTransactionTraces";
import {
  buildAggregateTrace,
  buildGroupHavingTrace,
} from "@/features/visualizer/engine/aggregateGroupTraces";
import {
  buildCreateTableTrace,
  buildDeleteTrace,
  buildInsertTrace,
  buildUpdateTrace,
} from "@/features/visualizer/engine/ddlDmlTraces";
import { buildFundamentalsOrDesignTrace } from "@/features/visualizer/engine/fundamentalsDesignTraces";
import { buildJoinTrace } from "@/features/visualizer/engine/joinTraces";
import {
  buildDistinctTrace,
  buildLogicTrace,
  buildNullCheckTrace,
  buildPatternRangeTrace,
  buildSelectTrace,
  buildWhereTrace,
} from "@/features/visualizer/engine/queryFilterTraces";
import { buildSortLimitTrace } from "@/features/visualizer/engine/sortLimitTraces";
import {
  buildConstraintTrace,
  buildExtraDdlTrace,
  buildSetOperationTrace,
  buildSubqueryTrace,
} from "@/features/visualizer/engine/subquerySetConstraintTraces";
import type {
  ExecutionTrace,
  VisualizerControlCapabilities,
  VisualizerParameters,
} from "@/types/visualizer";

export const DEFAULT_VISUALIZER_PARAMS: VisualizerParameters = {
  operator: ">=",
  filterValue: 85,
  cityFilter: "Bengaluru",
  logicMode: "AND",
  patternMode: "IN",
  likePattern: "CS%",
  nullCheckMode: "IS NULL",
  selectedColumns: ["student_name", "city", "marks"],
  distinctColumn: "city",
  sortColumn: "marks",
  sortDirection: "DESC",
  limitCount: 3,
  offsetCount: 0,
  aggregateFunc: "AVG",
  havingThreshold: 2,
  includeWherePreFilter: true,
  joinKind: "INNER",
  joinDataset: "STUDENTS_ENROLLMENTS",
  includeWhereInDml: true,
  updateBonus: 5,
  deleteGrade: "B",
  insertPreset: "valid",
  includeConstraints: true,
  customInsertName: "Zoya Khan",
  customInsertMarks: 89,
};

interface TopicVisualizerEntry {
  defaultOverrides?: Partial<VisualizerParameters>;
  capabilities: VisualizerControlCapabilities;
  build: (topicId: string, params: VisualizerParameters) => ExecutionTrace;
}

const TOPIC_VISUALIZERS: Record<string, TopicVisualizerEntry> = {
  // Chapter 1: DBMS Fundamentals
  "ch-01-data-and-information": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-database": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-dbms": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-rdbms": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-tables-rows-columns": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-data-types": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-primary-keys": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-foreign-keys": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-01-relationships": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },

  // Chapter 2: DDL
  "ch-02-create-database": { capabilities: {}, build: (id, p) => buildExtraDdlTrace(id, p) },
  "ch-02-create-table": {
    capabilities: { showConstraintToggle: true },
    build: (id, p) => buildCreateTableTrace(id, p),
  },
  "ch-02-alter-table": { capabilities: {}, build: (id, p) => buildExtraDdlTrace(id, p) },
  "ch-02-drop-table": { capabilities: {}, build: (id, p) => buildExtraDdlTrace(id, p) },
  "ch-02-truncate-table": { capabilities: {}, build: (id, p) => buildExtraDdlTrace(id, p) },

  // Chapter 3: DML
  "ch-03-insert": {
    capabilities: { showInsertPreset: true, showCustomInsertFields: true },
    build: (id, p) => buildInsertTrace(id, p),
  },
  "ch-03-update": {
    capabilities: { showDmlWhereToggle: true, showUpdateBonus: true },
    build: (id, p) => buildUpdateTrace(id, p),
  },
  "ch-03-delete": {
    capabilities: { showDmlWhereToggle: true, showDeleteGrade: true },
    build: (id, p) => buildDeleteTrace(id, p),
  },

  // DQL
  "ch-04-select": {
    capabilities: { showColumnPicker: true },
    build: (id, p) => buildSelectTrace(id, p, "SELECT"),
  },
  "ch-04-select-all": {
    capabilities: {},
    build: (id, p) => buildSelectTrace(id, p, "SELECT_ALL"),
  },
  "ch-04-distinct": {
    capabilities: { showDistinctColumn: true },
    build: (id, p) => buildDistinctTrace(id, p),
  },
  "ch-04-column-aliases": {
    capabilities: { showColumnPicker: true },
    build: (id, p) => buildSelectTrace(id, p, "ALIASES"),
  },

  // Filtering
  "ch-05-where": {
    capabilities: { showOperator: true, showFilterValue: true },
    build: (id, p) => buildWhereTrace(id, p),
  },
  "ch-05-comparison-operators": {
    capabilities: { showOperator: true, showFilterValue: true },
    build: (id, p) => buildWhereTrace(id, p),
  },
  "ch-05-and": {
    defaultOverrides: { logicMode: "AND", filterValue: 80 },
    capabilities: { showLogicMode: true, showFilterValue: true },
    build: (id, p) => buildLogicTrace(id, p),
  },
  "ch-05-or": {
    defaultOverrides: { logicMode: "OR", filterValue: 90 },
    capabilities: { showLogicMode: true, showFilterValue: true },
    build: (id, p) => buildLogicTrace(id, p),
  },
  "ch-05-not": {
    defaultOverrides: { logicMode: "NOT" },
    capabilities: { showLogicMode: true },
    build: (id, p) => buildLogicTrace(id, p),
  },
  "ch-05-in": {
    defaultOverrides: { patternMode: "IN" },
    capabilities: { showPatternMode: true },
    build: (id, p) => buildPatternRangeTrace(id, p),
  },
  "ch-05-between": {
    defaultOverrides: { patternMode: "BETWEEN", filterValue: 88 },
    capabilities: { showPatternMode: true, showFilterValue: true },
    build: (id, p) => buildPatternRangeTrace(id, p),
  },
  "ch-05-like": {
    defaultOverrides: { patternMode: "LIKE", likePattern: "CS%" },
    capabilities: { showPatternMode: true, showLikePattern: true },
    build: (id, p) => buildPatternRangeTrace(id, p),
  },
  "ch-05-is-null": {
    defaultOverrides: { nullCheckMode: "IS NULL" },
    capabilities: { showNullMode: true },
    build: (id, p) => buildNullCheckTrace(id, p),
  },
  "ch-05-is-not-null": {
    defaultOverrides: { nullCheckMode: "IS NOT NULL" },
    capabilities: { showNullMode: true },
    build: (id, p) => buildNullCheckTrace(id, p),
  },

  // Sorting & Limiting
  "ch-06-order-by": {
    capabilities: { showSortColumn: true, showSortDirection: true },
    build: (id, p) => buildSortLimitTrace(id, p, false),
  },
  "ch-06-asc": {
    defaultOverrides: { sortDirection: "ASC" },
    capabilities: { showSortColumn: true, showSortDirection: true },
    build: (id, p) => buildSortLimitTrace(id, p, false),
  },
  "ch-06-desc": {
    defaultOverrides: { sortDirection: "DESC" },
    capabilities: { showSortColumn: true, showSortDirection: true },
    build: (id, p) => buildSortLimitTrace(id, p, false),
  },
  "ch-06-limit": {
    defaultOverrides: { limitCount: 3, offsetCount: 0 },
    capabilities: { showSortDirection: true, showLimit: true },
    build: (id, p) => buildSortLimitTrace(id, p, true),
  },
  "ch-06-offset": {
    defaultOverrides: { limitCount: 2, offsetCount: 2 },
    capabilities: { showSortDirection: true, showLimit: true, showOffset: true },
    build: (id, p) => buildSortLimitTrace(id, p, true),
  },

  // Aggregates
  "ch-07-count": {
    defaultOverrides: { aggregateFunc: "COUNT" },
    capabilities: { showAggregateFunc: true },
    build: (id, p) => buildAggregateTrace(id, p),
  },
  "ch-07-sum": {
    defaultOverrides: { aggregateFunc: "SUM" },
    capabilities: { showAggregateFunc: true },
    build: (id, p) => buildAggregateTrace(id, p),
  },
  "ch-07-avg": {
    defaultOverrides: { aggregateFunc: "AVG" },
    capabilities: { showAggregateFunc: true },
    build: (id, p) => buildAggregateTrace(id, p),
  },
  "ch-07-min": {
    defaultOverrides: { aggregateFunc: "MIN" },
    capabilities: { showAggregateFunc: true },
    build: (id, p) => buildAggregateTrace(id, p),
  },
  "ch-07-max": {
    defaultOverrides: { aggregateFunc: "MAX" },
    capabilities: { showAggregateFunc: true },
    build: (id, p) => buildAggregateTrace(id, p),
  },

  // Grouping
  "ch-08-group-by": {
    capabilities: {},
    build: (id, p) => buildGroupHavingTrace(id, p, "GROUP_BY"),
  },
  "ch-08-having": {
    defaultOverrides: { havingThreshold: 2 },
    capabilities: { showHavingThreshold: true },
    build: (id, p) => buildGroupHavingTrace(id, p, "HAVING"),
  },
  "ch-08-where-vs-having": {
    defaultOverrides: { havingThreshold: 2, includeWherePreFilter: true },
    capabilities: { showWherePreFilter: true, showHavingThreshold: true },
    build: (id, p) => buildGroupHavingTrace(id, p, "WHERE_VS_HAVING"),
  },

  // Joins
  "ch-09-inner-join": {
    defaultOverrides: { joinKind: "INNER" },
    capabilities: { showJoinKind: true, showJoinDataset: true },
    build: (id, p) => buildJoinTrace(id, p),
  },
  "ch-09-left-join": {
    defaultOverrides: { joinKind: "LEFT" },
    capabilities: { showJoinKind: true, showJoinDataset: true },
    build: (id, p) => buildJoinTrace(id, p),
  },
  "ch-09-right-join": {
    defaultOverrides: {
      joinKind: "RIGHT",
      joinDataset: "DEPARTMENTS_STUDENTS",
    },
    capabilities: { showJoinKind: true, showJoinDataset: true },
    build: (id, p) => buildJoinTrace(id, p),
  },
  "ch-09-full-outer-join": {
    defaultOverrides: {
      joinKind: "FULL_OUTER",
      joinDataset: "DEPARTMENTS_STUDENTS",
    },
    capabilities: { showJoinKind: true, showJoinDataset: true },
    build: (id, p) => buildJoinTrace(id, p),
  },
  "ch-09-cross-join": {
    capabilities: {},
    build: (id, p) => buildJoinTrace(id, p, "CROSS"),
  },
  "ch-09-self-join": {
    capabilities: {},
    build: (id, p) => buildJoinTrace(id, p, "SELF"),
  },

  // Chapter 10: Subqueries
  "ch-10-single-row": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-multiple-row": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-nested": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-correlated": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-exists": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-not-exists": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-any": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },
  "ch-10-all": { capabilities: {}, build: (id, p) => buildSubqueryTrace(id, p) },

  // Chapter 11: Constraints
  "ch-11-primary-key": { capabilities: {}, build: (id, p) => buildConstraintTrace(id, p) },
  "ch-11-foreign-key": { capabilities: {}, build: (id, p) => buildConstraintTrace(id, p) },
  "ch-11-unique": { capabilities: {}, build: (id, p) => buildConstraintTrace(id, p) },
  "ch-11-not-null": { capabilities: {}, build: (id, p) => buildConstraintTrace(id, p) },
  "ch-11-check": { capabilities: {}, build: (id, p) => buildConstraintTrace(id, p) },
  "ch-11-default": { capabilities: {}, build: (id, p) => buildConstraintTrace(id, p) },

  // Chapter 12: Set Operations
  "ch-12-union": { capabilities: {}, build: (id, p) => buildSetOperationTrace(id, p) },
  "ch-12-union-all": { capabilities: {}, build: (id, p) => buildSetOperationTrace(id, p) },
  "ch-12-intersect": { capabilities: {}, build: (id, p) => buildSetOperationTrace(id, p) },
  "ch-12-except": { capabilities: {}, build: (id, p) => buildSetOperationTrace(id, p) },

  // Chapter 13: Advanced SQL
  "ch-13-views": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-indexes": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-ctes": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-recursive-ctes": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-window-functions": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-row-number": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-rank": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-dense-rank": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-lag": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },
  "ch-13-lead": { capabilities: {}, build: (id, p) => buildAdvancedSqlTrace(id, p) },

  // Chapter 14: Transactions
  "ch-14-begin": { capabilities: {}, build: (id, p) => buildTransactionTrace(id, p) },
  "ch-14-commit": { capabilities: {}, build: (id, p) => buildTransactionTrace(id, p) },
  "ch-14-rollback": { capabilities: {}, build: (id, p) => buildTransactionTrace(id, p) },
  "ch-14-savepoint": { capabilities: {}, build: (id, p) => buildTransactionTrace(id, p) },
  "ch-14-acid-properties": { capabilities: {}, build: (id, p) => buildTransactionTrace(id, p) },

  // Chapter 15: Database Design
  "ch-15-er-diagrams": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-entities-attributes": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-relationships": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-functional-dependencies": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-normalization": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-1nf": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-2nf": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-3nf": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
  "ch-15-bcnf": { capabilities: {}, build: (id, p) => buildFundamentalsOrDesignTrace(id, p) },
};

export function isTopicVisualizable(topicId: string): boolean {
  return topicId in TOPIC_VISUALIZERS;
}

export function getSupportedVisualizerTopicIds(): string[] {
  return Object.keys(TOPIC_VISUALIZERS);
}

export function getDefaultParamsForTopic(
  topicId: string,
): VisualizerParameters {
  const entry = TOPIC_VISUALIZERS[topicId];
  return {
    ...DEFAULT_VISUALIZER_PARAMS,
    ...(entry?.defaultOverrides ?? {}),
  };
}

export function getVisualizerCapabilities(
  topicId: string,
): VisualizerControlCapabilities {
  return TOPIC_VISUALIZERS[topicId]?.capabilities ?? {};
}

export function generateExecutionTrace(
  topicId: string,
  params?: Partial<VisualizerParameters>,
): ExecutionTrace | null {
  const entry = TOPIC_VISUALIZERS[topicId];
  if (!entry) {
    return null;
  }
  const merged: VisualizerParameters = {
    ...getDefaultParamsForTopic(topicId),
    ...(params ?? {}),
  };
  return entry.build(topicId, merged);
}

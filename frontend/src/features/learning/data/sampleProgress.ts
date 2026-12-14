import type { ProgressState } from "@/types/progress";

/**
 * Realistic sample progress state for Phase 2 demonstration.
 * Chapter 1 is completed (9/9), Chapter 2 has partial progress (3/5),
 * and Chapter 4 has started (2/4). Remaining chapters are unstarted.
 */
export const INITIAL_SAMPLE_PROGRESS: ProgressState = {
  completedTopicIds: [
    "ch-01-data-and-information",
    "ch-01-database",
    "ch-01-dbms",
    "ch-01-rdbms",
    "ch-01-tables-rows-columns",
    "ch-01-data-types",
    "ch-01-primary-keys",
    "ch-01-foreign-keys",
    "ch-01-relationships",
    "ch-02-create-database",
    "ch-02-create-table",
    "ch-02-alter-table",
    "ch-04-select",
    "ch-04-select-all",
  ],
  lastAccessedTopicId: "ch-05-where",
  recentTopicIds: [
    "ch-05-where",
    "ch-04-select",
    "ch-09-inner-join",
    "ch-02-alter-table",
  ],
  updatedAt: "2026-12-14T15:00:00.000Z",
};

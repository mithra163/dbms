import {
  buildAllRowStatuses,
  getUniSnapshot,
  projectRows,
  sortSnapshotRows,
} from "@/features/visualizer/engine/sqlOperations";
import type {
  ExecutionStep,
  ExecutionTrace,
  RowEvaluationStatus,
  TableSnapshot,
  VisualizerParameters,
} from "@/types/visualizer";

export function buildSortLimitTrace(
  topicId: string,
  params: VisualizerParameters,
  includeLimitOffset: boolean,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const sortCol = params.sortColumn;
  const dir = params.sortDirection;
  const limit = Math.max(1, Math.min(5, params.limitCount));
  const offset = Math.max(0, Math.min(4, params.offsetCount));

  // Filter graded students when sorting by marks so comparisons stay crisp and intuitive
  const useNonNullFilter = sortCol === "marks";
  const matchedIndices: number[] = [];
  const filterStatuses: Record<number, RowEvaluationStatus> = {};

  students.rows.forEach((row, idx) => {
    const keep = useNonNullFilter ? row[4] !== null : true;
    filterStatuses[idx] = keep ? "matched" : "rejected";
    if (keep) matchedIndices.push(idx);
  });

  const projectedUnsorted = projectRows(
    students,
    ["student_id", "student_name", sortCol === "student_name" ? "marks" : sortCol],
    matchedIndices,
  );

  const sortColIndexInProj = projectedUnsorted.columns.indexOf(sortCol);
  const sortedRows = sortSnapshotRows(
    projectedUnsorted.rows,
    sortColIndexInProj,
    dir,
  );

  const sortedTable: TableSnapshot = {
    id: "STUDENTS_SORTED",
    name: `Sorted by ${sortCol} ${dir}`,
    columns: projectedUnsorted.columns,
    rows: sortedRows,
  };

  const slicedRows = includeLimitOffset
    ? sortedRows.slice(offset, offset + limit)
    : sortedRows;

  const finalTable: TableSnapshot = {
    id: "STUDENTS_FINAL",
    name: includeLimitOffset
      ? `Paginated Result (LIMIT ${limit}${offset > 0 ? ` OFFSET ${offset}` : ""})`
      : sortedTable.name,
    columns: projectedUnsorted.columns,
    rows: slicedRows,
  };

  const limitStatuses: Record<number, RowEvaluationStatus> = {};
  sortedRows.forEach((_row, idx) => {
    const inSlice = idx >= offset && idx < offset + limit;
    limitStatuses[idx] = inSlice ? "matched" : "rejected";
  });

  const projColsSql = projectedUnsorted.columns.join(", ");
  const sqlQuery = includeLimitOffset
    ? `SELECT ${projColsSql}
FROM STUDENTS${useNonNullFilter ? "\nWHERE marks IS NOT NULL" : ""}
ORDER BY ${sortCol} ${dir}
LIMIT ${limit}${offset > 0 ? ` OFFSET ${offset}` : ""};`
    : `SELECT ${projColsSql}
FROM STUDENTS${useNonNullFilter ? "\nWHERE marks IS NOT NULL" : ""}
ORDER BY ${sortCol} ${dir};`;

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation: "Reads all 6 student rows in arbitrary storage order.",
      logicalStage: "FROM",
      operation: includeLimitOffset ? "LIMIT_OFFSET" : "ORDER_BY",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
  ];

  if (useNonNullFilter) {
    steps.push({
      stepIndex: steps.length,
      title: "Filter Non-Null Marks (WHERE marks IS NOT NULL)",
      explanation:
        "Excludes Nora Singh (NULL marks) before sorting and projecting.",
      logicalStage: "WHERE",
      operation: includeLimitOffset ? "LIMIT_OFFSET" : "ORDER_BY",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: filterStatuses,
          highlightedColumns: ["marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    });
  }

  steps.push({
    stepIndex: steps.length,
    title: "Project Columns (SELECT)",
    explanation: `Projects [${projColsSql}] before sorting.`,
    logicalStage: "SELECT",
    operation: includeLimitOffset ? "LIMIT_OFFSET" : "ORDER_BY",
    inputTableIds: ["STUDENTS"],
    tableHighlights: {
      STUDENTS: {
        tableId: "STUDENTS",
        rowStatuses: filterStatuses,
        highlightedColumns: projectedUnsorted.columns,
      },
    },
    evaluatedConditions: [],
    outputTable: projectedUnsorted,
    isFinal: false,
  });

  steps.push({
    stepIndex: steps.length,
    title: `Sort Rows by ${sortCol} ${dir} (ORDER BY)`,
    explanation:
      dir === "ASC"
        ? `Reorders rows in ascending order of ${sortCol} (lowest/earliest first).`
        : `Reorders rows in descending order of ${sortCol} (highest/latest first).`,
    logicalStage: "ORDER BY",
    operation: includeLimitOffset ? "LIMIT_OFFSET" : "ORDER_BY",
    inputTableIds: ["STUDENTS_SORTED"],
    overrideTables: { STUDENTS_SORTED: sortedTable },
    tableHighlights: {
      STUDENTS_SORTED: {
        tableId: "STUDENTS_SORTED",
        rowStatuses: buildAllRowStatuses(sortedTable.rows.length, "matched"),
        highlightedColumns: [sortCol],
      },
    },
    evaluatedConditions: [
      {
        expression: `ORDER BY ${sortCol} ${dir}`,
        rowLabel: `${sortedTable.rows.length} rows`,
        outcome: "APPLIED",
        detail: `Top row: ${sortedTable.rows[0]?.[1]} (${sortedTable.rows[0]?.[sortColIndexInProj]})`,
      },
    ],
    outputTable: sortedTable,
    isFinal: !includeLimitOffset,
  });

  if (includeLimitOffset) {
    steps.push({
      stepIndex: steps.length,
      title: `Slice Window (LIMIT ${limit}${offset > 0 ? ` OFFSET ${offset}` : ""})`,
      explanation:
        offset > 0
          ? `Skips the first ${offset} sorted row(s) and emits the next ${slicedRows.length} row(s).`
          : `Keeps only the first ${slicedRows.length} sorted row(s) and discards the rest.`,
      logicalStage: "LIMIT / OFFSET",
      operation: "LIMIT_OFFSET",
      inputTableIds: ["STUDENTS_SORTED"],
      overrideTables: { STUDENTS_SORTED: sortedTable },
      tableHighlights: {
        STUDENTS_SORTED: {
          tableId: "STUDENTS_SORTED",
          rowStatuses: limitStatuses,
          highlightedColumns: projectedUnsorted.columns,
        },
      },
      evaluatedConditions: [
        {
          expression: `LIMIT ${limit} OFFSET ${offset}`,
          rowLabel: `${slicedRows.length} of ${sortedRows.length} rows`,
          outcome: "APPLIED",
          detail: `Selected positions ${offset + 1}..${offset + slicedRows.length}`,
        },
      ],
      outputTable: finalTable,
      isFinal: true,
    });
  }

  const pipeline: ExecutionTrace["logicalPipeline"] = [
    "FROM",
    ...(useNonNullFilter ? (["WHERE"] as const) : []),
    "SELECT",
    "ORDER BY",
    ...(includeLimitOffset ? (["LIMIT / OFFSET"] as const) : []),
  ];

  return {
    traceId: `sort-${sortCol}-${dir}-${includeLimitOffset ? `${limit}-${offset}` : "all"}`,
    topicId,
    title: includeLimitOffset
      ? `Sorting & Pagination (${sortCol} ${dir})`
      : `Sorting Rows (ORDER BY ${sortCol} ${dir})`,
    sqlQuery,
    operationType: includeLimitOffset ? "LIMIT_OFFSET" : "ORDER_BY",
    logicalPipeline: pipeline,
    initialTables: { STUDENTS: students },
    steps,
    finalResult: finalTable,
  };
}

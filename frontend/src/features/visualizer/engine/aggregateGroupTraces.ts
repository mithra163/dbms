import {
  buildAllRowStatuses,
  computeAggregate,
  getUniSnapshot,
} from "@/features/visualizer/engine/sqlOperations";
import type {
  EvaluatedCondition,
  ExecutionStep,
  ExecutionTrace,
  GroupBucketVisual,
  RowEvaluationStatus,
  TableSnapshot,
  VisualizerParameters,
} from "@/types/visualizer";

export function buildAggregateTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const func = params.aggregateFunc;
  const marksIdx = students.columns.indexOf("marks");

  const values = students.rows.map((r) => r[marksIdx]);
  const resultVal = computeAggregate(values, func, false);
  const countStarVal = computeAggregate(values, "COUNT", true);

  const rowStatuses: Record<number, RowEvaluationStatus> = {};
  const conditions: EvaluatedCondition[] = [];

  students.rows.forEach((row, idx) => {
    const val = row[marksIdx];
    const used = val !== null;
    rowStatuses[idx] = used ? "matched" : "rejected";
    conditions.push({
      expression: `${func}(marks)`,
      rowLabel: `${row[1]}`,
      outcome: used ? "TRUE" : "UNKNOWN",
      detail: used
        ? `Included value ${val}`
        : `NULL skipped by ${func}(marks)`,
    });
  });

  const colAlias = `${func.toLowerCase()}_marks`;
  const resultTable: TableSnapshot = {
    id: "AGG_RESULT",
    name: `${func}(marks) Scalar Result`,
    columns: func === "COUNT" ? ["total_rows", "graded_marks"] : [colAlias],
    rows:
      func === "COUNT"
        ? [[countStarVal, resultVal]]
        : [[resultVal]],
  };

  const sqlQuery =
    func === "COUNT"
      ? `SELECT COUNT(*) AS total_rows,
       COUNT(marks) AS graded_marks
FROM STUDENTS;`
      : `SELECT ${func}(marks) AS ${colAlias}
FROM STUDENTS;`;

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation: "Reads all 6 student rows.",
      logicalStage: "FROM",
      operation: "AGGREGATE",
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
    {
      stepIndex: 1,
      title: `Inspect Non-Null Values in marks`,
      explanation: `${func}(marks) ignores Nora Singh's NULL (5 non-null marks: 92, 88, 76, 95, 68).`,
      logicalStage: "SELECT",
      operation: "AGGREGATE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: ["marks"],
        },
      },
      evaluatedConditions: conditions,
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: `Collapse into Aggregate Result (${func}(marks) = ${resultVal})`,
      explanation:
        func === "COUNT"
          ? `COUNT(*) counts all 6 rows, while COUNT(marks) counts only the 5 non-null rows.`
          : `Computes ${func} across [92, 88, 76, 95, 68] -> ${resultVal}.`,
      logicalStage: "RESULT",
      operation: "AGGREGATE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: ["marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: resultTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `agg-${func}`,
    topicId,
    title: `Aggregate Function: ${func}`,
    sqlQuery,
    operationType: "AGGREGATE",
    logicalPipeline: ["FROM", "SELECT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: resultTable,
  };
}

export function buildGroupHavingTrace(
  topicId: string,
  params: VisualizerParameters,
  mode: "GROUP_BY" | "HAVING" | "WHERE_VS_HAVING",
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const useWhereFilter =
    mode === "WHERE_VS_HAVING" ? params.includeWherePreFilter : false;
  const minCount = mode === "GROUP_BY" ? 1 : Math.max(1, Math.min(3, params.havingThreshold));

  const whereStatuses: Record<number, RowEvaluationStatus> = {};
  const survivingRows: Array<{ idx: number; row: Array<string | number | null> }> = [];
  const whereConditions: EvaluatedCondition[] = [];

  students.rows.forEach((row, idx) => {
    const keep = useWhereFilter ? Number(row[3]) <= 21 : true;
    whereStatuses[idx] = keep ? "matched" : "rejected";
    if (keep) {
      survivingRows.push({ idx, row });
    }
    if (useWhereFilter) {
      whereConditions.push({
        expression: "age <= 21",
        rowLabel: `${row[1]} (age ${row[3]})`,
        outcome: keep ? "TRUE" : "FALSE",
        detail: keep ? "Enters GROUP BY" : "Removed BEFORE grouping",
      });
    }
  });

  // Group surviving rows by department_id
  const groups = new Map<
    number,
    Array<{ idx: number; row: Array<string | number | null> }>
  >();
  survivingRows.forEach((item) => {
    const dept = Number(item.row[2]);
    const bucket = groups.get(dept) ?? [];
    bucket.push(item);
    groups.set(dept, bucket);
  });

  const sortedDepts = [...groups.keys()].sort((a, b) => a - b);
  const allBuckets: GroupBucketVisual[] = [];
  const keptRows: Array<Array<string | number | null>> = [];

  sortedDepts.forEach((dept) => {
    const members = groups.get(dept) ?? [];
    const marksVals = members.map((m) => m.row[4]);
    const avgMarks = computeAggregate(marksVals, "AVG");
    const count = members.length;
    const passesHaving = mode === "GROUP_BY" ? true : count >= minCount;

    allBuckets.push({
      groupKey: `department_id = ${dept}`,
      memberRowLabels: members.map(
        (m) => `${m.row[1]} (marks: ${m.row[4] === null ? "NULL" : m.row[4]})`,
      ),
      aggregateLabel: `COUNT(*)=${count}, AVG=${avgMarks ?? "NULL"}`,
      aggregateValue: count,
      status: passesHaving ? "kept" : "rejected",
    });

    if (passesHaving) {
      keptRows.push([dept, count, avgMarks]);
    }
  });

  const groupedAllTable: TableSnapshot = {
    id: "GROUPED_ALL",
    name: "Grouped Department Buckets",
    columns: ["department_id", "student_count", "avg_marks"],
    rows: sortedDepts.map((dept) => {
      const members = groups.get(dept) ?? [];
      return [
        dept,
        members.length,
        computeAggregate(
          members.map((m) => m.row[4]),
          "AVG",
        ),
      ];
    }),
  };

  const finalTable: TableSnapshot = {
    id: "GROUP_FINAL",
    name:
      mode === "GROUP_BY"
        ? "Grouped Summary"
        : `Surviving Groups (HAVING COUNT(*) >= ${minCount})`,
    columns: ["department_id", "student_count", "avg_marks"],
    rows: keptRows,
  };

  const sqlQuery = `SELECT department_id,
       COUNT(*) AS student_count,
       AVG(marks) AS avg_marks
FROM STUDENTS${useWhereFilter ? "\nWHERE age <= 21" : ""}
GROUP BY department_id${mode !== "GROUP_BY" ? `\nHAVING COUNT(*) >= ${minCount}` : ""}
ORDER BY department_id;`;

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation: "Reads all 6 student rows.",
      logicalStage: "FROM",
      operation: mode === "GROUP_BY" ? "GROUP_BY" : "HAVING",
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

  if (useWhereFilter) {
    steps.push({
      stepIndex: steps.length,
      title: "Pre-Filter Individual Rows (WHERE age <= 21)",
      explanation:
        "WHERE removes Rohan (22) and Nora (23) BEFORE groups are formed—shrinking Department 1's average from 84.0 to 92.0!",
      logicalStage: "WHERE",
      operation: "HAVING",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: whereStatuses,
          highlightedColumns: ["age"],
        },
      },
      evaluatedConditions: whereConditions,
      outputTable: null,
      isFinal: false,
    });
  }

  steps.push({
    stepIndex: steps.length,
    title: "Partition into Buckets & Compute Aggregates (GROUP BY)",
    explanation: `Groups ${survivingRows.length} surviving rows by department_id and computes COUNT(*) and AVG(marks) per bucket.`,
    logicalStage: "GROUP BY",
    operation: mode === "GROUP_BY" ? "GROUP_BY" : "HAVING",
    inputTableIds: ["STUDENTS"],
    tableHighlights: {
      STUDENTS: {
        tableId: "STUDENTS",
        rowStatuses: whereStatuses,
        highlightedColumns: ["department_id", "marks"],
      },
    },
    evaluatedConditions: [],
    groupBuckets: allBuckets.map((b) => ({ ...b, status: "active" })),
    outputTable: groupedAllTable,
    isFinal: mode === "GROUP_BY",
  });

  if (mode !== "GROUP_BY") {
    steps.push({
      stepIndex: steps.length,
      title: `Filter Groups Post-Aggregation (HAVING COUNT(*) >= ${minCount})`,
      explanation: `HAVING tests each aggregated bucket once and keeps ${keptRows.length} group(s) with at least ${minCount} student(s).`,
      logicalStage: "HAVING",
      operation: "HAVING",
      inputTableIds: ["GROUPED_ALL"],
      overrideTables: { GROUPED_ALL: groupedAllTable },
      tableHighlights: {
        GROUPED_ALL: {
          tableId: "GROUPED_ALL",
          rowStatuses: Object.fromEntries(
            allBuckets.map((b, idx) => [
              idx,
              b.status === "kept" ? "matched" : "rejected",
            ]),
          ),
          highlightedColumns: ["student_count"],
        },
      },
      evaluatedConditions: allBuckets.map((b) => ({
        expression: `COUNT(*) >= ${minCount}`,
        rowLabel: b.groupKey,
        outcome: b.status === "kept" ? "TRUE" : "FALSE",
        detail: `${b.aggregateLabel} -> ${b.status === "kept" ? "Kept" : "Discarded"}`,
      })),
      groupBuckets: allBuckets,
      outputTable: finalTable,
      isFinal: true,
    });
  }

  const pipeline: ExecutionTrace["logicalPipeline"] = [
    "FROM",
    ...(useWhereFilter ? (["WHERE"] as const) : []),
    "GROUP BY",
    ...(mode !== "GROUP_BY" ? (["HAVING"] as const) : []),
    "SELECT",
    "ORDER BY",
  ];

  return {
    traceId: `group-${mode}-${minCount}-${useWhereFilter ? "where" : "nowhere"}`,
    topicId,
    title:
      mode === "GROUP_BY"
        ? "GROUP BY Partition & Aggregation"
        : mode === "WHERE_VS_HAVING"
          ? "WHERE (Row Filter) vs HAVING (Group Filter)"
          : "GROUP BY + HAVING Group Filter",
    sqlQuery,
    operationType: mode === "GROUP_BY" ? "GROUP_BY" : "HAVING",
    logicalPipeline: pipeline,
    initialTables: { STUDENTS: students },
    steps,
    finalResult: finalTable,
  };
}

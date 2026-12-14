import {
  buildAllRowStatuses,
  getUniSnapshot,
} from "@/features/visualizer/engine/sqlOperations";
import type {
  ExecutionStep,
  ExecutionTrace,
  TableSnapshot,
  VisualizerParameters,
} from "@/types/visualizer";

export function buildAdvancedSqlTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");

  // Window functions: ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, Window Functions overview
  if (
    topicId === "ch-13-window-functions" ||
    topicId === "ch-13-row-number" ||
    topicId === "ch-13-rank" ||
    topicId === "ch-13-dense-rank" ||
    topicId === "ch-13-lag" ||
    topicId === "ch-13-lead"
  ) {
    const windowInput: TableSnapshot = {
      id: "WINDOW_STUDENTS",
      name: "STUDENTS (Ordered by marks DESC for Window Frame)",
      columns: ["student_id", "student_name", "marks"],
      rows: [
        [104, "Elena Cruz", 95],
        [101, "Aarav Nair", 92],
        [102, "Maya Lin", 88],
        [105, "Kabir Mehta", 88],
        [103, "Rohan Verma", 76],
      ],
    };

    const fnLabel =
      topicId === "ch-13-row-number"
        ? "ROW_NUMBER()"
        : topicId === "ch-13-rank"
          ? "RANK()"
          : topicId === "ch-13-dense-rank"
            ? "DENSE_RANK()"
            : topicId === "ch-13-lag"
              ? "LAG(marks)"
              : topicId === "ch-13-lead"
                ? "LEAD(marks)"
                : "DENSE_RANK() OVER (ORDER BY marks DESC)";

    const computedValues: Record<string, Array<number | null>> = {
      "ch-13-row-number": [1, 2, 3, 4, 5],
      "ch-13-rank": [1, 2, 3, 3, 5],
      "ch-13-dense-rank": [1, 2, 3, 3, 4],
      "ch-13-window-functions": [1, 2, 3, 3, 4],
      "ch-13-lag": [null, 95, 92, 88, 88],
      "ch-13-lead": [92, 88, 88, 76, null],
    };

    const colName =
      topicId === "ch-13-lag"
        ? "prev_marks"
        : topicId === "ch-13-lead"
          ? "next_marks"
          : "window_val";

    const vals = computedValues[topicId] ?? [1, 2, 3, 3, 4];
    const windowOutput: TableSnapshot = {
      id: "WINDOW_OUTPUT",
      name: `Result With ${fnLabel}`,
      columns: ["student_name", "marks", colName],
      rows: windowInput.rows.map((r, i) => [r[1], r[2], vals[i]]),
    };

    const steps: ExecutionStep[] = [
      {
        stepIndex: 0,
        title: "Sort Frame by ORDER BY marks DESC",
        explanation:
          "Unlike GROUP BY (which collapses rows), window functions sort a sliding window over all rows while preserving every individual student row.",
        logicalStage: "ORDER BY",
        operation: "ORDER_BY",
        inputTableIds: ["WINDOW_STUDENTS"],
        tableHighlights: {
          WINDOW_STUDENTS: {
            tableId: "WINDOW_STUDENTS",
            rowStatuses: buildAllRowStatuses(windowInput.rows.length, "evaluating"),
            highlightedColumns: ["marks"],
          },
        },
        evaluatedConditions: [],
        outputTable: null,
        isFinal: false,
      },
      {
        stepIndex: 1,
        title: `Slide Window Frame & Compute ${fnLabel}`,
        explanation:
          topicId === "ch-13-rank"
            ? "Notice tied marks (88 and 88) both receive rank 3, and the next student skips rank 4 to rank 5."
            : topicId === "ch-13-dense-rank"
              ? "Tied marks (88 and 88) both receive rank 3, and the next rank is 4 with no gaps."
              : topicId === "ch-13-lag" || topicId === "ch-13-lead"
                ? "The window reads adjacent rows without self-joining, producing NULL at partition boundaries."
                : "Each row receives its sequential or partition rank while retaining all columns.",
        logicalStage: "RESULT",
        operation: "SELECT",
        inputTableIds: ["WINDOW_STUDENTS"],
        tableHighlights: {
          WINDOW_STUDENTS: {
            tableId: "WINDOW_STUDENTS",
            rowStatuses: {
              0: "matched",
              1: "matched",
              2: "updated",
              3: "updated",
              4: "matched",
            },
            highlightedColumns: ["student_name", "marks"],
          },
        },
        evaluatedConditions: windowInput.rows.map((r, i) => ({
          expression: fnLabel,
          rowLabel: `${r[1]} (marks=${r[2]})`,
          outcome: "APPLIED",
          detail: `${colName} = ${vals[i] === null ? "NULL" : vals[i]}`,
        })),
        outputTable: windowOutput,
        isFinal: true,
      },
    ];

    return {
      traceId: `win-${topicId}`,
      topicId,
      title: `Window Function: ${fnLabel}`,
      sqlQuery: `SELECT student_name, marks,\n  ${fnLabel.includes("OVER") ? fnLabel : `${fnLabel} OVER (ORDER BY marks DESC)`} AS ${colName}\nFROM STUDENTS;`,
      operationType: "SELECT",
      logicalPipeline: ["ORDER BY", "RESULT"],
      initialTables: { WINDOW_STUDENTS: windowInput },
      steps,
      finalResult: windowOutput,
    };
  }

  // Views, Indexes, CTEs, Recursive CTEs
  const filteredRows = students.rows.filter((r) => Number(r[4] ?? 0) >= 85);
  const cteOutput: TableSnapshot = {
    id: "ADV_OUTPUT",
    name:
      topicId === "ch-13-indexes"
        ? "B-Tree Index Seek Result"
        : topicId === "ch-13-recursive-ctes"
          ? "Recursive Sequence Output"
          : "CTE / View Result",
    columns:
      topicId === "ch-13-recursive-ctes"
        ? ["level_num"]
        : ["student_id", "student_name", "marks"],
    rows:
      topicId === "ch-13-recursive-ctes"
        ? [[1], [2], [3], [4], [5]]
        : filteredRows.map((r) => [r[0], r[1], r[4]]),
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title:
        topicId === "ch-13-indexes"
          ? "Traverse Sorted B-Tree Index Keys"
          : topicId === "ch-13-recursive-ctes"
            ? "Execute Anchor Base Case (n = 1)"
            : "Evaluate Named Sub-Query / CTE Definition",
      explanation:
        topicId === "ch-13-indexes"
          ? "Instead of scanning every row one by one, an index jumps directly to keys with marks >= 85."
          : topicId === "ch-13-recursive-ctes"
            ? "Anchor selects 1, then the recursive step computes n + 1 until n < 5 terminates."
            : "The DBMS builds the named temporary relation (or expands the saved View definition) before the outer SELECT reads it.",
      logicalStage: "FROM",
      operation: "WHERE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: Object.fromEntries(
            students.rows.map((r, i) => [
              i,
              Number(r[4] ?? 0) >= 85 ? "matched" : "rejected",
            ]),
          ),
          highlightedColumns: ["marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: "Final Projected Result",
      explanation: "The outer SELECT projects the clean final rows from the computed stage.",
      logicalStage: "RESULT",
      operation: "SELECT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "matched"),
          highlightedColumns: ["student_name", "marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: cteOutput,
      isFinal: true,
    },
  ];

  const sqlMap: Record<string, string> = {
    "ch-13-views":
      "CREATE VIEW HONOR_ROLL AS\nSELECT student_id, student_name, marks FROM STUDENTS WHERE marks >= 85;\nSELECT * FROM HONOR_ROLL;",
    "ch-13-indexes":
      "CREATE INDEX idx_students_marks ON STUDENTS(marks);\nSELECT student_id, student_name, marks FROM STUDENTS WHERE marks >= 85;",
    "ch-13-ctes":
      "WITH HonorRoll AS (\n  SELECT student_id, student_name, marks FROM STUDENTS WHERE marks >= 85\n)\nSELECT * FROM HonorRoll;",
    "ch-13-recursive-ctes":
      "WITH RECURSIVE seq(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM seq WHERE n < 5\n)\nSELECT n FROM seq;",
  };

  return {
    traceId: `adv-${topicId}`,
    topicId,
    title: "Advanced SQL Execution Flow",
    sqlQuery: sqlMap[topicId] ?? sqlMap["ch-13-ctes"],
    operationType: "SELECT",
    logicalPipeline: ["FROM", "RESULT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: cteOutput,
  };
}

export function buildTransactionTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const isRollback = topicId === "ch-14-rollback" || topicId === "ch-14-savepoint";

  const modifiedTable: TableSnapshot = {
    ...students,
    id: "STUDENTS_TX_BUFFER",
    name: "STUDENTS (Inside Open Transaction)",
    rows: students.rows.map((r, idx) => (idx === 2 ? [103, "Rohan Verma", 2, 22, 99, "Pune"] : [...r])),
  };

  const finalTable: TableSnapshot = isRollback
    ? {
        ...students,
        id: "STUDENTS_ROLLED_BACK",
        name: "STUDENTS (Restored After ROLLBACK)",
      }
    : {
        ...modifiedTable,
        id: "STUDENTS_COMMITTED",
        name: "STUDENTS (Durably Committed)",
      };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "BEGIN Transaction Snapshot",
      explanation:
        "BEGIN starts an isolated transaction checkpoint. Row 103 currently has marks = 76.",
      logicalStage: "DML_TARGET",
      operation: "UPDATE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: ["marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: "Execute Uncommitted UPDATE (76 -> 99)",
      explanation:
        "UPDATE changes Rohan Verma's marks from 76 to 99 inside the active transaction buffer. Other sessions cannot see uncommitted changes.",
      logicalStage: "DML_TARGET",
      operation: "UPDATE",
      inputTableIds: ["STUDENTS_TX_BUFFER"],
      overrideTables: { STUDENTS_TX_BUFFER: modifiedTable },
      tableHighlights: {
        STUDENTS_TX_BUFFER: {
          tableId: "STUDENTS_TX_BUFFER",
          rowStatuses: {
            ...buildAllRowStatuses(students.rows.length, "neutral"),
            2: "updated",
          },
          highlightedColumns: ["marks"],
          cellNotes: { "2:4": "76 -> 99 (uncommitted)" },
        },
      },
      evaluatedConditions: [
        {
          expression: "SAVEPOINT / Transaction Buffer",
          rowLabel: "student_id=103",
          outcome: "APPLIED",
          detail: "Change staged; reversible until COMMIT.",
        },
      ],
      outputTable: modifiedTable,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: isRollback
        ? "ROLLBACK Rewinds Uncommitted Changes"
        : "COMMIT Persists Changes Atomically (ACID)",
      explanation: isRollback
        ? "ROLLBACK undoes every staged change back to BEGIN/SAVEPOINT, cleanly restoring marks = 76."
        : "COMMIT makes all staged changes permanent and visible across future queries—satisfying Atomicity & Durability.",
      logicalStage: "RESULT",
      operation: "UPDATE",
      inputTableIds: [finalTable.id],
      overrideTables: { [finalTable.id]: finalTable },
      tableHighlights: {
        [finalTable.id]: {
          tableId: finalTable.id,
          rowStatuses: {
            ...buildAllRowStatuses(students.rows.length, "neutral"),
            2: isRollback ? "matched" : "updated",
          },
          highlightedColumns: ["marks"],
          cellNotes: isRollback
            ? { "2:4": "99 -> 76 (reverted)" }
            : { "2:4": "76 -> 99 (committed)" },
        },
      },
      evaluatedConditions: [],
      outputTable: finalTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `tx-${topicId}`,
    topicId,
    title: isRollback ? "Transaction ROLLBACK Rewind" : "Transaction COMMIT Lifecycle",
    sqlQuery: isRollback
      ? "BEGIN TRANSACTION;\nUPDATE STUDENTS SET marks = 99 WHERE student_id = 103;\nROLLBACK;"
      : "BEGIN TRANSACTION;\nUPDATE STUDENTS SET marks = 99 WHERE student_id = 103;\nCOMMIT;",
    operationType: "UPDATE",
    logicalPipeline: ["DML_TARGET", "RESULT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: finalTable,
  };
}

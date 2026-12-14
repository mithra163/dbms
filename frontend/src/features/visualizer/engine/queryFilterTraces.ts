import {
  buildAllRowStatuses,
  compareNumeric,
  getUniSnapshot,
  matchLikePattern,
  projectRows,
} from "@/features/visualizer/engine/sqlOperations";
import type {
  EvaluatedCondition,
  ExecutionStep,
  ExecutionTrace,
  RowEvaluationStatus,
  TableSnapshot,
  VisualizerParameters,
} from "@/types/visualizer";

export function buildSelectTrace(
  topicId: string,
  params: VisualizerParameters,
  mode: "SELECT" | "SELECT_ALL" | "ALIASES",
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const cols =
    mode === "SELECT_ALL"
      ? [...students.columns]
      : params.selectedColumns.length > 0
        ? params.selectedColumns
        : ["student_name", "marks"];

  const outputHeaders =
    mode === "ALIASES"
      ? cols.map((c) =>
          c === "student_name"
            ? "learner_name"
            : c === "marks"
              ? "exam_score"
              : c === "city"
                ? "hometown"
                : c,
        )
      : cols;

  const projected = projectRows(students, cols);
  const aliasedResult: TableSnapshot = {
    ...projected,
    columns: outputHeaders,
  };

  const selectClause =
    mode === "SELECT_ALL"
      ? "*"
      : mode === "ALIASES"
        ? cols
            .map((c, idx) => `${c} AS ${outputHeaders[idx]}`)
            .join(", ")
        : cols.join(", ");

  const sqlQuery = `SELECT ${selectClause}
FROM STUDENTS;`;

  const muted = students.columns.filter((c) => !cols.includes(c));

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation:
        "SQL always identifies and loads the source relation from FROM first—all 6 rows and 6 columns are in scope.",
      logicalStage: "FROM",
      operation: "SELECT",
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
      title:
        mode === "SELECT_ALL"
          ? "Expand Wildcard (*) Across All Columns"
          : `Project Selected Columns (${cols.join(", ")})`,
      explanation:
        mode === "SELECT_ALL"
          ? "The * wildcard expands to every column defined on STUDENTS in schema order."
          : `Keeps only [${cols.join(", ")}] and drops unselected columns (${muted.join(", ") || "none"}).`,
      logicalStage: "SELECT",
      operation: "SELECT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "matched"),
          highlightedColumns: cols,
          mutedColumns: muted,
        },
      },
      evaluatedConditions: [
        {
          expression: `Projection (${cols.length} of ${students.columns.length} columns)`,
          rowLabel: "All 6 rows",
          outcome: "APPLIED",
          detail:
            mode === "ALIASES"
              ? `Renamed headers to [${outputHeaders.join(", ")}] for this output only.`
              : `Retained columns: ${cols.join(", ")}.`,
        },
      ],
      outputTable: aliasedResult,
      isFinal: true,
    },
  ];

  return {
    traceId: `select-${mode}-${cols.join("-")}`,
    topicId,
    title:
      mode === "SELECT_ALL"
        ? "SELECT * Column Expansion"
        : mode === "ALIASES"
          ? "Column Projection with Aliases"
          : "SELECT Column Projection",
    sqlQuery,
    operationType: "SELECT",
    logicalPipeline: ["FROM", "SELECT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: aliasedResult,
  };
}

export function buildDistinctTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const col = params.distinctColumn;
  const colIdx = students.columns.indexOf(col);

  const seen = new Set<string>();
  const rowStatuses: Record<number, RowEvaluationStatus> = {};
  const uniqueRows: Array<Array<string | number | null>> = [];
  const conditions: EvaluatedCondition[] = [];

  students.rows.forEach((row, idx) => {
    const val = row[colIdx];
    const key = String(val);
    if (!seen.has(key)) {
      seen.add(key);
      rowStatuses[idx] = "matched";
      uniqueRows.push([val]);
      conditions.push({
        expression: `DISTINCT ${col}`,
        rowLabel: `${row[1]} (${key})`,
        outcome: "TRUE",
        detail: `First occurrence of '${key}' — retained`,
      });
    } else {
      rowStatuses[idx] = "rejected";
      conditions.push({
        expression: `DISTINCT ${col}`,
        rowLabel: `${row[1]} (${key})`,
        outcome: "FALSE",
        detail: `Duplicate '${key}' — collapsed`,
      });
    }
  });

  const projectedAll = projectRows(students, [col]);
  const dedupedTable: TableSnapshot = {
    id: "STUDENTS_DISTINCT",
    name: `Unique ${col} values`,
    columns: [col],
    rows: uniqueRows,
  };

  const sqlQuery = `SELECT DISTINCT ${col}
FROM STUDENTS;`;

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation: `Reads all 6 rows of STUDENTS before projecting ${col}.`,
      logicalStage: "FROM",
      operation: "DISTINCT",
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
      title: `Project Column (${col}) Including Duplicates`,
      explanation: `Projects ${col} for every row—notice repeated values (${col === "city" ? "Bengaluru appears twice" : "departments 1 and 2 repeat"}).`,
      logicalStage: "SELECT",
      operation: "DISTINCT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "evaluating"),
          highlightedColumns: [col],
        },
      },
      evaluatedConditions: [],
      outputTable: projectedAll,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: "Eliminate Duplicate Rows (DISTINCT)",
      explanation: `Keeps each unique ${col} value once (${uniqueRows.length} unique rows from 6 total rows).`,
      logicalStage: "DISTINCT",
      operation: "DISTINCT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: [col],
        },
      },
      evaluatedConditions: conditions,
      outputTable: dedupedTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `distinct-${col}`,
    topicId,
    title: "SELECT DISTINCT Deduplication",
    sqlQuery,
    operationType: "DISTINCT",
    logicalPipeline: ["FROM", "SELECT", "DISTINCT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: dedupedTable,
  };
}

export function buildWhereTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const op = params.operator;
  const threshold = params.filterValue;
  const marksIdx = students.columns.indexOf("marks");

  const rowStatuses: Record<number, RowEvaluationStatus> = {};
  const conditions: EvaluatedCondition[] = [];
  const matchedIndices: number[] = [];

  students.rows.forEach((row, idx) => {
    const val = row[marksIdx];
    const outcome = compareNumeric(val, op, threshold);
    const passed = outcome === "TRUE";
    rowStatuses[idx] = passed ? "matched" : "rejected";
    if (passed) matchedIndices.push(idx);
    conditions.push({
      expression: `${val === null ? "NULL" : val} ${op} ${threshold}`,
      rowLabel: `${row[1]} (${row[0]})`,
      outcome,
      detail: passed
        ? "Condition TRUE — row kept"
        : outcome === "UNKNOWN"
          ? "NULL comparison yields UNKNOWN — row discarded"
          : "Condition FALSE — row discarded",
    });
  });

  const filteredProjection = projectRows(
    students,
    ["student_id", "student_name", "marks"],
    matchedIndices,
  );

  const sqlQuery = `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE marks ${op} ${threshold};`;

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation: "Reads all 6 student rows before evaluating the WHERE predicate.",
      logicalStage: "FROM",
      operation: "WHERE",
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
      title: `Evaluate WHERE marks ${op} ${threshold}`,
      explanation: `Tests each row independently: ${matchedIndices.length} row(s) evaluate to TRUE and ${students.rows.length - matchedIndices.length} are discarded (including NULL marks).`,
      logicalStage: "WHERE",
      operation: "WHERE",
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
      title: "Project Columns from Surviving Rows (SELECT)",
      explanation: `Projects (student_id, student_name, marks) across the ${matchedIndices.length} surviving row(s).`,
      logicalStage: "SELECT",
      operation: "WHERE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: ["student_id", "student_name", "marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: filteredProjection,
      isFinal: true,
    },
  ];

  return {
    traceId: `where-${op}-${threshold}`,
    topicId,
    title: "WHERE Row Filtering",
    sqlQuery,
    operationType: "WHERE",
    logicalPipeline: ["FROM", "WHERE", "SELECT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: filteredProjection,
  };
}

export function buildLogicTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const mode = params.logicMode;
  const threshold = params.filterValue;

  const rowStatuses: Record<number, RowEvaluationStatus> = {};
  const conditions: EvaluatedCondition[] = [];
  const matchedIndices: number[] = [];

  students.rows.forEach((row, idx) => {
    const dept = row[2];
    const marks = row[4];
    const c1 = dept === 1;
    const c2 = compareNumeric(marks, ">=", threshold);

    let passed = false;
    let outcome: "TRUE" | "FALSE" | "UNKNOWN" = "FALSE";
    if (mode === "AND") {
      passed = c1 && c2 === "TRUE";
      outcome = passed ? "TRUE" : c1 && c2 === "UNKNOWN" ? "UNKNOWN" : "FALSE";
    } else if (mode === "OR") {
      passed = c1 || c2 === "TRUE";
      outcome = passed ? "TRUE" : c2 === "UNKNOWN" ? "UNKNOWN" : "FALSE";
    } else {
      // NOT (city = 'Bengaluru')
      const isBlr = row[5] === "Bengaluru";
      passed = !isBlr;
      outcome = passed ? "TRUE" : "FALSE";
    }

    rowStatuses[idx] = passed ? "matched" : "rejected";
    if (passed) matchedIndices.push(idx);

    conditions.push({
      expression:
        mode === "NOT"
          ? `NOT (city = 'Bengaluru')`
          : `dept=${dept} ${mode} marks>=${threshold}`,
      rowLabel: `${row[1]}`,
      outcome,
      detail:
        mode === "NOT"
          ? `city='${row[5]}' -> ${passed ? "Kept" : "Excluded"}`
          : `dept=1 is ${c1}, marks>=${threshold} is ${c2} -> ${passed ? "Kept" : "Rejected"}`,
    });
  });

  const sqlQuery =
    mode === "NOT"
      ? `SELECT student_id, student_name, city
FROM STUDENTS
WHERE NOT (city = 'Bengaluru');`
      : `SELECT student_id, student_name, department_id, marks
FROM STUDENTS
WHERE department_id = 1 ${mode} marks >= ${threshold};`;

  const cols =
    mode === "NOT"
      ? ["student_id", "student_name", "city"]
      : ["student_id", "student_name", "department_id", "marks"];

  const outTable = projectRows(students, cols, matchedIndices);

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Load Source Table (FROM STUDENTS)",
      explanation: "Reads all 6 student records.",
      logicalStage: "FROM",
      operation: "AND_OR_NOT",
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
      title: `Evaluate Boolean Logic (${mode})`,
      explanation:
        mode === "AND"
          ? "AND requires BOTH conditions to be TRUE simultaneously."
          : mode === "OR"
            ? "OR keeps a row if EITHER condition evaluates to TRUE."
            : "NOT flips TRUE to FALSE and FALSE to TRUE.",
      logicalStage: "WHERE",
      operation: "AND_OR_NOT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: mode === "NOT" ? ["city"] : ["department_id", "marks"],
        },
      },
      evaluatedConditions: conditions,
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: `Project ${matchedIndices.length} Qualifying Row(s)`,
      explanation: `Projects [${cols.join(", ")}] from rows passing the ${mode} filter.`,
      logicalStage: "SELECT",
      operation: "AND_OR_NOT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: cols,
        },
      },
      evaluatedConditions: [],
      outputTable: outTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `logic-${mode}-${threshold}`,
    topicId,
    title: `Logical Operator: ${mode}`,
    sqlQuery,
    operationType: "AND_OR_NOT",
    logicalPipeline: ["FROM", "WHERE", "SELECT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: outTable,
  };
}

export function buildPatternRangeTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const mode = params.patternMode;
  if (mode === "LIKE") {
    const courses = getUniSnapshot("COURSES");
    const pattern = params.likePattern;
    const rowStatuses: Record<number, RowEvaluationStatus> = {};
    const conditions: EvaluatedCondition[] = [];
    const matchedIndices: number[] = [];
    const targetCol = pattern === "%Data%" ? "course_name" : "course_id";
    const colIdx = courses.columns.indexOf(targetCol);

    courses.rows.forEach((row, idx) => {
      const ok = matchLikePattern(row[colIdx], pattern);
      rowStatuses[idx] = ok ? "matched" : "rejected";
      if (ok) matchedIndices.push(idx);
      conditions.push({
        expression: `${targetCol} LIKE '${pattern}'`,
        rowLabel: `${row[0]} (${row[colIdx]})`,
        outcome: ok ? "TRUE" : "FALSE",
        detail: ok ? "Pattern matches" : "Pattern does not match",
      });
    });

    const out = projectRows(courses, ["course_id", "course_name", "credits"], matchedIndices);
    const sqlQuery = `SELECT course_id, course_name, credits
FROM COURSES
WHERE ${targetCol} LIKE '${pattern}';`;

    return {
      traceId: `like-${pattern}`,
      topicId,
      title: `LIKE Wildcard Pattern (${pattern})`,
      sqlQuery,
      operationType: "IN_BETWEEN_LIKE",
      logicalPipeline: ["FROM", "WHERE", "SELECT"],
      initialTables: { COURSES: courses },
      steps: [
        {
          stepIndex: 0,
          title: "Load COURSES Table",
          explanation: "Reads all 5 university course records.",
          logicalStage: "FROM",
          operation: "IN_BETWEEN_LIKE",
          inputTableIds: ["COURSES"],
          tableHighlights: {
            COURSES: {
              tableId: "COURSES",
              rowStatuses: buildAllRowStatuses(courses.rows.length, "neutral"),
              highlightedColumns: [],
            },
          },
          evaluatedConditions: [],
          outputTable: null,
          isFinal: false,
        },
        {
          stepIndex: 1,
          title: `Match ${targetCol} LIKE '${pattern}'`,
          explanation: "Tests wildcard pattern % (0+ characters) across each row.",
          logicalStage: "WHERE",
          operation: "IN_BETWEEN_LIKE",
          inputTableIds: ["COURSES"],
          tableHighlights: {
            COURSES: {
              tableId: "COURSES",
              rowStatuses,
              highlightedColumns: [targetCol],
            },
          },
          evaluatedConditions: conditions,
          outputTable: null,
          isFinal: false,
        },
        {
          stepIndex: 2,
          title: "Return Matching Courses",
          explanation: `${matchedIndices.length} course(s) matched '${pattern}'.`,
          logicalStage: "SELECT",
          operation: "IN_BETWEEN_LIKE",
          inputTableIds: ["COURSES"],
          tableHighlights: {
            COURSES: {
              tableId: "COURSES",
              rowStatuses,
              highlightedColumns: ["course_id", "course_name", "credits"],
            },
          },
          evaluatedConditions: [],
          outputTable: out,
          isFinal: true,
        },
      ],
      finalResult: out,
    };
  }

  const students = getUniSnapshot("STUDENTS");
  const rowStatuses: Record<number, RowEvaluationStatus> = {};
  const conditions: EvaluatedCondition[] = [];
  const matchedIndices: number[] = [];

  if (mode === "IN") {
    const allowed = new Set(["Bengaluru", "Mumbai", "Chennai"]);
    students.rows.forEach((row, idx) => {
      const ok = allowed.has(String(row[5]));
      rowStatuses[idx] = ok ? "matched" : "rejected";
      if (ok) matchedIndices.push(idx);
      conditions.push({
        expression: `city IN ('Bengaluru', 'Mumbai', 'Chennai')`,
        rowLabel: `${row[1]} (${row[5]})`,
        outcome: ok ? "TRUE" : "FALSE",
        detail: ok ? "City is in set" : "City outside set",
      });
    });

    const out = projectRows(students, ["student_name", "city"], matchedIndices);
    return {
      traceId: "in-cities",
      topicId,
      title: "IN Set Membership Filter",
      sqlQuery: `SELECT student_name, city
FROM STUDENTS
WHERE city IN ('Bengaluru', 'Mumbai', 'Chennai');`,
      operationType: "IN_BETWEEN_LIKE",
      logicalPipeline: ["FROM", "WHERE", "SELECT"],
      initialTables: { STUDENTS: students },
      steps: [
        {
          stepIndex: 0,
          title: "Load STUDENTS Table",
          explanation: "Loads all 6 student rows.",
          logicalStage: "FROM",
          operation: "IN_BETWEEN_LIKE",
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
          title: "Check Membership in ('Bengaluru', 'Mumbai', 'Chennai')",
          explanation: "Tests each city value against the discrete set.",
          logicalStage: "WHERE",
          operation: "IN_BETWEEN_LIKE",
          inputTableIds: ["STUDENTS"],
          tableHighlights: {
            STUDENTS: {
              tableId: "STUDENTS",
              rowStatuses,
              highlightedColumns: ["city"],
            },
          },
          evaluatedConditions: conditions,
          outputTable: null,
          isFinal: false,
        },
        {
          stepIndex: 2,
          title: "Emit Matching Students",
          explanation: `Projects ${matchedIndices.length} matching rows.`,
          logicalStage: "SELECT",
          operation: "IN_BETWEEN_LIKE",
          inputTableIds: ["STUDENTS"],
          tableHighlights: {
            STUDENTS: {
              tableId: "STUDENTS",
              rowStatuses,
              highlightedColumns: ["student_name", "city"],
            },
          },
          evaluatedConditions: [],
          outputTable: out,
          isFinal: true,
        },
      ],
      finalResult: out,
    };
  }

  // BETWEEN
  const high = Math.max(75, params.filterValue);
  const low = Math.min(75, high - 10);
  students.rows.forEach((row, idx) => {
    const marks = row[4];
    const ok = typeof marks === "number" && marks >= low && marks <= high;
    rowStatuses[idx] = ok ? "matched" : "rejected";
    if (ok) matchedIndices.push(idx);
    conditions.push({
      expression: `marks BETWEEN ${low} AND ${high}`,
      rowLabel: `${row[1]} (${marks === null ? "NULL" : marks})`,
      outcome: marks === null ? "UNKNOWN" : ok ? "TRUE" : "FALSE",
      detail:
        marks === null
          ? "NULL yields UNKNOWN"
          : ok
            ? `Inclusive range [${low}, ${high}] matched`
            : `Outside [${low}, ${high}]`,
    });
  });

  const out = projectRows(students, ["student_name", "marks"], matchedIndices);
  return {
    traceId: `between-${low}-${high}`,
    topicId,
    title: `BETWEEN Inclusive Range (${low}..${high})`,
    sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks BETWEEN ${low} AND ${high};`,
    operationType: "IN_BETWEEN_LIKE",
    logicalPipeline: ["FROM", "WHERE", "SELECT"],
    initialTables: { STUDENTS: students },
    steps: [
      {
        stepIndex: 0,
        title: "Load STUDENTS Table",
        explanation: "Reads all 6 student rows.",
        logicalStage: "FROM",
        operation: "IN_BETWEEN_LIKE",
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
        title: `Evaluate marks >= ${low} AND marks <= ${high}`,
        explanation: "BETWEEN tests both lower and upper endpoints inclusively.",
        logicalStage: "WHERE",
        operation: "IN_BETWEEN_LIKE",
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
        title: "Return Rows Inside Range",
        explanation: `${matchedIndices.length} student(s) fall within [${low}, ${high}].`,
        logicalStage: "SELECT",
        operation: "IN_BETWEEN_LIKE",
        inputTableIds: ["STUDENTS"],
        tableHighlights: {
          STUDENTS: {
            tableId: "STUDENTS",
            rowStatuses,
            highlightedColumns: ["student_name", "marks"],
          },
        },
        evaluatedConditions: [],
        outputTable: out,
        isFinal: true,
      },
    ],
    finalResult: out,
  };
}

export function buildNullCheckTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const mode = params.nullCheckMode;
  const wantNull = mode === "IS NULL";

  const rowStatuses: Record<number, RowEvaluationStatus> = {};
  const conditions: EvaluatedCondition[] = [];
  const matchedIndices: number[] = [];

  students.rows.forEach((row, idx) => {
    const marks = row[4];
    const isNull = marks === null;
    const passed = wantNull ? isNull : !isNull;
    rowStatuses[idx] = passed ? "matched" : "rejected";
    if (passed) matchedIndices.push(idx);
    conditions.push({
      expression: `marks ${mode}`,
      rowLabel: `${row[1]} (marks=${marks === null ? "NULL" : marks})`,
      outcome: passed ? "TRUE" : "FALSE",
      detail: isNull
        ? wantNull
          ? "NULL marker detected -> TRUE"
          : "NULL marker detected -> FALSE"
        : wantNull
          ? "Has concrete score -> FALSE"
          : "Has concrete score -> TRUE",
    });
  });

  const out = projectRows(students, ["student_id", "student_name", "marks"], matchedIndices);

  return {
    traceId: `null-${wantNull ? "is-null" : "is-not-null"}`,
    topicId,
    title: `Handling Missing Values (${mode})`,
    sqlQuery: `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE marks ${mode};`,
    operationType: "IS_NULL",
    logicalPipeline: ["FROM", "WHERE", "SELECT"],
    initialTables: { STUDENTS: students },
    steps: [
      {
        stepIndex: 0,
        title: "Load STUDENTS Table",
        explanation:
          "Students 101–105 have numeric marks, while student 106 (Nora Singh) has NULL (unknown/missing marks).",
        logicalStage: "FROM",
        operation: "IS_NULL",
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
        title: `Inspect NULL Markers (${mode})`,
        explanation:
          "Unlike = NULL (which always yields UNKNOWN), IS NULL / IS NOT NULL checks the cell's NULL marker directly and returns strict TRUE or FALSE.",
        logicalStage: "WHERE",
        operation: "IS_NULL",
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
        title: "Emit Final Filtered Result",
        explanation: `${matchedIndices.length} student(s) satisfied marks ${mode}.`,
        logicalStage: "SELECT",
        operation: "IS_NULL",
        inputTableIds: ["STUDENTS"],
        tableHighlights: {
          STUDENTS: {
            tableId: "STUDENTS",
            rowStatuses,
            highlightedColumns: ["student_id", "student_name", "marks"],
          },
        },
        evaluatedConditions: [],
        outputTable: out,
        isFinal: true,
      },
    ],
    finalResult: out,
  };
}

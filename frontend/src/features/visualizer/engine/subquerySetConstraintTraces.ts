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

export function buildExtraDdlTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");

  if (topicId === "ch-02-alter-table") {
    const altered: TableSnapshot = {
      ...students,
      id: "STUDENTS_ALTERED",
      name: "STUDENTS (After ALTER TABLE ADD COLUMN)",
      columns: [...students.columns, "email"],
      rows: students.rows.map((r) => [...r, null]),
    };

    const steps: ExecutionStep[] = [
      {
        stepIndex: 0,
        title: "Original STUDENTS Schema (6 Columns)",
        explanation:
          "STUDENTS currently has 6 columns before ALTER TABLE adds an optional email column.",
        logicalStage: "SCHEMA",
        operation: "CREATE_TABLE",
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
        title: "Append Column 'email' With NULL Backfill",
        explanation:
          "ALTER TABLE ADD COLUMN appends the new column across all existing rows, initializing existing rows to NULL (unless DEFAULT is given).",
        logicalStage: "RESULT",
        operation: "CREATE_TABLE",
        inputTableIds: ["STUDENTS_ALTERED"],
        overrideTables: { STUDENTS_ALTERED: altered },
        tableHighlights: {
          STUDENTS_ALTERED: {
            tableId: "STUDENTS_ALTERED",
            rowStatuses: buildAllRowStatuses(altered.rows.length, "updated"),
            highlightedColumns: ["email"],
          },
        },
        evaluatedConditions: [],
        outputTable: altered,
        isFinal: true,
      },
    ];

    return {
      traceId: "ddl-alter-table",
      topicId,
      title: "ALTER TABLE Schema Evolution",
      sqlQuery: "ALTER TABLE STUDENTS ADD COLUMN email TEXT;",
      operationType: "CREATE_TABLE",
      logicalPipeline: ["SCHEMA", "RESULT"],
      initialTables: { STUDENTS: students },
      steps,
      finalResult: altered,
    };
  }

  const isDrop = topicId === "ch-02-drop-table";
  const isTruncate = topicId === "ch-02-truncate-table";

  const emptyAfter: TableSnapshot = {
    id: "RESULT_STATE",
    name: isDrop ? "Catalog (Table Dropped)" : "STUDENTS (0 Rows, Schema Kept)",
    columns: isDrop ? ["catalog_status"] : students.columns,
    rows: isDrop ? [["Table STUDENTS removed from database"]] : [],
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Inspect Existing STUDENTS Table",
      explanation: isTruncate
        ? "TRUNCATE removes all rows while preserving the table schema and column definitions."
        : isDrop
          ? "DROP TABLE permanently deletes both the table rows and its schema catalog definition."
          : "CREATE DATABASE allocates a logical database catalog container before creating tables.",
      logicalStage: "SCHEMA",
      operation: isDrop || isTruncate ? "DELETE" : "CREATE_TABLE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(
            students.rows.length,
            isDrop || isTruncate ? "deleted" : "matched",
          ),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: isDrop
        ? "Table Definition & Data Removed"
        : isTruncate
          ? "All Rows Removed; Schema Intact"
          : "Database Catalog Ready",
      explanation: isTruncate
        ? "All 6 student rows are gone, while columns remain ready for future INSERTs. (In SQLite, DELETE FROM STUDENTS; clears all rows.)"
        : isDrop
          ? "Querying STUDENTS after DROP TABLE raises 'no such table: STUDENTS'."
          : "Inside the new database catalog, tables can now be created cleanly.",
      logicalStage: "RESULT",
      operation: isDrop || isTruncate ? "DELETE" : "CREATE_TABLE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "rejected"),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: emptyAfter,
      isFinal: true,
    },
  ];

  return {
    traceId: `ddl-${topicId}`,
    topicId,
    title: isDrop
      ? "DROP TABLE Removal"
      : isTruncate
        ? "TRUNCATE TABLE Fast Clear"
        : "CREATE DATABASE Namespace",
    sqlQuery: isDrop
      ? "DROP TABLE STUDENTS;"
      : isTruncate
        ? "-- Standard SQL: TRUNCATE TABLE STUDENTS;\n-- SQLite equivalent:\nDELETE FROM STUDENTS;"
        : "-- Standard SQL: CREATE DATABASE university_db;\n-- SQLite opens a database file directly.",
    operationType: isDrop || isTruncate ? "DELETE" : "CREATE_TABLE",
    logicalPipeline: ["SCHEMA", "RESULT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: emptyAfter,
  };
}

export function buildSubqueryTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const enrollments = getUniSnapshot("ENROLLMENTS");
  const avgMarks = 82.83;

  const isExistsMode =
    topicId === "ch-10-exists" ||
    topicId === "ch-10-not-exists" ||
    topicId === "ch-10-correlated";
  const isNegated = topicId === "ch-10-not-exists";

  const enrolledIds = new Set(enrollments.rows.map((r) => r[1]));
  const matchingStudents = isExistsMode
    ? students.rows.filter((s) =>
        isNegated ? !enrolledIds.has(s[0]) : enrolledIds.has(s[0]),
      )
    : students.rows.filter((s) => Number(s[4] ?? 0) > avgMarks);

  const outputTable: TableSnapshot = {
    id: "SUBQUERY_OUTPUT",
    name: "Outer Query Result",
    columns: ["student_id", "student_name", "marks"],
    rows: matchingStudents.map((s) => [s[0], s[1], s[4]]),
  };

  const rowStatuses: Record<number, "matched" | "rejected"> = {};
  students.rows.forEach((s, idx) => {
    const pass = isExistsMode
      ? isNegated
        ? !enrolledIds.has(s[0])
        : enrolledIds.has(s[0])
      : Number(s[4] ?? 0) > avgMarks;
    rowStatuses[idx] = pass ? "matched" : "rejected";
  });

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: isExistsMode
        ? "Scan Outer Table (STUDENTS) & Correlated ENROLLMENTS"
        : "Step 1: Evaluate Inner Subquery First",
      explanation: isExistsMode
        ? "For each outer student row, the subquery checks matching records inside ENROLLMENTS."
        : `SQL evaluates the inner query (SELECT AVG(marks) FROM STUDENTS) first, producing scalar threshold ${avgMarks}.`,
      logicalStage: "FROM",
      operation: "WHERE",
      inputTableIds: isExistsMode ? ["STUDENTS", "ENROLLMENTS"] : ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "evaluating"),
          highlightedColumns: ["student_id", "marks"],
        },
        ...(isExistsMode
          ? {
              ENROLLMENTS: {
                tableId: "ENROLLMENTS",
                rowStatuses: buildAllRowStatuses(enrollments.rows.length, "neutral"),
                highlightedColumns: ["student_id"],
              },
            }
          : {}),
      },
      evaluatedConditions: [
        {
          expression: isExistsMode
            ? "Inner Lookup: ENROLLMENTS.student_id = s.student_id"
            : "Inner Subquery: SELECT AVG(marks) FROM STUDENTS",
          rowLabel: "Inner Result",
          outcome: "APPLIED",
          detail: isExistsMode
            ? `Enrolled student IDs: ${Array.from(enrolledIds).join(", ")}`
            : `Computed scalar value: ${avgMarks}`,
        },
      ],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: "Filter Outer Rows Using Subquery Result",
      explanation:
        "Each candidate student row is tested against the inner subquery result—matching rows advance to projection while others are excluded.",
      logicalStage: "WHERE",
      operation: "WHERE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses,
          highlightedColumns: ["student_name", "marks"],
        },
      },
      evaluatedConditions: students.rows.map((s, idx) => ({
        expression: isExistsMode
          ? isNegated
            ? "NOT EXISTS (...)"
            : "EXISTS (...)"
          : `marks > ${avgMarks}`,
        rowLabel: String(s[1]),
        outcome: rowStatuses[idx] === "matched" ? "TRUE" : "FALSE",
        detail:
          rowStatuses[idx] === "matched"
            ? "Passed subquery condition"
            : "Failed subquery condition",
      })),
      outputTable,
      isFinal: true,
    },
  ];

  const sqlQuery = isExistsMode
    ? `SELECT s.student_id, s.student_name, s.marks\nFROM STUDENTS s\nWHERE ${isNegated ? "NOT " : ""}EXISTS (\n  SELECT 1 FROM ENROLLMENTS e\n  WHERE e.student_id = s.student_id\n);`
    : `SELECT student_id, student_name, marks\nFROM STUDENTS\nWHERE marks > (\n  SELECT AVG(marks) FROM STUDENTS\n);`;

  return {
    traceId: `subquery-${topicId}`,
    topicId,
    title: "Nested / Correlated Subquery Trace",
    sqlQuery,
    operationType: "WHERE",
    logicalPipeline: ["FROM", "WHERE"],
    initialTables: isExistsMode
      ? { STUDENTS: students, ENROLLMENTS: enrollments }
      : { STUDENTS: students },
    steps,
    finalResult: outputTable,
  };
}

export function buildConstraintTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const isDefault = topicId === "ch-11-default";

  const candidate: Array<string | number | null> = isDefault
    ? [107, "Kabir Rao", 1, 20, 84, "Mumbai"]
    : [107, "Invalid Entry", 99, 20, -5, "Delhi"];

  const afterTable: TableSnapshot = isDefault
    ? {
        ...students,
        id: "STUDENTS_AFTER",
        name: "STUDENTS (Constraint Satisfied)",
        rows: [...students.rows, candidate],
      }
    : students;

  const violationReason: Record<string, string> = {
    "ch-11-primary-key": "Duplicate Primary Key or NULL PK rejected",
    "ch-11-foreign-key": "department_id=99 does not exist in DEPARTMENTS",
    "ch-11-unique": "Duplicate UNIQUE value rejected",
    "ch-11-not-null": "NULL rejected in NOT NULL column",
    "ch-11-check": "marks=-5 fails CHECK (marks BETWEEN 0 AND 100)",
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Incoming INSERT Tested Against Schema Constraints",
      explanation: isDefault
        ? "When optional city is omitted during INSERT, the DEFAULT constraint supplies 'Mumbai' automatically."
        : `Before writing to disk, SQLite enforces table rules: ${violationReason[topicId] ?? "Constraint violation prevents invalid state."}`,
      logicalStage: "DML_TARGET",
      operation: "INSERT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: ["student_id", "department_id", "marks"],
        },
      },
      evaluatedConditions: [
        {
          expression: isDefault ? "DEFAULT 'Mumbai'" : "Constraint Gatekeeper",
          rowLabel: isDefault ? "student_id=107" : "Invalid Row",
          outcome: isDefault ? "TRUE" : "FALSE",
          detail: isDefault
            ? "Omitted city filled automatically with DEFAULT 'Mumbai'."
            : violationReason[topicId] ?? "Constraint rejected candidate row.",
        },
      ],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: isDefault
        ? "Row Inserted With Default Value"
        : "Transaction Integrity Preserved (Invalid Row Rejected)",
      explanation: isDefault
        ? "Valid row 107 enters STUDENTS with city='Mumbai' supplied automatically."
        : "The bad record is rolled back before changing any existing table rows, guaranteeing clean database state.",
      logicalStage: "RESULT",
      operation: "INSERT",
      inputTableIds: ["STUDENTS_AFTER"],
      overrideTables: { STUDENTS_AFTER: afterTable },
      tableHighlights: {
        STUDENTS_AFTER: {
          tableId: "STUDENTS_AFTER",
          rowStatuses: isDefault
            ? {
                ...buildAllRowStatuses(students.rows.length, "neutral"),
                [students.rows.length]: "inserted",
              }
            : buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: isDefault ? ["city"] : ["student_id", "marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: afterTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `constraint-${topicId}`,
    topicId,
    title: "Table Constraint Verification",
    sqlQuery: isDefault
      ? "INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks)\nVALUES (107, 'Kabir Rao', 1, 20, 84);\n-- city defaults to 'Mumbai'"
      : "INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)\nVALUES (107, 'Invalid Entry', 99, 20, -5, 'Delhi');",
    operationType: "INSERT",
    logicalPipeline: ["DML_TARGET", "RESULT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: afterTable,
  };
}

export function buildSetOperationTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const setA: TableSnapshot = {
    id: "SET_A_HIGH_MARKS",
    name: "Query A: Marks >= 85",
    columns: ["student_id", "student_name"],
    rows: [
      [101, "Aarav Nair"],
      [102, "Maya Lin"],
      [104, "Elena Cruz"],
    ],
  };
  const setB: TableSnapshot = {
    id: "SET_B_BENGALURU",
    name: "Query B: City = 'Bengaluru'",
    columns: ["student_id", "student_name"],
    rows: [
      [101, "Aarav Nair"],
      [105, "Kabir Mehta"],
    ],
  };

  let opName = "UNION";
  let resultRows: Array<Array<string | number | null>> = [
    [101, "Aarav Nair"],
    [102, "Maya Lin"],
    [104, "Elena Cruz"],
    [105, "Kabir Mehta"],
  ];

  if (topicId === "ch-12-union-all") {
    opName = "UNION ALL";
    resultRows = [
      [101, "Aarav Nair"],
      [102, "Maya Lin"],
      [104, "Elena Cruz"],
      [101, "Aarav Nair"],
      [105, "Kabir Mehta"],
    ];
  } else if (topicId === "ch-12-intersect") {
    opName = "INTERSECT";
    resultRows = [[101, "Aarav Nair"]];
  } else if (topicId === "ch-12-except") {
    opName = "EXCEPT";
    resultRows = [
      [102, "Maya Lin"],
      [104, "Elena Cruz"],
    ];
  }

  const finalTable: TableSnapshot = {
    id: "SET_RESULT",
    name: `Combined Result (${opName})`,
    columns: ["student_id", "student_name"],
    rows: resultRows,
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Evaluate Query A & Query B Independently",
      explanation:
        "Both SELECT queries produce compatible columns (student_id, student_name). Notice Aarav Nair (101) appears in both sets.",
      logicalStage: "FROM",
      operation: "SELECT",
      inputTableIds: ["SET_A_HIGH_MARKS", "SET_B_BENGALURU"],
      tableHighlights: {
        SET_A_HIGH_MARKS: {
          tableId: "SET_A_HIGH_MARKS",
          rowStatuses: { 0: "evaluating", 1: "neutral", 2: "neutral" },
          highlightedColumns: ["student_id", "student_name"],
        },
        SET_B_BENGALURU: {
          tableId: "SET_B_BENGALURU",
          rowStatuses: { 0: "evaluating", 1: "neutral" },
          highlightedColumns: ["student_id", "student_name"],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: `Apply ${opName} Set Matching`,
      explanation:
        opName === "UNION"
          ? "UNION merges Query A and Query B and removes duplicate row (101, Aarav Nair)."
          : opName === "UNION ALL"
            ? "UNION ALL concatenates both results fast without deduplicating overlapping rows."
            : opName === "INTERSECT"
              ? "INTERSECT keeps only rows present in BOTH Query A and Query B (101, Aarav Nair)."
              : "EXCEPT keeps rows from Query A that do NOT appear in Query B (102, 104).",
      logicalStage: "RESULT",
      operation: "DISTINCT",
      inputTableIds: ["SET_A_HIGH_MARKS", "SET_B_BENGALURU"],
      tableHighlights: {
        SET_A_HIGH_MARKS: {
          tableId: "SET_A_HIGH_MARKS",
          rowStatuses:
            opName === "INTERSECT"
              ? { 0: "matched", 1: "rejected", 2: "rejected" }
              : opName === "EXCEPT"
                ? { 0: "rejected", 1: "matched", 2: "matched" }
                : { 0: "matched", 1: "matched", 2: "matched" },
          highlightedColumns: ["student_name"],
        },
        SET_B_BENGALURU: {
          tableId: "SET_B_BENGALURU",
          rowStatuses:
            opName === "EXCEPT"
              ? { 0: "rejected", 1: "rejected" }
              : opName === "INTERSECT"
                ? { 0: "matched", 1: "rejected" }
                : opName === "UNION"
                  ? { 0: "rejected", 1: "matched" }
                  : { 0: "matched", 1: "matched" },
          highlightedColumns: ["student_name"],
        },
      },
      evaluatedConditions: [],
      outputTable: finalTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `set-${topicId}`,
    topicId,
    title: `${opName} Set Operation`,
    sqlQuery: `SELECT student_id, student_name FROM STUDENTS WHERE marks >= 85\n${opName}\nSELECT student_id, student_name FROM STUDENTS WHERE city = 'Bengaluru';`,
    operationType: "DISTINCT",
    logicalPipeline: ["FROM", "RESULT"],
    initialTables: {
      SET_A_HIGH_MARKS: setA,
      SET_B_BENGALURU: setB,
    },
    steps,
    finalResult: finalTable,
  };
}

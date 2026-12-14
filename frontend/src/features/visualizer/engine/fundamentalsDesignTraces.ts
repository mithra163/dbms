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

export function buildFundamentalsOrDesignTrace(
  topicId: string,
  _params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const departments = getUniSnapshot("DEPARTMENTS");
  const enrollments = getUniSnapshot("ENROLLMENTS");

  // Chapter 1: Primary Keys, Foreign Keys, Relationships, RDBMS Fundamentals
  if (
    topicId === "ch-01-foreign-keys" ||
    topicId === "ch-01-relationships" ||
    topicId === "ch-01-rdbms" ||
    topicId === "ch-15-er-diagrams" ||
    topicId === "ch-15-relationships"
  ) {
    const connections = students.rows.slice(0, 6).map((sRow) => {
      const deptId = sRow[2];
      const matchedDept = departments.rows.find((d) => d[0] === deptId);
      return {
        leftLabel: `${sRow[1]} (dept_id=${deptId})`,
        rightLabel: matchedDept
          ? `${matchedDept[1]} (id=${matchedDept[0]})`
          : null,
        status: "matched" as const,
        detail: `Foreign Key STUDENTS.department_id=${deptId} references DEPARTMENTS.department_id`,
      };
    });

    const combinedOutput: TableSnapshot = {
      id: "LINKED_RELATIONAL_VIEW",
      name: "Connected Entities (RDBMS Relationship)",
      columns: ["student_id", "student_name", "department_id", "department_name"],
      rows: students.rows.map((s) => {
        const d = departments.rows.find((dep) => dep[0] === s[2]);
        return [s[0], s[1], s[2], d ? d[1] : null];
      }),
    };

    const steps: ExecutionStep[] = [
      {
        stepIndex: 0,
        title: "Two Independent Entities (STUDENTS & DEPARTMENTS)",
        explanation:
          "Relational databases avoid repeating full department names inside every student row by storing DEPARTMENTS once and referencing it via department_id.",
        logicalStage: "FROM",
        operation: "INNER_JOIN",
        inputTableIds: ["STUDENTS", "DEPARTMENTS"],
        tableHighlights: {
          STUDENTS: {
            tableId: "STUDENTS",
            rowStatuses: buildAllRowStatuses(students.rows.length, "neutral"),
            highlightedColumns: ["student_id", "department_id"],
          },
          DEPARTMENTS: {
            tableId: "DEPARTMENTS",
            rowStatuses: buildAllRowStatuses(departments.rows.length, "neutral"),
            highlightedColumns: ["department_id", "department_name"],
          },
        },
        evaluatedConditions: [],
        outputTable: null,
        isFinal: false,
      },
      {
        stepIndex: 1,
        title: "Link Foreign Key to Primary Key (1:N Relationship)",
        explanation:
          "Each student's Foreign Key (department_id) matches exactly one Primary Key in DEPARTMENTS—modeling a One-to-Many (1:N) relationship.",
        logicalStage: "ON",
        operation: "INNER_JOIN",
        inputTableIds: ["STUDENTS", "DEPARTMENTS"],
        tableHighlights: {
          STUDENTS: {
            tableId: "STUDENTS",
            rowStatuses: buildAllRowStatuses(students.rows.length, "matched"),
            highlightedColumns: ["department_id"],
          },
          DEPARTMENTS: {
            tableId: "DEPARTMENTS",
            rowStatuses: buildAllRowStatuses(departments.rows.length, "matched"),
            highlightedColumns: ["department_id"],
          },
        },
        evaluatedConditions: [],
        joinConnections: connections,
        outputTable: null,
        isFinal: false,
      },
      {
        stepIndex: 2,
        title: "Resolved Relational Output",
        explanation:
          "Because keys link tables cleanly, updating a department name in DEPARTMENTS immediately stays consistent across all linked students.",
        logicalStage: "RESULT",
        operation: "INNER_JOIN",
        inputTableIds: ["STUDENTS", "DEPARTMENTS"],
        tableHighlights: {
          STUDENTS: {
            tableId: "STUDENTS",
            rowStatuses: buildAllRowStatuses(students.rows.length, "matched"),
            highlightedColumns: ["student_name", "department_id"],
          },
          DEPARTMENTS: {
            tableId: "DEPARTMENTS",
            rowStatuses: buildAllRowStatuses(departments.rows.length, "matched"),
            highlightedColumns: ["department_name"],
          },
        },
        evaluatedConditions: [],
        joinConnections: connections,
        outputTable: combinedOutput,
        isFinal: true,
      },
    ];

    return {
      traceId: `concept-${topicId}`,
      topicId,
      title: "Relational Keys & Entity Links",
      sqlQuery:
        "SELECT s.student_id, s.student_name, d.department_id, d.department_name\nFROM STUDENTS s\nJOIN DEPARTMENTS d ON s.department_id = d.department_id;",
      operationType: "INNER_JOIN",
      logicalPipeline: ["FROM", "ON", "RESULT"],
      initialTables: { STUDENTS: students, DEPARTMENTS: departments },
      steps,
      finalResult: combinedOutput,
    };
  }

  // Chapter 15: Normalization (1NF, 2NF, 3NF, BCNF, Functional Dependencies)
  if (
    topicId.startsWith("ch-15-") &&
    topicId !== "ch-15-er-diagrams" &&
    topicId !== "ch-15-relationships"
  ) {
    const unnormalized: TableSnapshot = {
      id: "RAW_ENROLLMENT_SHEET",
      name: "Unnormalized Sheet (Multi-value & Redundant)",
      columns: ["student_id", "student_name", "dept_name", "courses_list"],
      rows: [
        [101, "Aarav Nair", "Computer Science", "DBMS, OS"],
        [102, "Maya Lin", "Computer Science", "DBMS"],
        [103, "Rohan Verma", "Data Science", "ML, DBMS"],
      ],
    };

    const firstNf: TableSnapshot = {
      id: "FIRST_NF_TABLE",
      name: "1NF: Atomic Rows (One Course Per Row)",
      columns: ["student_id", "student_name", "dept_name", "course_name"],
      primaryKey: "student_id",
      rows: [
        [101, "Aarav Nair", "Computer Science", "DBMS"],
        [101, "Aarav Nair", "Computer Science", "OS"],
        [102, "Maya Lin", "Computer Science", "DBMS"],
        [103, "Rohan Verma", "Data Science", "ML"],
        [103, "Rohan Verma", "Data Science", "DBMS"],
      ],
    };

    const normalizedFinal: TableSnapshot = {
      id: "NORMALIZED_FINAL",
      name:
        topicId === "ch-15-1nf"
          ? "1NF Output (Atomic Columns)"
          : "Normalized Relations (STUDENTS + ENROLLMENTS)",
      columns:
        topicId === "ch-15-1nf"
          ? firstNf.columns
          : ["student_id", "course_id", "grade"],
      rows:
        topicId === "ch-15-1nf"
          ? firstNf.rows
          : enrollments.rows.map((r) => [r[1], r[2], r[3]]),
    };

    const steps: ExecutionStep[] = [
      {
        stepIndex: 0,
        title: "Identify Anomalies & Redundancy in Raw Table",
        explanation:
          "Before normalization, repeating groups like 'DBMS, OS' and duplicated department names create insert, update, and delete anomalies.",
        logicalStage: "SCHEMA",
        operation: "CREATE_TABLE",
        inputTableIds: ["RAW_ENROLLMENT_SHEET"],
        tableHighlights: {
          RAW_ENROLLMENT_SHEET: {
            tableId: "RAW_ENROLLMENT_SHEET",
            rowStatuses: { 0: "evaluating", 1: "neutral", 2: "evaluating" },
            highlightedColumns: ["courses_list", "dept_name"],
          },
        },
        evaluatedConditions: [
          {
            expression: "Atomic Cell Rule (1NF)",
            rowLabel: "Row 101",
            outcome: "FALSE",
            detail: "'DBMS, OS' packs multiple values into one column cell.",
          },
        ],
        outputTable: null,
        isFinal: false,
      },
      {
        stepIndex: 1,
        title: "Decompose Into Atomic 1NF Tuples",
        explanation:
          "Splitting multi-valued attributes creates atomic cells—every intersection of row and column holds a single indivisible value.",
        logicalStage: "SCHEMA",
        operation: "SELECT",
        inputTableIds: ["FIRST_NF_TABLE"],
        overrideTables: { FIRST_NF_TABLE: firstNf },
        tableHighlights: {
          FIRST_NF_TABLE: {
            tableId: "FIRST_NF_TABLE",
            rowStatuses: { 0: "inserted", 1: "inserted", 2: "matched", 3: "inserted", 4: "inserted" },
            highlightedColumns: ["course_name"],
          },
        },
        evaluatedConditions: [
          {
            expression: "Functional Dependency Check",
            rowLabel: "student_id -> student_name, dept_name",
            outcome: "APPLIED",
            detail: "Non-key attributes depend strictly on candidate key determinants.",
          },
        ],
        outputTable: firstNf,
        isFinal: false,
      },
      {
        stepIndex: 2,
        title:
          topicId === "ch-15-1nf"
            ? "Verified First Normal Form (1NF)"
            : "Decompose Partial & Transitive Dependencies (2NF/3NF/BCNF)",
        explanation:
          "Separating course enrollments from student/department facts removes duplicate metadata so every non-key attribute depends on 'the key, the whole key, and nothing but the key'.",
        logicalStage: "RESULT",
        operation: "CREATE_TABLE",
        inputTableIds: ["FIRST_NF_TABLE"],
        overrideTables: { FIRST_NF_TABLE: firstNf },
        tableHighlights: {
          FIRST_NF_TABLE: {
            tableId: "FIRST_NF_TABLE",
            rowStatuses: buildAllRowStatuses(firstNf.rows.length, "matched"),
            highlightedColumns: ["student_id", "course_name"],
          },
        },
        evaluatedConditions: [],
        outputTable: normalizedFinal,
        isFinal: true,
      },
    ];

    return {
      traceId: `norm-${topicId}`,
      topicId,
      title: "Schema Normalization Walkthrough",
      sqlQuery:
        "-- Split unnormalized repeating rows into normalized 3NF tables:\n-- STUDENTS(student_id PK, student_name, department_id FK)\n-- DEPARTMENTS(department_id PK, department_name)\n-- ENROLLMENTS(enrollment_id PK, student_id FK, course_id FK, grade)",
      operationType: "CREATE_TABLE",
      logicalPipeline: ["SCHEMA", "RESULT"],
      initialTables: { RAW_ENROLLMENT_SHEET: unnormalized },
      steps,
      finalResult: normalizedFinal,
    };
  }

  // Remaining Chapter 1 topics (Data vs Information, Database, DBMS, Tables/Rows/Cols, Data Types, Primary Keys)
  const rawLogs: TableSnapshot = {
    id: "RAW_RECORDS",
    name: "STUDENTS (Structured Relation)",
    columns: students.columns,
    primaryKey: "student_id",
    rows: students.rows,
  };

  const pkProjection: TableSnapshot = {
    id: "STRUCTURED_RESULT",
    name:
      topicId === "ch-01-primary-keys"
        ? "Unique Primary Key Index"
        : "Structured Relational Output",
    columns: ["student_id", "student_name", "marks"],
    rows: students.rows.map((r) => [r[0], r[1], r[4]]),
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Organize Data Into Rows & Typed Columns",
      explanation:
        "A DBMS enforces structure: each column stores a single data type (INTEGER, TEXT) and each row represents one complete student entity.",
      logicalStage: "SCHEMA",
      operation: "SELECT",
      inputTableIds: ["RAW_RECORDS"],
      tableHighlights: {
        RAW_RECORDS: {
          tableId: "RAW_RECORDS",
          rowStatuses: buildAllRowStatuses(rawLogs.rows.length, "neutral"),
          highlightedColumns: ["student_id", "student_name", "marks"],
        },
      },
      evaluatedConditions: [
        {
          expression: "Schema Typing",
          rowLabel: "Columns",
          outcome: "APPLIED",
          detail: "student_id=INTEGER, student_name=TEXT, marks=INTEGER",
        },
      ],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title:
        topicId === "ch-01-primary-keys"
          ? "Verify Primary Key Uniqueness (No NULL / No Duplicates)"
          : "Query Structured Information From the DBMS",
      explanation:
        "Every student row holds a distinct non-null Primary Key (101–106), letting queries retrieve exact tuples deterministically.",
      logicalStage: "SELECT",
      operation: "SELECT",
      inputTableIds: ["RAW_RECORDS"],
      tableHighlights: {
        RAW_RECORDS: {
          tableId: "RAW_RECORDS",
          rowStatuses: buildAllRowStatuses(rawLogs.rows.length, "matched"),
          highlightedColumns: ["student_id"],
        },
      },
      evaluatedConditions: rawLogs.rows.slice(0, 4).map((r) => ({
        expression: "PK Check (UNIQUE & NOT NULL)",
        rowLabel: `student_id=${r[0]}`,
        outcome: "TRUE",
        detail: `${r[1]} uniquely identified`,
      })),
      outputTable: pkProjection,
      isFinal: true,
    },
  ];

  return {
    traceId: `fund-${topicId}`,
    topicId,
    title: "DBMS Structure & Key Fundamentals",
    sqlQuery:
      "SELECT student_id, student_name, marks\nFROM STUDENTS\nORDER BY student_id;",
    operationType: "SELECT",
    logicalPipeline: ["SCHEMA", "SELECT"],
    initialTables: { RAW_RECORDS: rawLogs },
    steps,
    finalResult: pkProjection,
  };
}

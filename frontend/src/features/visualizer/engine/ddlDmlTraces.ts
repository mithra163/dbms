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

export function buildCreateTableTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const withConstraints = params.includeConstraints;
  const sqlQuery = withConstraints
    ? `CREATE TABLE STUDENTS (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL,
  department_id INT NOT NULL REFERENCES DEPARTMENTS(department_id),
  marks INT CHECK (marks BETWEEN 0 AND 100)
);`
    : `CREATE TABLE STUDENTS (
  student_id INT,
  student_name VARCHAR(60),
  department_id INT,
  marks INT
);`;

  const emptyDb: TableSnapshot = {
    id: "SCHEMA_CATALOG",
    name: "university_db Catalog",
    columns: ["table_name", "columns_defined", "constraints"],
    rows: [],
  };

  const skeletonTable: TableSnapshot = {
    id: "STUDENTS_SCHEMA",
    name: "STUDENTS (Schema Blueprint)",
    columns: ["student_id", "student_name", "department_id", "marks"],
    rows: [],
    schemaColumns: [
      { name: "student_id", dataType: "PENDING", constraints: [] },
      { name: "student_name", dataType: "PENDING", constraints: [] },
      { name: "department_id", dataType: "PENDING", constraints: [] },
      { name: "marks", dataType: "PENDING", constraints: [] },
    ],
  };

  const typedTable: TableSnapshot = {
    ...skeletonTable,
    schemaColumns: [
      { name: "student_id", dataType: "INT", constraints: [] },
      { name: "student_name", dataType: "VARCHAR(60)", constraints: [] },
      { name: "department_id", dataType: "INT", constraints: [] },
      { name: "marks", dataType: "INT", constraints: [] },
    ],
  };

  const constrainedTable: TableSnapshot = {
    ...typedTable,
    primaryKey: withConstraints ? "student_id" : undefined,
    schemaColumns: [
      {
        name: "student_id",
        dataType: "INT",
        constraints: withConstraints ? ["PRIMARY KEY"] : [],
      },
      {
        name: "student_name",
        dataType: "VARCHAR(60)",
        constraints: withConstraints ? ["NOT NULL"] : [],
      },
      {
        name: "department_id",
        dataType: "INT",
        constraints: withConstraints
          ? ["NOT NULL", "FOREIGN KEY -> DEPARTMENTS(department_id)"]
          : [],
      },
      {
        name: "marks",
        dataType: "INT",
        constraints: withConstraints ? ["CHECK (0..100)"] : [],
      },
    ],
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Empty Database Namespace",
      explanation:
        "Before CREATE TABLE runs, the STUDENTS table does not exist in the university_db schema catalog.",
      logicalStage: "SCHEMA",
      operation: "CREATE_TABLE",
      inputTableIds: ["SCHEMA_CATALOG"],
      tableHighlights: {
        SCHEMA_CATALOG: { tableId: "SCHEMA_CATALOG", rowStatuses: {}, highlightedColumns: [] },
      },
      evaluatedConditions: [
        {
          expression: "Catalog Check",
          rowLabel: "STUDENTS",
          outcome: "APPLIED",
          detail: "Verified table name 'STUDENTS' is unused.",
        },
      ],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: "Register Table & Columns",
      explanation:
        "The DBMS allocates a new table entry and defines the 4 column slots: student_id, student_name, department_id, and marks.",
      logicalStage: "SCHEMA",
      operation: "CREATE_TABLE",
      inputTableIds: ["STUDENTS_SCHEMA"],
      overrideTables: { STUDENTS_SCHEMA: skeletonTable },
      tableHighlights: {
        STUDENTS_SCHEMA: {
          tableId: "STUDENTS_SCHEMA",
          rowStatuses: {},
          highlightedColumns: ["student_id", "student_name", "department_id", "marks"],
        },
      },
      evaluatedConditions: [
        {
          expression: "Column Slots",
          rowLabel: "4 columns",
          outcome: "APPLIED",
          detail: "Declared student_id, student_name, department_id, marks.",
        },
      ],
      outputTable: skeletonTable,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: "Assign Column Data Types",
      explanation:
        "Each column receives its storage and validation type: INT for whole numbers and VARCHAR(60) for student names.",
      logicalStage: "SCHEMA",
      operation: "CREATE_TABLE",
      inputTableIds: ["STUDENTS_SCHEMA"],
      overrideTables: { STUDENTS_SCHEMA: typedTable },
      tableHighlights: {
        STUDENTS_SCHEMA: {
          tableId: "STUDENTS_SCHEMA",
          rowStatuses: {},
          highlightedColumns: ["student_id", "student_name", "department_id", "marks"],
        },
      },
      evaluatedConditions: [
        {
          expression: "Type Binding",
          rowLabel: "INT / VARCHAR(60)",
          outcome: "APPLIED",
          detail: "Prevents non-numeric text inside student_id, department_id, and marks.",
        },
      ],
      outputTable: typedTable,
      isFinal: false,
    },
    {
      stepIndex: 3,
      title: withConstraints ? "Apply Integrity Constraints" : "Skip Optional Constraints",
      explanation: withConstraints
        ? "Attaches PRIMARY KEY, NOT NULL, FOREIGN KEY, and CHECK (marks BETWEEN 0 AND 100) rules directly to the table definition."
        : "No constraints were enabled—duplicate IDs, NULL names, and negative marks would be permitted! Toggle constraints on to see full protection.",
      logicalStage: "SCHEMA",
      operation: "CREATE_TABLE",
      inputTableIds: ["STUDENTS_SCHEMA"],
      overrideTables: { STUDENTS_SCHEMA: constrainedTable },
      tableHighlights: {
        STUDENTS_SCHEMA: {
          tableId: "STUDENTS_SCHEMA",
          rowStatuses: {},
          highlightedColumns: withConstraints
            ? ["student_id", "student_name", "department_id", "marks"]
            : [],
        },
      },
      evaluatedConditions: [
        {
          expression: "Constraint Rules",
          rowLabel: withConstraints ? "PK + FK + NOT NULL + CHECK" : "None",
          outcome: withConstraints ? "TRUE" : "FALSE",
          detail: withConstraints
            ? "Referential and domain integrity active."
            : "Table lacks key and domain protection.",
        },
      ],
      outputTable: constrainedTable,
      isFinal: false,
    },
    {
      stepIndex: 4,
      title: "Final Empty Table Ready for INSERT",
      explanation:
        "STUDENTS is registered in the catalog with 0 rows and ready to validate incoming INSERT statements.",
      logicalStage: "RESULT",
      operation: "CREATE_TABLE",
      inputTableIds: ["STUDENTS_SCHEMA"],
      overrideTables: { STUDENTS_SCHEMA: constrainedTable },
      tableHighlights: {
        STUDENTS_SCHEMA: {
          tableId: "STUDENTS_SCHEMA",
          rowStatuses: {},
          highlightedColumns: ["student_id", "student_name", "department_id", "marks"],
        },
      },
      evaluatedConditions: [],
      outputTable: constrainedTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `create-table-${withConstraints ? "strict" : "loose"}`,
    topicId,
    title: "CREATE TABLE Schema Construction",
    sqlQuery,
    operationType: "CREATE_TABLE",
    logicalPipeline: ["SCHEMA", "RESULT"],
    initialTables: { SCHEMA_CATALOG: emptyDb },
    steps,
    finalResult: constrainedTable,
  };
}

export function buildInsertTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const isDuplicate = params.insertPreset === "duplicate_pk";
  const safeName = (params.customInsertName ?? "Zoya Khan").trim() || "Zoya Khan";
  const safeMarks = params.customInsertMarks ?? 89;

  const candidateRow: Array<string | number | null> = isDuplicate
    ? [101, safeName, 2, 19, safeMarks, "Jaipur"]
    : [107, safeName, 2, 19, safeMarks, "Jaipur"];

  const sqlQuery = `INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)
VALUES (${candidateRow[0]}, '${safeName.replace(/'/g, "''")}', 2, 19, ${safeMarks}, 'Jaipur');`;

  const afterTable: TableSnapshot = isDuplicate
    ? students
    : {
        ...students,
        id: "STUDENTS_AFTER",
        name: "STUDENTS (Updated)",
        rows: [...students.rows, candidateRow],
      };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Inspect Initial STUDENTS Table",
      explanation:
        "STUDENTS currently contains 6 rows with primary keys 101 through 106.",
      logicalStage: "DML_TARGET",
      operation: "INSERT",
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
      title: "Map VALUES to Target Columns",
      explanation:
        "Each literal in VALUES (...) aligns positionally with (student_id, student_name, department_id, age, marks, city).",
      logicalStage: "DML_TARGET",
      operation: "INSERT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: students.columns,
        },
      },
      evaluatedConditions: [
        {
          expression: "Column Mapping",
          rowLabel: `student_id=${candidateRow[0]}`,
          outcome: "APPLIED",
          detail: "6 values mapped cleanly to 6 table columns.",
        },
      ],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: "Validate Primary Key & Foreign Key Constraints",
      explanation: isDuplicate
        ? "Constraint Check FAILS: student_id 101 already belongs to Aarav Nair! PRIMARY KEY blocks the duplicate insert."
        : "Constraint Check PASSES: student_id 107 is unique, department_id 2 exists in DEPARTMENTS, and NOT NULL rules hold.",
      logicalStage: "DML_TARGET",
      operation: "INSERT",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: isDuplicate
            ? { ...buildAllRowStatuses(students.rows.length, "neutral"), 0: "rejected" }
            : buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: ["student_id", "department_id"],
        },
      },
      evaluatedConditions: [
        {
          expression: `PRIMARY KEY (student_id = ${candidateRow[0]})`,
          rowLabel: `Row ${candidateRow[0]}`,
          outcome: isDuplicate ? "FALSE" : "TRUE",
          detail: isDuplicate
            ? "Duplicate key 101 found at Aarav Nair (row 0) -> UNIQUE constraint failed."
            : "Key 107 is unique in STUDENTS.",
        },
        {
          expression: "FOREIGN KEY (department_id = 2)",
          rowLabel: "DEPARTMENTS",
          outcome: "TRUE",
          detail: "Department 2 (Data Science) exists.",
        },
      ],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 3,
      title: isDuplicate ? "Insert Rejected — Table Unchanged" : "Append New Row & Finalize Table",
      explanation: isDuplicate
        ? "Because the PRIMARY KEY check failed, the DBMS aborts the INSERT cleanly and STUDENTS stays at 6 rows."
        : "Zoya Khan (107) is appended as row 7 and STUDENTS now stores 7 valid rows.",
      logicalStage: "RESULT",
      operation: "INSERT",
      inputTableIds: ["STUDENTS"],
      overrideTables: isDuplicate ? undefined : { STUDENTS_AFTER: afterTable },
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: buildAllRowStatuses(students.rows.length, "neutral"),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: afterTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `insert-${params.insertPreset}`,
    topicId,
    title: "INSERT Row Mapping & Validation",
    sqlQuery,
    operationType: "INSERT",
    logicalPipeline: ["DML_TARGET", "RESULT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: afterTable,
  };
}

export function buildUpdateTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const students = getUniSnapshot("STUDENTS");
  const bonus = params.updateBonus;
  const useWhere = params.includeWhereInDml;

  const sqlQuery = useWhere
    ? `UPDATE STUDENTS
SET marks = marks + ${bonus}
WHERE department_id = 1 AND marks IS NOT NULL;`
    : `UPDATE STUDENTS
SET marks = marks + ${bonus}; -- WARNING: WHERE omitted!`;

  const rowStatusesMatch: Record<number, "matched" | "rejected"> = {};
  const rowStatusesUpdated: Record<number, "updated" | "neutral"> = {};
  const conditions: ExecutionStep["evaluatedConditions"] = [];
  const updatedRows = students.rows.map((row, idx) => {
    const dept = row[2];
    const marks = row[4];
    const matches = useWhere ? dept === 1 && marks !== null : true;
    rowStatusesMatch[idx] = matches ? "matched" : "rejected";
    rowStatusesUpdated[idx] = matches ? "updated" : "neutral";
    conditions.push({
      expression: useWhere ? "department_id = 1 AND marks IS NOT NULL" : "No WHERE (All Rows)",
      rowLabel: `${row[1]} (${row[0]})`,
      outcome: matches ? "TRUE" : dept === 1 && marks === null ? "UNKNOWN" : "FALSE",
      detail: matches
        ? marks === null
          ? "NULL + bonus remains NULL"
          : `${marks} -> ${(marks as number) + bonus}`
        : "Skipped by WHERE",
    });

    if (!matches || marks === null) {
      return [...row];
    }
    const nextRow = [...row];
    nextRow[4] = (marks as number) + bonus;
    return nextRow;
  });

  const updatedTable: TableSnapshot = {
    ...students,
    id: "STUDENTS_UPDATED",
    name: "STUDENTS (After UPDATE)",
    rows: updatedRows,
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Initial STUDENTS Table",
      explanation: "Inspect all 6 student records prior to running UPDATE.",
      logicalStage: "DML_TARGET",
      operation: "UPDATE",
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
      title: useWhere ? "Evaluate WHERE Condition" : "No WHERE Clause — Every Row Selected!",
      explanation: useWhere
        ? "Tests department_id = 1 AND marks IS NOT NULL. Only Aarav (101) and Rohan (103) qualify; Nora (NULL) and other departments are untouched."
        : "Because WHERE was omitted, SQL selects ALL 6 rows in STUDENTS for modification—a classic mass-update mistake!",
      logicalStage: "WHERE",
      operation: "UPDATE",
      inputTableIds: ["STUDENTS"],
      tableHighlights: {
        STUDENTS: {
          tableId: "STUDENTS",
          rowStatuses: rowStatusesMatch,
          highlightedColumns: useWhere ? ["department_id", "marks"] : ["marks"],
        },
      },
      evaluatedConditions: conditions,
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: `Apply SET marks = marks + ${bonus}`,
      explanation: useWhere
        ? `Aarav's marks update from 92 to ${92 + bonus} and Rohan's from 76 to ${76 + bonus}.`
        : `Every non-null student mark increases by +${bonus} across the entire table.`,
      logicalStage: "RESULT",
      operation: "UPDATE",
      inputTableIds: ["STUDENTS_UPDATED"],
      overrideTables: { STUDENTS_UPDATED: updatedTable },
      tableHighlights: {
        STUDENTS_UPDATED: {
          tableId: "STUDENTS_UPDATED",
          rowStatuses: rowStatusesUpdated,
          highlightedColumns: ["marks"],
        },
      },
      evaluatedConditions: conditions.filter((c) => c.outcome === "TRUE"),
      outputTable: updatedTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `update-${useWhere ? "filtered" : "all"}-${bonus}`,
    topicId,
    title: useWhere ? "Targeted UPDATE with WHERE" : "Mass UPDATE (WHERE Omitted)",
    sqlQuery,
    operationType: "UPDATE",
    logicalPipeline: useWhere ? ["DML_TARGET", "WHERE", "RESULT"] : ["DML_TARGET", "RESULT"],
    initialTables: { STUDENTS: students },
    steps,
    finalResult: updatedTable,
  };
}

export function buildDeleteTrace(
  topicId: string,
  params: VisualizerParameters,
): ExecutionTrace {
  const enrollments = getUniSnapshot("ENROLLMENTS");
  const useWhere = params.includeWhereInDml;
  const targetGrade = params.deleteGrade;

  const sqlQuery = useWhere
    ? `DELETE FROM ENROLLMENTS
WHERE grade = '${targetGrade}';`
    : `DELETE FROM ENROLLMENTS; -- WARNING: WHERE omitted!`;

  const matchStatuses: Record<number, "deleted" | "neutral"> = {};
  const conditions: ExecutionStep["evaluatedConditions"] = [];
  const survivingRows: Array<Array<string | number | null>> = [];

  enrollments.rows.forEach((row, idx) => {
    const matches = useWhere ? row[3] === targetGrade : true;
    matchStatuses[idx] = matches ? "deleted" : "neutral";
    if (!matches) {
      survivingRows.push([...row]);
    }
    conditions.push({
      expression: useWhere ? `grade = '${targetGrade}'` : "No WHERE (All Rows)",
      rowLabel: `Enrollment #${row[0]} (stu ${row[1]}, ${row[2]})`,
      outcome: matches ? "TRUE" : "FALSE",
      detail: matches ? "Marked for deletion" : "Preserved",
    });
  });

  const afterTable: TableSnapshot = {
    ...enrollments,
    id: "ENROLLMENTS_AFTER",
    name: "ENROLLMENTS (After DELETE)",
    rows: survivingRows,
  };

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: "Initial ENROLLMENTS Table",
      explanation: "ENROLLMENTS currently stores 6 student course registration rows.",
      logicalStage: "DML_TARGET",
      operation: "DELETE",
      inputTableIds: ["ENROLLMENTS"],
      tableHighlights: {
        ENROLLMENTS: {
          tableId: "ENROLLMENTS",
          rowStatuses: buildAllRowStatuses(enrollments.rows.length, "neutral"),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: useWhere
        ? `Identify Rows Matching grade = '${targetGrade}'`
        : "No WHERE Clause — All 6 Rows Targeted!",
      explanation: useWhere
        ? `Rows where grade = '${targetGrade}' are flagged for deletion while non-matching rows remain safe.`
        : "Without WHERE, DELETE flags EVERY row in ENROLLMENTS for removal while keeping the empty table schema.",
      logicalStage: "WHERE",
      operation: "DELETE",
      inputTableIds: ["ENROLLMENTS"],
      tableHighlights: {
        ENROLLMENTS: {
          tableId: "ENROLLMENTS",
          rowStatuses: matchStatuses,
          highlightedColumns: useWhere ? ["grade"] : [],
        },
      },
      evaluatedConditions: conditions,
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: `Remove Matched Rows (${enrollments.rows.length - survivingRows.length} Deleted)`,
      explanation: `Removed ${enrollments.rows.length - survivingRows.length} row(s); ${survivingRows.length} row(s) remain in ENROLLMENTS.`,
      logicalStage: "RESULT",
      operation: "DELETE",
      inputTableIds: ["ENROLLMENTS_AFTER"],
      overrideTables: { ENROLLMENTS_AFTER: afterTable },
      tableHighlights: {
        ENROLLMENTS_AFTER: {
          tableId: "ENROLLMENTS_AFTER",
          rowStatuses: buildAllRowStatuses(afterTable.rows.length, "matched"),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: afterTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `delete-${useWhere ? targetGrade : "all"}`,
    topicId,
    title: useWhere ? "Targeted DELETE with WHERE" : "Mass DELETE (WHERE Omitted)",
    sqlQuery,
    operationType: "DELETE",
    logicalPipeline: useWhere ? ["DML_TARGET", "WHERE", "RESULT"] : ["DML_TARGET", "RESULT"],
    initialTables: { ENROLLMENTS: enrollments },
    steps,
    finalResult: afterTable,
  };
}

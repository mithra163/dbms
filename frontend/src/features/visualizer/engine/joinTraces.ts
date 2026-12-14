import {
  buildAllRowStatuses,
  getUniSnapshot,
} from "@/features/visualizer/engine/sqlOperations";
import type {
  ExecutionStep,
  ExecutionTrace,
  JoinConnectionVisual,
  JoinKind,
  RowEvaluationStatus,
  TableSnapshot,
  VisualizerParameters,
} from "@/types/visualizer";

export function buildJoinTrace(
  topicId: string,
  params: VisualizerParameters,
  forcedKind?: JoinKind | "CROSS" | "SELF",
): ExecutionTrace {
  if (forcedKind === "CROSS") {
    return buildCrossJoinTrace(topicId);
  }
  if (forcedKind === "SELF") {
    return buildSelfJoinTrace(topicId);
  }

  const joinKind: JoinKind = forcedKind ?? params.joinKind;
  const dataset = params.joinDataset;

  const leftTable =
    dataset === "DEPARTMENTS_STUDENTS"
      ? getUniSnapshot("DEPARTMENTS")
      : getUniSnapshot("STUDENTS");
  const rightTable =
    dataset === "DEPARTMENTS_STUDENTS"
      ? getUniSnapshot("STUDENTS")
      : getUniSnapshot("ENROLLMENTS");

  const leftKeyIdx = leftTable.columns.indexOf(
    dataset === "DEPARTMENTS_STUDENTS" ? "department_id" : "student_id",
  );
  const rightKeyIdx = rightTable.columns.indexOf(
    dataset === "DEPARTMENTS_STUDENTS" ? "department_id" : "student_id",
  );

  const leftLabelCol =
    dataset === "DEPARTMENTS_STUDENTS" ? "department_name" : "student_name";
  const rightLabelCol =
    dataset === "DEPARTMENTS_STUDENTS" ? "student_name" : "course_id";
  const leftLabelIdx = leftTable.columns.indexOf(leftLabelCol);
  const rightLabelIdx = rightTable.columns.indexOf(rightLabelCol);

  const leftStatuses: Record<number, RowEvaluationStatus> = {};
  const rightStatuses: Record<number, RowEvaluationStatus> = {};
  const connections: JoinConnectionVisual[] = [];
  const joinedRows: Array<Array<string | number | null>> = [];

  const matchedRightIndices = new Set<number>();

  leftTable.rows.forEach((lRow, lIdx) => {
    const lKey = lRow[leftKeyIdx];
    const matchingRightIndices: number[] = [];

    rightTable.rows.forEach((rRow, rIdx) => {
      if (lKey !== null && lKey === rRow[rightKeyIdx]) {
        matchingRightIndices.push(rIdx);
        matchedRightIndices.add(rIdx);
      }
    });

    if (matchingRightIndices.length > 0) {
      leftStatuses[lIdx] = "matched";
      matchingRightIndices.forEach((rIdx) => {
        rightStatuses[rIdx] = "matched";
        const rRow = rightTable.rows[rIdx];
        connections.push({
          leftLabel: `${lRow[leftLabelIdx]} (id=${lKey})`,
          rightLabel: `${rRow[rightLabelIdx]} (id=${rRow[rightKeyIdx]})`,
          status: "matched",
          detail: `${lKey} = ${rRow[rightKeyIdx]}`,
        });

        if (dataset === "DEPARTMENTS_STUDENTS") {
          joinedRows.push([lRow[1], rRow[1], rRow[4]]);
        } else {
          joinedRows.push([lRow[1], rRow[2], rRow[3]]);
        }
      });
    } else if (joinKind === "LEFT" || joinKind === "FULL_OUTER") {
      leftStatuses[lIdx] = "unmatched_padded";
      connections.push({
        leftLabel: `${lRow[leftLabelIdx]} (id=${lKey})`,
        rightLabel: null,
        status: "unmatched_left",
        detail: "No right match -> NULL padded",
      });
      if (dataset === "DEPARTMENTS_STUDENTS") {
        joinedRows.push([lRow[1], null, null]);
      } else {
        joinedRows.push([lRow[1], null, null]);
      }
    } else {
      leftStatuses[lIdx] = "rejected";
    }
  });

  // Unmatched right rows
  rightTable.rows.forEach((rRow, rIdx) => {
    if (matchedRightIndices.has(rIdx)) return;

    if (joinKind === "RIGHT" || joinKind === "FULL_OUTER") {
      rightStatuses[rIdx] = "unmatched_padded";
      connections.push({
        leftLabel: "NULL (unmatched)",
        rightLabel: `${rRow[rightLabelIdx]} (id=${rRow[rightKeyIdx]})`,
        status: "unmatched_right",
        detail: "No left match -> NULL padded",
      });
      if (dataset === "DEPARTMENTS_STUDENTS") {
        joinedRows.push([null, rRow[1], rRow[4]]);
      } else {
        joinedRows.push([null, rRow[2], rRow[3]]);
      }
    } else {
      rightStatuses[rIdx] = "rejected";
    }
  });

  const outColumns =
    dataset === "DEPARTMENTS_STUDENTS"
      ? ["department_name", "student_name", "marks"]
      : ["student_name", "course_id", "grade"];

  const sqlJoinKeyword =
    joinKind === "FULL_OUTER" ? "FULL OUTER JOIN" : `${joinKind} JOIN`;

  const onCondition =
    dataset === "DEPARTMENTS_STUDENTS"
      ? "d.department_id = s.department_id"
      : "s.student_id = e.student_id";

  const sqlQuery =
    dataset === "DEPARTMENTS_STUDENTS"
      ? `SELECT d.department_name, s.student_name, s.marks
FROM DEPARTMENTS AS d
${sqlJoinKeyword} STUDENTS AS s
  ON ${onCondition};`
      : `SELECT s.student_name, e.course_id, e.grade
FROM STUDENTS AS s
${sqlJoinKeyword} ENROLLMENTS AS e
  ON ${onCondition};`;

  const resultTable: TableSnapshot = {
    id: "JOIN_RESULT",
    name: `${sqlJoinKeyword} Result`,
    columns: outColumns,
    rows: joinedRows,
  };

  const dialectNote =
    joinKind === "RIGHT" || joinKind === "FULL_OUTER"
      ? "Dialect Note: Older SQLite versions (< 3.39.0) omit native RIGHT / FULL OUTER JOIN syntax (often emulated via LEFT JOIN + UNION). Here we visualize its exact ANSI relational semantics."
      : undefined;

  const opType =
    joinKind === "INNER"
      ? "INNER_JOIN"
      : joinKind === "LEFT"
        ? "LEFT_JOIN"
        : joinKind === "RIGHT"
          ? "RIGHT_JOIN"
          : "FULL_OUTER_JOIN";

  const steps: ExecutionStep[] = [
    {
      stepIndex: 0,
      title: `Load Left (${leftTable.name}) & Right (${rightTable.name})`,
      explanation: `Reads ${leftTable.rows.length} rows from ${leftTable.name} and ${rightTable.rows.length} rows from ${rightTable.name}.`,
      logicalStage: "FROM",
      operation: opType,
      inputTableIds: [leftTable.id, rightTable.id],
      tableHighlights: {
        [leftTable.id]: {
          tableId: leftTable.id,
          rowStatuses: buildAllRowStatuses(leftTable.rows.length, "neutral"),
          highlightedColumns: [],
        },
        [rightTable.id]: {
          tableId: rightTable.id,
          rowStatuses: buildAllRowStatuses(rightTable.rows.length, "neutral"),
          highlightedColumns: [],
        },
      },
      evaluatedConditions: [],
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 1,
      title: `Evaluate Join Condition ON ${onCondition}`,
      explanation: `Pairs matching rows between ${leftTable.name} and ${rightTable.name} and flags unmatched rows according to ${sqlJoinKeyword} semantics.`,
      logicalStage: "ON",
      operation: opType,
      inputTableIds: [leftTable.id, rightTable.id],
      tableHighlights: {
        [leftTable.id]: {
          tableId: leftTable.id,
          rowStatuses: leftStatuses,
          highlightedColumns: [leftTable.columns[leftKeyIdx]],
        },
        [rightTable.id]: {
          tableId: rightTable.id,
          rowStatuses: rightStatuses,
          highlightedColumns: [rightTable.columns[rightKeyIdx]],
        },
      },
      evaluatedConditions: connections.map((c) => ({
        expression: onCondition,
        rowLabel: `${c.leftLabel} ↔ ${c.rightLabel ?? "NULL"}`,
        outcome: c.status === "matched" ? "TRUE" : "APPLIED",
        detail: c.detail,
      })),
      joinConnections: connections,
      outputTable: null,
      isFinal: false,
    },
    {
      stepIndex: 2,
      title: `Build ${sqlJoinKeyword} Output (${joinedRows.length} rows)`,
      explanation:
        joinKind === "INNER"
          ? "Projects only matched pairs; unmatched rows from either table are excluded."
          : "Projects matched pairs alongside NULL-padded unmatched rows required by the outer join.",
      logicalStage: "SELECT",
      operation: opType,
      inputTableIds: [leftTable.id, rightTable.id],
      tableHighlights: {
        [leftTable.id]: {
          tableId: leftTable.id,
          rowStatuses: leftStatuses,
          highlightedColumns: [leftTable.columns[leftKeyIdx]],
        },
        [rightTable.id]: {
          tableId: rightTable.id,
          rowStatuses: rightStatuses,
          highlightedColumns: [rightTable.columns[rightKeyIdx]],
        },
      },
      evaluatedConditions: [],
      joinConnections: connections,
      outputTable: resultTable,
      isFinal: true,
    },
  ];

  return {
    traceId: `join-${joinKind}-${dataset}`,
    topicId,
    title: `${sqlJoinKeyword} (${leftTable.name} ↔ ${rightTable.name})`,
    sqlQuery,
    operationType: opType,
    logicalPipeline: ["FROM", "JOIN", "ON", "SELECT"],
    dialectNote,
    initialTables: {
      [leftTable.id]: leftTable,
      [rightTable.id]: rightTable,
    },
    steps,
    finalResult: resultTable,
  };
}

function buildCrossJoinTrace(topicId: string): ExecutionTrace {
  const departments = getUniSnapshot("DEPARTMENTS");
  const semesters: TableSnapshot = {
    id: "SEMESTERS",
    name: "SEMESTERS",
    columns: ["term"],
    primaryKey: "term",
    rows: [["Fall 2026"], ["Spring 2027"]],
  };

  const crossRows: Array<Array<string | number | null>> = [];
  const connections: JoinConnectionVisual[] = [];
  departments.rows.forEach((d) => {
    semesters.rows.forEach((s) => {
      crossRows.push([d[1], s[0]]);
      connections.push({
        leftLabel: String(d[1]),
        rightLabel: String(s[0]),
        status: "matched",
        detail: "Cartesian pair",
      });
    });
  });

  const outTable: TableSnapshot = {
    id: "CROSS_RESULT",
    name: "Cartesian Product (4 x 2 = 8 rows)",
    columns: ["department_name", "term"],
    rows: crossRows,
  };

  return {
    traceId: "cross-join-depts-semesters",
    topicId,
    title: "CROSS JOIN (Cartesian Product)",
    sqlQuery: `SELECT d.department_name, sem.term
FROM DEPARTMENTS AS d
CROSS JOIN SEMESTERS AS sem;`,
    operationType: "CROSS_JOIN",
    logicalPipeline: ["FROM", "JOIN", "SELECT"],
    initialTables: {
      DEPARTMENTS: departments,
      SEMESTERS: semesters,
    },
    steps: [
      {
        stepIndex: 0,
        title: "Load DEPARTMENTS (4 rows) & SEMESTERS (2 rows)",
        explanation: "Loads both tables independently; CROSS JOIN requires no ON key.",
        logicalStage: "FROM",
        operation: "CROSS_JOIN",
        inputTableIds: ["DEPARTMENTS", "SEMESTERS"],
        tableHighlights: {
          DEPARTMENTS: {
            tableId: "DEPARTMENTS",
            rowStatuses: buildAllRowStatuses(departments.rows.length, "neutral"),
            highlightedColumns: [],
          },
          SEMESTERS: {
            tableId: "SEMESTERS",
            rowStatuses: buildAllRowStatuses(semesters.rows.length, "neutral"),
            highlightedColumns: [],
          },
        },
        evaluatedConditions: [],
        outputTable: null,
        isFinal: false,
      },
      {
        stepIndex: 1,
        title: "Generate All 4 x 2 = 8 Cartesian Pairs",
        explanation: "Pairs every department row with every semester row.",
        logicalStage: "JOIN",
        operation: "CROSS_JOIN",
        inputTableIds: ["DEPARTMENTS", "SEMESTERS"],
        tableHighlights: {
          DEPARTMENTS: {
            tableId: "DEPARTMENTS",
            rowStatuses: buildAllRowStatuses(departments.rows.length, "matched"),
            highlightedColumns: ["department_name"],
          },
          SEMESTERS: {
            tableId: "SEMESTERS",
            rowStatuses: buildAllRowStatuses(semesters.rows.length, "matched"),
            highlightedColumns: ["term"],
          },
        },
        evaluatedConditions: [],
        joinConnections: connections,
        outputTable: outTable,
        isFinal: true,
      },
    ],
    finalResult: outTable,
  };
}

function buildSelfJoinTrace(topicId: string): ExecutionTrace {
  const facultyLeft = getUniSnapshot("FACULTY");
  const facultyRight: TableSnapshot = {
    ...facultyLeft,
    id: "FACULTY_MENTOR",
    name: "FACULTY AS m (Mentor Role)",
  };
  const facultyChild: TableSnapshot = {
    ...facultyLeft,
    id: "FACULTY_CHILD",
    name: "FACULTY AS f (Mentee Role)",
  };

  const leftStatuses: Record<number, RowEvaluationStatus> = {};
  const rightStatuses: Record<number, RowEvaluationStatus> = {};
  const connections: JoinConnectionVisual[] = [];
  const rows: Array<Array<string | number | null>> = [];

  facultyChild.rows.forEach((fRow, fIdx) => {
    const mentorId = fRow[3];
    const mIdx = facultyRight.rows.findIndex((m) => m[0] === mentorId);
    if (mIdx >= 0) {
      const mRow = facultyRight.rows[mIdx];
      leftStatuses[fIdx] = "matched";
      rightStatuses[mIdx] = "matched";
      connections.push({
        leftLabel: `${fRow[1]} (mentor_id=${mentorId})`,
        rightLabel: `${mRow[1]} (faculty_id=${mRow[0]})`,
        status: "matched",
        detail: `f.mentor_id (${mentorId}) = m.faculty_id (${mRow[0]})`,
      });
      rows.push([fRow[1], mRow[1]]);
    } else {
      leftStatuses[fIdx] = "unmatched_padded";
      connections.push({
        leftLabel: `${fRow[1]} (mentor_id=NULL)`,
        rightLabel: null,
        status: "unmatched_left",
        detail: "Top-level mentor -> NULL padded",
      });
      rows.push([fRow[1], null]);
    }
  });

  const outTable: TableSnapshot = {
    id: "SELF_JOIN_RESULT",
    name: "Faculty Mentorship Pairs",
    columns: ["faculty_name", "mentor_name"],
    rows,
  };

  return {
    traceId: "self-join-faculty",
    topicId,
    title: "SELF JOIN (FACULTY f ↔ FACULTY m)",
    sqlQuery: `SELECT f.faculty_name AS faculty_name,
       m.faculty_name AS mentor_name
FROM FACULTY AS f
LEFT JOIN FACULTY AS m
  ON f.mentor_id = m.faculty_id;`,
    operationType: "SELF_JOIN",
    logicalPipeline: ["FROM", "JOIN", "ON", "SELECT"],
    initialTables: {
      FACULTY_CHILD: facultyChild,
      FACULTY_MENTOR: facultyRight,
    },
    steps: [
      {
        stepIndex: 0,
        title: "Alias FACULTY into Two Roles (f and m)",
        explanation:
          "Creates two logical aliases of FACULTY so mentor_id in role f can match faculty_id in role m.",
        logicalStage: "FROM",
        operation: "SELF_JOIN",
        inputTableIds: ["FACULTY_CHILD", "FACULTY_MENTOR"],
        tableHighlights: {
          FACULTY_CHILD: {
            tableId: "FACULTY_CHILD",
            rowStatuses: buildAllRowStatuses(facultyChild.rows.length, "neutral"),
            highlightedColumns: [],
          },
          FACULTY_MENTOR: {
            tableId: "FACULTY_MENTOR",
            rowStatuses: buildAllRowStatuses(facultyRight.rows.length, "neutral"),
            highlightedColumns: [],
          },
        },
        evaluatedConditions: [],
        outputTable: null,
        isFinal: false,
      },
      {
        stepIndex: 1,
        title: "Match f.mentor_id = m.faculty_id",
        explanation:
          "Pairs Prof. Arjun Sen and Dr. Clara Kim with Dr. Meera Rao (201), Prof. Vikram Das with Arjun (202), and pads Dr. Meera Rao with NULL.",
        logicalStage: "ON",
        operation: "SELF_JOIN",
        inputTableIds: ["FACULTY_CHILD", "FACULTY_MENTOR"],
        tableHighlights: {
          FACULTY_CHILD: {
            tableId: "FACULTY_CHILD",
            rowStatuses: leftStatuses,
            highlightedColumns: ["mentor_id"],
          },
          FACULTY_MENTOR: {
            tableId: "FACULTY_MENTOR",
            rowStatuses: rightStatuses,
            highlightedColumns: ["faculty_id"],
          },
        },
        evaluatedConditions: connections.map((c) => ({
          expression: "f.mentor_id = m.faculty_id",
          rowLabel: c.leftLabel,
          outcome: c.status === "matched" ? "TRUE" : "UNKNOWN",
          detail: c.detail,
        })),
        joinConnections: connections,
        outputTable: outTable,
        isFinal: true,
      },
    ],
    finalResult: outTable,
  };
}

import type { LessonContent } from "@/types/lesson";

export const CHAPTER_03_LESSONS: LessonContent[] = [
  {
    topicId: "ch-03-insert",
    title: "INSERT",
    simpleDefinition:
      "INSERT is a DML command that adds one or more new rows of data into an existing table.",
    analogy:
      "Writing a new student's details onto the next blank row of the university admissions ledger.",
    whyItMatters:
      "Tables start empty after CREATE TABLE; INSERT populates them with valid records checked against data types and constraints.",
    explanation:
      "The `INSERT INTO` statement specifies the target table, an explicit list of columns, and matching values inside `VALUES (...)`. Listing column names explicitly is a critical best practice because it keeps queries safe even if new optional columns are added later with `ALTER TABLE`. You can also insert multiple rows in a single statement separated by commas.",
    howItWorks:
      "The DBMS matches each value positionally to its target column, verifies data types, fills omitted columns with `DEFAULT` or `NULL`, checks all constraints (`PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, `CHECK`), and appends the row(s).",
    whenToUse: [
      "Whenever registering new entities such as a new student, course, or enrollment.",
      "When seeding initial reference rows (like departments) into a new schema.",
    ],
    terminology: [
      {
        term: "DML",
        definition: "Data Manipulation Language—SQL commands (INSERT, UPDATE, DELETE) that modify table rows.",
      },
      {
        term: "Positional Matching",
        definition: "Each value in VALUES (...) maps in order to the corresponding column in the column list.",
      },
    ],
    relatedConcepts: ["UPDATE", "DELETE", "NOT NULL", "DEFAULT"],
    generalSyntax: `INSERT INTO table_name (column_1, column_2, column_3)
VALUES (value_1, value_2, value_3);`,
    syntaxComponents: [
      {
        token: "INSERT INTO table_name",
        required: true,
        explanation: "Names the destination table.",
      },
      {
        token: "(column_1, column_2, ...)",
        required: false,
        explanation: "Recommended explicit list of columns being supplied.",
      },
      {
        token: "VALUES (...)",
        required: true,
        explanation: "Row tuple(s) matching the column count and types.",
      },
    ],
    syntaxVariations: [
      {
        label: "Multi-row INSERT",
        syntax: `INSERT INTO DEPARTMENTS (department_id, department_name, building)
VALUES
  (5, 'Physics', 'Bohr Hall'),
  (6, 'Economics', 'Smith Center');`,
        note: "Inserts multiple rows in a single atomic statement.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Insert a new department row",
        problemStatement: "Add a Physics department located in Bohr Hall with department_id = 5.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `INSERT INTO DEPARTMENTS (department_id, department_name, building)
VALUES (5, 'Physics', 'Bohr Hall');`,
        queryExplanation: "Supplies all three non-null columns for department 5.",
        expectedOutput: {
          columns: ["department_id", "department_name", "building"],
          rows: [
            [1, "Computer Science", "Turing Hall"],
            [2, "Data Science", "Lovelace Wing"],
            [3, "Electronics", "Maxwell Block"],
            [4, "Mathematics", "Euler Center"],
            [5, "Physics", "Bohr Hall"],
          ],
          note: "Result shown is DEPARTMENTS after the INSERT completes.",
        },
        outputExplanation: "DEPARTMENTS grows from 4 rows to 5 rows.",
      },
      {
        level: "Intermediate",
        title: "Insert a student with NULL marks",
        problemStatement:
          "Register student 107 (Zoya Khan) in department 2 with no exam marks recorded yet.",
        inputTables: ["STUDENTS"],
        sqlQuery: `INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)
VALUES (107, 'Zoya Khan', 2, 19, NULL, 'Jaipur');`,
        queryExplanation:
          "Passes SQL NULL explicitly for marks because the column is nullable.",
        expectedOutput: {
          columns: ["student_id", "student_name", "department_id", "age", "marks", "city"],
          rows: [[107, "Zoya Khan", 2, 19, null, "Jaipur"]],
          note: "Newly inserted row inside STUDENTS.",
        },
        outputExplanation:
          "The DBMS accepts department_id 2 (exists in DEPARTMENTS) and stores NULL in marks.",
      },
    ],
    executionSteps: [
      "Validate target table and explicit column list.",
      "Check value count matches column count and types match column types.",
      "Validate PRIMARY KEY, FOREIGN KEY, NOT NULL, and CHECK constraints.",
      "Write the new row(s) into table storage and update indexes.",
    ],
    commonMistakes: [
      {
        title: "Wrapping NULL or numbers in quotes",
        incorrectSql: `INSERT INTO STUDENTS VALUES (107, 'Zoya Khan', '2', '19', 'NULL', 'Jaipur');`,
        whyItOccurs:
          "Single quotes turn NULL into the literal four-letter string 'NULL' instead of an unknown value.",
        correctedSql: `INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)
VALUES (107, 'Zoya Khan', 2, 19, NULL, 'Jaipur');`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write an INSERT statement to add course ('CS301', 'Operating Systems', 4, 1) into COURSES.",
        hint: "Specify all 4 columns of COURSES in order.",
        solutionSql: `INSERT INTO COURSES (course_id, course_name, credits, department_id)
VALUES ('CS301', 'Operating Systems', 4, 1);`,
        solutionExplanation: "Department 1 exists in DEPARTMENTS, so the foreign key passes.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Insert two new enrollments (7 and 8) for student 105 in 'EC110' ('B') and student 106 in 'CS101' ('A') in one statement.",
        hint: "Use comma-separated tuples inside VALUES.",
        solutionSql: `INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES
  (7, 105, 'EC110', 'B'),
  (8, 106, 'CS101', 'A');`,
        solutionExplanation: "Multi-row INSERT adds both records atomically.",
      },
      {
        difficulty: "Challenge",
        prompt: "Insert a senior faculty member (205, 'Dr. Alan Paul', department 4) who has no mentor.",
        hint: "Omit mentor_id or pass NULL explicitly.",
        solutionSql: `INSERT INTO FACULTY (faculty_id, faculty_name, department_id, mentor_id)
VALUES (205, 'Dr. Alan Paul', 4, NULL);`,
        solutionExplanation: "Stores NULL for mentor_id, matching the pattern of Dr. Meera Rao.",
      },
    ],
    prerequisiteTopicIds: ["ch-02-create-table"],
    relatedTopicIds: ["ch-03-update", "ch-03-delete", "ch-11-default"],
  },
  {
    topicId: "ch-03-update",
    title: "UPDATE",
    simpleDefinition:
      "UPDATE is a DML command that modifies existing column values in rows matching a WHERE condition.",
    analogy:
      "Correcting a student's exam score on their existing line in the gradebook without erasing and re-entering the entire student record.",
    whyItMatters:
      "Real-world records change constantly—grades are updated, cities change, and missing marks get filled in. A missing WHERE clause, however, overwrites every row in the table.",
    explanation:
      "An `UPDATE` statement names the table, assigns new values with `SET column = expression`, and filters target rows with `WHERE`. You can update one or multiple columns at once, and even compute new values from old ones (such as `SET marks = marks + 2`).",
    howItWorks:
      "The DBMS scans or looks up rows matching `WHERE`, evaluates the `SET` expressions, validates constraints and types on the updated values, and writes the modified rows.",
    whenToUse: [
      "Filling in missing (NULL) values once data becomes available.",
      "Correcting typos or incrementing numerical fields for specific records.",
    ],
    terminology: [
      {
        term: "SET Clause",
        definition: "Specifies which columns to overwrite and the new values/expressions to assign.",
      },
      {
        term: "Mass Update Hazard",
        definition: "Accidentally omitting WHERE, causing UPDATE to overwrite every row in the table.",
      },
    ],
    relatedConcepts: ["WHERE", "INSERT", "DELETE", "ROLLBACK"],
    generalSyntax: `UPDATE table_name
SET column_1 = new_value_1,
    column_2 = new_value_2
WHERE condition;`,
    syntaxComponents: [
      {
        token: "UPDATE table_name",
        required: true,
        explanation: "Specifies the table whose rows will be modified.",
      },
      {
        token: "SET col = val",
        required: true,
        explanation: "Comma-separated column assignments.",
      },
      {
        token: "WHERE condition",
        required: false,
        explanation: "Strongly recommended predicate restricting which rows get updated.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Record Nora Singh's missing exam marks",
        problemStatement: "Update student 106 (Nora Singh) to set her marks to 84.",
        inputTables: ["STUDENTS"],
        sqlQuery: `UPDATE STUDENTS
SET marks = 84
WHERE student_id = 106;`,
        queryExplanation:
          "Targets only primary key 106 and replaces NULL with 84.",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks"],
          rows: [[106, "Nora Singh", 84]],
          note: "Updated row for Nora Singh; the other 5 students remain untouched.",
        },
        outputExplanation:
          "WHERE student_id = 106 ensures only 1 row is modified.",
      },
      {
        level: "Intermediate",
        title: "Apply bonus marks to Electronics students",
        problemStatement:
          "Add 5 bonus marks and update city to 'New Delhi' for student 105.",
        inputTables: ["STUDENTS"],
        sqlQuery: `UPDATE STUDENTS
SET marks = marks + 5,
    city = 'New Delhi'
WHERE student_id = 105;`,
        queryExplanation:
          "Updates two columns simultaneously using the existing marks value (68 + 5 = 73).",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks", "city"],
          rows: [[105, "Kabir Verma", 73, "New Delhi"]],
        },
        outputExplanation: "Kabir Verma's marks increase from 68 to 73 and city becomes New Delhi.",
      },
    ],
    executionSteps: [
      "Locate candidate rows in table_name.",
      "Filter rows using the WHERE condition (all rows if WHERE is omitted).",
      "Evaluate SET expressions and validate types/constraints.",
      "Write updated row versions.",
    ],
    commonMistakes: [
      {
        title: "Forgetting the WHERE clause",
        incorrectSql: `UPDATE STUDENTS SET marks = 100;`,
        whyItOccurs:
          "Without WHERE, SQL updates every single row in STUDENTS to 100.",
        correctedSql: `UPDATE STUDENTS SET marks = 100 WHERE student_id = 104;`,
      },
      {
        title: "Joining assignments with AND instead of a comma",
        incorrectSql: `UPDATE STUDENTS SET marks = 90 AND city = 'Pune' WHERE student_id = 103;`,
        whyItOccurs:
          "Confusing SET syntax with WHERE boolean operators; AND is evaluated as a boolean comparison!",
        correctedSql: `UPDATE STUDENTS SET marks = 90, city = 'Pune' WHERE student_id = 103;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Update enrollment_id = 4 in ENROLLMENTS to change the grade from 'B' to 'A'.",
        hint: "Target enrollment_id = 4 in WHERE.",
        solutionSql: `UPDATE ENROLLMENTS
SET grade = 'A'
WHERE enrollment_id = 4;`,
        solutionExplanation: "Updates Rohan Patel's CS101 grade to 'A'.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Move course 'CS204' to 4 credits in COURSES.",
        hint: "SET credits = 4 WHERE course_id = 'CS204'.",
        solutionSql: `UPDATE COURSES
SET credits = 4
WHERE course_id = 'CS204';`,
        solutionExplanation: "Modifies only row 'CS204' from 3 credits to 4.",
      },
      {
        difficulty: "Challenge",
        prompt: "Give a +2 grace mark boost to every student in Computer Science (department_id = 1) who already has non-null marks below 90.",
        hint: "Combine department_id = 1, marks IS NOT NULL, and marks < 90.",
        solutionSql: `UPDATE STUDENTS
SET marks = marks + 2
WHERE department_id = 1
  AND marks IS NOT NULL
  AND marks < 90;`,
        solutionExplanation: "Updates Rohan Patel (103) from 76 to 78 without touching Aarav (92) or Nora (NULL).",
      },
    ],
    prerequisiteTopicIds: ["ch-03-insert", "ch-05-where"],
    relatedTopicIds: ["ch-03-delete", "ch-14-rollback"],
  },
  {
    topicId: "ch-03-delete",
    title: "DELETE",
    simpleDefinition:
      "DELETE is a DML command that removes specific rows matching a WHERE condition from a table while keeping the table schema intact.",
    analogy:
      "Crossing out cancelled registrations from a course roster without throwing away the roster itself.",
    whyItMatters:
      "Allows targeted cleanup of obsolete or cancelled records while remaining transaction-safe (rollbackable before COMMIT).",
    explanation:
      "`DELETE FROM table_name WHERE condition;` deletes only rows where the condition evaluates to TRUE. Like `UPDATE`, running `DELETE FROM table_name;` without a `WHERE` clause wipes every row in the table! Always test your `WHERE` condition with a `SELECT` query first when modifying live data.",
    howItWorks:
      "The DBMS evaluates the `WHERE` filter, verifies no child foreign-key constraints block deleting each matched row (or applies `ON DELETE CASCADE` if configured), removes the matching rows, and updates indexes.",
    whenToUse: [
      "Removing specific cancelled or invalid records.",
      "Performing row removal inside a transaction where ROLLBACK must stay available.",
    ],
    terminology: [
      {
        term: "DML Delete",
        definition: "Row-by-row deletion logged in the transaction log so it can be rolled back before COMMIT.",
      },
      {
        term: "Referential Block",
        definition: "Error raised if deleting a parent row referenced by an existing child row without CASCADE.",
      },
    ],
    relatedConcepts: ["TRUNCATE TABLE", "DROP TABLE", "WHERE", "ROLLBACK"],
    generalSyntax: `DELETE FROM table_name
WHERE condition;`,
    syntaxComponents: [
      {
        token: "DELETE FROM table_name",
        required: true,
        explanation: "Specifies the table from which rows will be removed.",
      },
      {
        token: "WHERE condition",
        required: false,
        explanation: "Filters which rows to delete; omitting it deletes ALL rows.",
      },
    ],
    universityTableIds: ["ENROLLMENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Remove a single dropped enrollment",
        problemStatement: "Delete enrollment record 6 (Elena Cruz dropping DS105).",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `DELETE FROM ENROLLMENTS
WHERE enrollment_id = 6;`,
        queryExplanation:
          "Matches primary key enrollment_id = 6 and deletes that single row.",
        expectedOutput: {
          columns: ["enrollment_id", "student_id", "course_id", "grade"],
          rows: [
            [1, 101, "CS101", "A"],
            [2, 101, "CS204", "A"],
            [3, 102, "DS105", "A"],
            [4, 103, "CS101", "B"],
            [5, 104, "CS101", "A"],
          ],
          note: "Remaining 5 rows in ENROLLMENTS after deleting enrollment_id = 6.",
        },
        outputExplanation:
          "Rows 1 through 5 remain intact; row 6 is deleted.",
      },
      {
        level: "Intermediate",
        title: "Foreign-key protection on parent DELETE",
        problemStatement:
          "Attempt to delete course 'CS101' while students are still enrolled in it.",
        inputTables: ["COURSES", "ENROLLMENTS"],
        sqlQuery: `DELETE FROM COURSES
WHERE course_id = 'CS101';`,
        queryExplanation:
          "ENROLLMENTS contains three rows referencing 'CS101', so the DBMS rejects deleting the parent course.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: FOREIGN KEY constraint failed (CS101 is referenced in ENROLLMENTS)"]],
        },
        outputExplanation:
          "Delete the dependent enrollments first (or use 'EC110' which has 0 enrollments).",
      },
    ],
    executionSteps: [
      "Identify rows in table_name matching the WHERE predicate.",
      "Check foreign-key constraints on each matched row.",
      "Delete approved rows and remove their index entries.",
    ],
    commonMistakes: [
      {
        title: "Writing DELETE * FROM table_name",
        incorrectSql: `DELETE * FROM ENROLLMENTS WHERE grade = 'B';`,
        whyItOccurs:
          "SQL deletes whole rows, never partial columns, so `*` is invalid syntax in DELETE.",
        correctedSql: `DELETE FROM ENROLLMENTS WHERE grade = 'B';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Delete enrollment_id = 4 from ENROLLMENTS.",
        hint: "Filter by primary key enrollment_id = 4.",
        solutionSql: `DELETE FROM ENROLLMENTS
WHERE enrollment_id = 4;`,
        solutionExplanation: "Removes one specific enrollment row cleanly.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Delete the course 'MA102' from COURSES (it currently has zero enrollments).",
        hint: "Use WHERE course_id = 'MA102'.",
        solutionSql: `DELETE FROM COURSES
WHERE course_id = 'MA102';`,
        solutionExplanation: "Succeeds because no row in ENROLLMENTS references 'MA102'.",
      },
      {
        difficulty: "Challenge",
        prompt: "Write a safe two-step check-then-delete pattern to remove enrollments for student_id = 103.",
        hint: "Preview with SELECT first, then run DELETE with the exact same WHERE clause.",
        solutionSql: `SELECT * FROM ENROLLMENTS WHERE student_id = 103;
DELETE FROM ENROLLMENTS WHERE student_id = 103;`,
        solutionExplanation:
          "Previewing with SELECT confirms only enrollment_id 4 will be deleted before committing.",
      },
    ],
    prerequisiteTopicIds: ["ch-03-update", "ch-05-where"],
    relatedTopicIds: ["ch-02-truncate-table", "ch-14-rollback"],
  },
];

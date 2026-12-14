import type { LessonContent } from "@/types/lesson";

export const CHAPTER_09_LESSONS: LessonContent[] = [
  {
    topicId: "ch-09-inner-join",
    title: "INNER JOIN",
    simpleDefinition:
      "INNER JOIN combines rows from two tables and returns only the pairs that satisfy the ON matching condition in both tables.",
    analogy:
      "Pairing dance partners: only people who find a matching partner appear on the dance floor; anyone without a partner sits out.",
    whyItMatters:
      "Normalized tables separate entities (Students, Departments, Courses, Enrollments); INNER JOIN reconnects them accurately on demand.",
    explanation:
      "An `INNER JOIN` evaluates the `ON` predicate between every row of the left table and every row of the right table. Whenever the condition evaluates to `TRUE` (for example, `s.department_id = d.department_id`), a combined row containing columns from both tables is emitted. Unmatched rows from either table are excluded.",
    howItWorks:
      "The DBMS pairs matching rows using nested-loop, hash-join, or merge-join strategies over the join keys specified in `ON`, then passes matched pairs to `WHERE` and `SELECT`.",
    whenToUse: [
      "Displaying student names alongside department names or course titles.",
      "Reporting only records that have valid linked entries in both tables.",
    ],
    terminology: [
      {
        term: "Join Key",
        definition: "Matching column(s) connecting two tables inside the ON clause (usually PK = FK).",
      },
      {
        term: "Table Alias",
        definition: "Short label like AS s or AS d qualifying shared column names cleanly.",
      },
    ],
    relatedConcepts: ["LEFT JOIN", "Foreign Keys", "Relationships"],
    generalSyntax: `SELECT a.col_1, b.col_2
FROM table_a AS a
INNER JOIN table_b AS b
  ON a.join_key = b.join_key;`,
    syntaxComponents: [
      {
        token: "INNER JOIN table_b AS b",
        required: true,
        explanation: "Declares the second table and its alias.",
      },
      {
        token: "ON a.join_key = b.join_key",
        required: true,
        explanation: "Boolean matching condition pairing rows across both tables.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS", "ENROLLMENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Show students with their department names",
        problemStatement: "List each student's name alongside their department_name.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `SELECT s.student_name, d.department_name
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id
ORDER BY s.student_id;`,
        queryExplanation:
          "Matches each student's department_id to DEPARTMENTS; Mathematics (dept 4) has no students so it is omitted.",
        expectedOutput: {
          columns: ["student_name", "department_name"],
          rows: [
            ["Aarav Nair", "Computer Science"],
            ["Maya Lin", "Data Science"],
            ["Rohan Patel", "Computer Science"],
            ["Elena Cruz", "Data Science"],
            ["Kabir Verma", "Electronics"],
            ["Nora Singh", "Computer Science"],
          ],
        },
        outputExplanation: "All 6 students match a department; Mathematics is excluded.",
      },
      {
        level: "Intermediate",
        title: "Three-table join across STUDENTS, ENROLLMENTS, and COURSES",
        problemStatement:
          "Show enrolled student names, their course names, and letter grades.",
        inputTables: ["STUDENTS", "ENROLLMENTS", "COURSES"],
        sqlQuery: `SELECT s.student_name, c.course_name, e.grade
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id
ORDER BY e.enrollment_id;`,
        queryExplanation:
          "Chains two INNER JOINs across the ENROLLMENTS bridge table; students 105 and 106 have no enrollments so they do not appear.",
        expectedOutput: {
          columns: ["student_name", "course_name", "grade"],
          rows: [
            ["Aarav Nair", "Database Systems", "A"],
            ["Aarav Nair", "Query Optimization", "A"],
            ["Maya Lin", "Data Warehousing", "A"],
            ["Rohan Patel", "Database Systems", "B"],
            ["Elena Cruz", "Database Systems", "A"],
            ["Elena Cruz", "Data Warehousing", "B"],
          ],
        },
        outputExplanation: "Returns all 6 valid enrollment pairings.",
      },
    ],
    executionSteps: [
      "Load left relation (STUDENTS) and right relation (DEPARTMENTS).",
      "Test the ON predicate across row pairs.",
      "Emit combined rows only for pairs where ON is TRUE.",
      "Project selected columns from the joined result.",
    ],
    commonMistakes: [
      {
        title: "Forgetting table qualifiers on shared column names",
        incorrectSql: `SELECT student_name, department_id FROM STUDENTS INNER JOIN DEPARTMENTS ON STUDENTS.department_id = DEPARTMENTS.department_id;`,
        whyItOccurs:
          "Both tables have a department_id column, causing an 'ambiguous column name' error.",
        correctedSql: `SELECT s.student_name, s.department_id
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Join FACULTY and DEPARTMENTS to list faculty_name and building.",
        hint: "Match f.department_id = d.department_id.",
        solutionSql: `SELECT f.faculty_name, d.building
FROM FACULTY AS f
INNER JOIN DEPARTMENTS AS d
  ON f.department_id = d.department_id;`,
        solutionExplanation: "Pairs each of the 4 faculty members with their department building.",
      },
      {
        difficulty: "Intermediate",
        prompt: "List student_name and course_id for all 'A' grade enrollments.",
        hint: "Join STUDENTS and ENROLLMENTS and filter e.grade = 'A'.",
        solutionSql: `SELECT s.student_name, e.course_id
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id
WHERE e.grade = 'A';`,
        solutionExplanation: "Returns Aarav (CS101, CS204), Maya (DS105), and Elena (CS101).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find all Computer Science students (department_name = 'Computer Science') enrolled in 'Database Systems'.",
        hint: "Join STUDENTS, DEPARTMENTS, ENROLLMENTS, and COURSES.",
        solutionSql: `SELECT s.student_name, e.grade
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id
WHERE d.department_name = 'Computer Science'
  AND c.course_name = 'Database Systems';`,
        solutionExplanation: "Returns Aarav Nair (A) and Rohan Patel (B); Elena is in Data Science.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-foreign-keys"],
    relatedTopicIds: ["ch-09-left-join", "ch-09-right-join"],
  },
  {
    topicId: "ch-09-left-join",
    title: "LEFT JOIN",
    simpleDefinition:
      "LEFT JOIN (LEFT OUTER JOIN) returns every row from the left table along with matched rows from the right table, filling unmatched right columns with NULL.",
    analogy:
      "Calling roll for every student in class and listing their enrolled courses—students with zero courses still stay on the roll with 'None/NULL' next to their name.",
    whyItMatters:
      "Essential whenever missing relationships must remain visible (departments with 0 students, students with 0 enrollments).",
    explanation:
      "Unlike `INNER JOIN`, a `LEFT JOIN` preserves all rows of the left-hand table (`FROM left_table`). If a left row matches 1+ rows in `right_table`, it emits each matched pair; if it matches 0 rows, SQL still emits the left row once with `NULL` in every right-table column. Remember a critical rule: filtering right-table columns inside `WHERE` (e.g., `WHERE e.grade = 'A'`) turns the `LEFT JOIN` back into an `INNER JOIN` by discarding `NULL` rows! Place right-table filter conditions inside `ON` when you want to keep unmatched left rows.",
    howItWorks:
      "Scans every row of the left table, seeks matching right rows via `ON`, and emits a `NULL`-padded row whenever zero right rows match.",
    whenToUse: [
      "Counting child rows per parent including 0 counts (`LEFT JOIN ... COUNT(child.id)`).",
      "Finding orphan/unmatched parents (`WHERE right.id IS NULL`).",
    ],
    terminology: [
      {
        term: "NULL Padding",
        definition: "Filling right-table columns with NULL when a left row has no matching partner.",
      },
      {
        term: "Anti-Join Pattern",
        definition: "Using LEFT JOIN ... WHERE right.key IS NULL to find rows without matches.",
      },
    ],
    relatedConcepts: ["INNER JOIN", "RIGHT JOIN", "IS NULL"],
    generalSyntax: `SELECT l.col, r.col
FROM left_table AS l
LEFT JOIN right_table AS r
  ON l.key = r.key;`,
    syntaxComponents: [
      {
        token: "LEFT JOIN right_table AS r",
        required: true,
        explanation: "Retains all rows from left_table even when no match exists in right_table.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS", "DEPARTMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "List every student and any courses they are enrolled in",
        problemStatement:
          "Show all 6 students and their course_id enrollments, keeping unenrolled students visible.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT s.student_name, e.course_id, e.grade
FROM STUDENTS AS s
LEFT JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id
ORDER BY s.student_id;`,
        queryExplanation:
          "Kabir (105) and Nora (106) have no matching enrollments, so they appear with NULL course_id and grade.",
        expectedOutput: {
          columns: ["student_name", "course_id", "grade"],
          rows: [
            ["Aarav Nair", "CS101", "A"],
            ["Aarav Nair", "CS204", "A"],
            ["Maya Lin", "DS105", "A"],
            ["Rohan Patel", "CS101", "B"],
            ["Elena Cruz", "CS101", "A"],
            ["Elena Cruz", "DS105", "B"],
            ["Kabir Verma", null, null],
            ["Nora Singh", null, null],
          ],
        },
        outputExplanation: "All 6 students remain represented in the result.",
      },
      {
        level: "Intermediate",
        title: "Find departments with zero students (Anti-Join)",
        problemStatement:
          "Identify departments that currently have no students assigned.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `SELECT d.department_id, d.department_name
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s
  ON d.department_id = s.department_id
WHERE s.student_id IS NULL;`,
        queryExplanation:
          "Keeps only left rows whose right match failed (s.student_id IS NULL).",
        expectedOutput: {
          columns: ["department_id", "department_name"],
          rows: [[4, "Mathematics"]],
        },
        outputExplanation: "Mathematics (department 4) has zero matching students.",
      },
    ],
    executionSteps: [
      "Read every row from the left table.",
      "Match against the right table using ON.",
      "Emit matched pairs; if a left row has 0 matches, emit it once with NULLs for right columns.",
      "Apply WHERE and SELECT.",
    ],
    commonMistakes: [
      {
        title: "Putting a right-table filter in WHERE instead of ON",
        incorrectSql: `SELECT s.student_name, e.course_id
FROM STUDENTS AS s
LEFT JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
WHERE e.grade = 'A';`,
        whyItOccurs:
          "WHERE e.grade = 'A' rejects NULL grades, silently erasing Kabir and Nora and turning LEFT JOIN into INNER JOIN!",
        correctedSql: `SELECT s.student_name, e.course_id
FROM STUDENTS AS s
LEFT JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id AND e.grade = 'A';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all courses and any enrollment_id referencing them, keeping courses with zero enrollments.",
        hint: "COURSES LEFT JOIN ENROLLMENTS on course_id.",
        solutionSql: `SELECT c.course_id, c.course_name, e.enrollment_id
FROM COURSES AS c
LEFT JOIN ENROLLMENTS AS e
  ON c.course_id = e.course_id
ORDER BY c.course_id;`,
        solutionExplanation: "Shows EC110 and MA102 with NULL enrollment_id.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Count enrollments per course for all 5 courses (including 0 for EC110 and MA102).",
        hint: "Use COUNT(e.enrollment_id), NOT COUNT(*), because COUNT(*) counts the NULL-padded row as 1!",
        solutionSql: `SELECT c.course_id, COUNT(e.enrollment_id) AS enrollment_count
FROM COURSES AS c
LEFT JOIN ENROLLMENTS AS e
  ON c.course_id = e.course_id
GROUP BY c.course_id
ORDER BY c.course_id;`,
        solutionExplanation: "CS101: 3, CS204: 1, DS105: 2, EC110: 0, MA102: 0.",
      },
      {
        difficulty: "Challenge",
        prompt: "List all students and their 'A' grade courses only, while still keeping students who have zero 'A' grades.",
        hint: "Put e.grade = 'A' inside the ON clause rather than WHERE.",
        solutionSql: `SELECT s.student_name, e.course_id
FROM STUDENTS AS s
LEFT JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id AND e.grade = 'A'
ORDER BY s.student_id;`,
        solutionExplanation: "Rohan (who only has a B), Kabir, and Nora appear with NULL course_id.",
      },
    ],
    prerequisiteTopicIds: ["ch-09-inner-join"],
    relatedTopicIds: ["ch-09-right-join", "ch-10-not-exists"],
  },
  {
    topicId: "ch-09-right-join",
    title: "RIGHT JOIN",
    simpleDefinition:
      "RIGHT JOIN (RIGHT OUTER JOIN) is the mirror image of LEFT JOIN: it keeps every row from the right table and pads unmatched left columns with NULL.",
    analogy:
      "Listing every course in the catalog on the right side of a board and writing enrolled students next to each—courses with no students still remain listed.",
    whyItMatters:
      "Knowing RIGHT JOIN helps you read legacy queries fluently, even though most developers prefer rewriting `A RIGHT JOIN B` as `B LEFT JOIN A` for readability.",
    explanation:
      "`table_a RIGHT JOIN table_b ON ...` guarantees every row in `table_b` appears at least once in the output. Whenever no row in `table_a` satisfies `ON`, the columns from `table_a` are filled with `NULL`. Note that SQLite introduced `RIGHT JOIN` and `FULL OUTER JOIN` support in version 3.39.0.",
    howItWorks:
      "The DBMS treats `right_table` as the preserved driving table, matches rows from `left_table`, and pads left columns with `NULL` when no match exists.",
    whenToUse: [
      "When reading or maintaining existing SQL queries written with right-preserving joins.",
      "Prefer `LEFT JOIN` by swapping table order in new code unless a multi-join chain flows better with `RIGHT JOIN`.",
    ],
    terminology: [
      {
        term: "Symmetry with LEFT JOIN",
        definition: "A RIGHT JOIN B produces the exact same rows as B LEFT JOIN A.",
      },
    ],
    relatedConcepts: ["LEFT JOIN", "FULL OUTER JOIN"],
    generalSyntax: `SELECT l.col, r.col
FROM left_table AS l
RIGHT JOIN right_table AS r
  ON l.key = r.key;`,
    syntaxComponents: [
      {
        token: "RIGHT JOIN right_table AS r",
        required: true,
        explanation: "Preserves every row in right_table regardless of matches in left_table.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Keep every department using RIGHT JOIN",
        problemStatement:
          "Join STUDENTS on the left with DEPARTMENTS on the right so Mathematics stays visible.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `SELECT s.student_name, d.department_name
FROM STUDENTS AS s
RIGHT JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id
ORDER BY d.department_id;`,
        queryExplanation:
          "DEPARTMENTS is the preserved right table, so department 4 (Mathematics) appears with NULL student_name.",
        expectedOutput: {
          columns: ["student_name", "department_name"],
          rows: [
            ["Aarav Nair", "Computer Science"],
            ["Rohan Patel", "Computer Science"],
            ["Nora Singh", "Computer Science"],
            ["Maya Lin", "Data Science"],
            ["Elena Cruz", "Data Science"],
            ["Kabir Verma", "Electronics"],
            [null, "Mathematics"],
          ],
        },
        outputExplanation: "Every department is retained.",
      },
      {
        level: "Intermediate",
        title: "Keep all courses when joining ENROLLMENTS RIGHT JOIN COURSES",
        problemStatement:
          "Show all courses alongside any matching enrollment grades.",
        inputTables: ["ENROLLMENTS", "COURSES"],
        sqlQuery: `SELECT e.student_id, c.course_id, c.course_name, e.grade
FROM ENROLLMENTS AS e
RIGHT JOIN COURSES AS c
  ON e.course_id = c.course_id
ORDER BY c.course_id;`,
        queryExplanation: "EC110 and MA102 remain in the output with NULL student_id and grade.",
        expectedOutput: {
          columns: ["student_id", "course_id", "course_name", "grade"],
          rows: [
            [101, "CS101", "Database Systems", "A"],
            [103, "CS101", "Database Systems", "B"],
            [104, "CS101", "Database Systems", "A"],
            [101, "CS204", "Query Optimization", "A"],
            [102, "DS105", "Data Warehousing", "A"],
            [104, "DS105", "Data Warehousing", "B"],
            [null, "EC110", "Embedded Storage", null],
            [null, "MA102", "Discrete Math", null],
          ],
        },
        outputExplanation: "All 5 courses appear in the final output.",
      },
    ],
    executionSteps: [
      "Read every row from right_table as the preserved set.",
      "Match against left_table via ON.",
      "Pad left_table attributes with NULL when no match is found.",
    ],
    commonMistakes: [
      {
        title: "Mixing LEFT JOIN and RIGHT JOIN carelessly in long chains",
        incorrectSql: `SELECT * FROM A LEFT JOIN B ON ... RIGHT JOIN C ON ...;`,
        whyItOccurs:
          "RIGHT JOIN after LEFT JOIN can overwrite earlier preserved rows unexpectedly if not parenthesized carefully.",
        correctedSql: `-- Rewrite consistently left-to-right using LEFT JOIN.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a RIGHT JOIN between FACULTY (left) and DEPARTMENTS (right) showing faculty_name and department_name.",
        hint: "Use FACULTY AS f RIGHT JOIN DEPARTMENTS AS d.",
        solutionSql: `SELECT f.faculty_name, d.department_name
FROM FACULTY AS f
RIGHT JOIN DEPARTMENTS AS d
  ON f.department_id = d.department_id;`,
        solutionExplanation: "Preserves Mathematics with NULL faculty_name.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Rewrite the previous RIGHT JOIN as an equivalent LEFT JOIN.",
        hint: "Swap the order of DEPARTMENTS and FACULTY.",
        solutionSql: `SELECT f.faculty_name, d.department_name
FROM DEPARTMENTS AS d
LEFT JOIN FACULTY AS f
  ON d.department_id = f.department_id;`,
        solutionExplanation: "Produces the exact same output with clearer top-down reading.",
      },
      {
        difficulty: "Challenge",
        prompt: "Using RIGHT JOIN, find all courses that have zero enrollments.",
        hint: "Filter WHERE e.enrollment_id IS NULL.",
        solutionSql: `SELECT c.course_id, c.course_name
FROM ENROLLMENTS AS e
RIGHT JOIN COURSES AS c
  ON e.course_id = c.course_id
WHERE e.enrollment_id IS NULL;`,
        solutionExplanation: "Returns EC110 and MA102.",
      },
    ],
    prerequisiteTopicIds: ["ch-09-left-join"],
    relatedTopicIds: ["ch-09-full-outer-join", "ch-09-left-join"],
  },
  {
    topicId: "ch-09-full-outer-join",
    title: "FULL OUTER JOIN",
    simpleDefinition:
      "FULL OUTER JOIN combines LEFT JOIN and RIGHT JOIN: it returns all matched pairs plus unmatched rows from BOTH tables padded with NULLs.",
    analogy:
      "Reconciling two spreadsheets—student directory and scholarship roster—so you see matched pairs, students without scholarships, and scholarships with no matching student.",
    whyItMatters:
      "Ideal for data reconciliation, gap detection, and comparing two incomplete lists without losing rows from either side.",
    explanation:
      "When joining `A FULL OUTER JOIN B ON A.key = B.key`, every row from `A` and every row from `B` is guaranteed to appear at least once. Matched pairs appear side by side; unmatched `A` rows have `NULL`s in `B`'s columns, and unmatched `B` rows have `NULL`s in `A`'s columns. (In engines without `FULL OUTER JOIN`, such as MySQL, you emulate it via `LEFT JOIN UNION RIGHT JOIN`.)",
    howItWorks:
      "The DBMS matches keys from both sides, emits matched pairs, emits remaining unmatched left rows with right `NULL`s, and emits remaining unmatched right rows with left `NULL`s.",
    whenToUse: [
      "Auditing and reconciling two tables to find mismatches on either side.",
      "Combining two non-overlapping subsets in reporting.",
    ],
    terminology: [
      {
        term: "Symmetric Preservation",
        definition: "Guarantee that neither the left nor right relation loses unmatched rows.",
      },
    ],
    relatedConcepts: ["LEFT JOIN", "RIGHT JOIN", "UNION"],
    generalSyntax: `SELECT a.col, b.col
FROM table_a AS a
FULL OUTER JOIN table_b AS b
  ON a.key = b.key;`,
    syntaxComponents: [
      {
        token: "FULL OUTER JOIN",
        required: true,
        explanation: "Preserves unmatched rows from both left and right relations.",
      },
    ],
    universityTableIds: ["STUDENTS", "FACULTY"],
    supplementaryTables: [
      {
        name: "SCHOLARSHIP_HOLDERS",
        description: "External merit grant list referencing some student_ids and one pending applicant (108).",
        columns: [
          { name: "student_id", dataType: "INT", key: "PK" },
          { name: "grant_amount", dataType: "INT" },
        ],
        rows: [
          [101, 5000],
          [104, 6000],
          [108, 4000],
        ],
      },
    ],
    workedExamples: [
      {
        level: "Simple",
        title: "Reconcile STUDENTS with SCHOLARSHIP_HOLDERS",
        problemStatement:
          "Display all students alongside scholarship grants, keeping students without grants AND grant ID 108 missing from STUDENTS.",
        inputTables: ["STUDENTS", "SCHOLARSHIP_HOLDERS"],
        sqlQuery: `SELECT s.student_id, s.student_name, g.grant_amount
FROM STUDENTS AS s
FULL OUTER JOIN SCHOLARSHIP_HOLDERS AS g
  ON s.student_id = g.student_id
ORDER BY COALESCE(s.student_id, g.student_id);`,
        queryExplanation:
          "Matches 101 and 104, pads 102/103/105/106 with NULL grant, and pads 108 with NULL student_name.",
        expectedOutput: {
          columns: ["student_id", "student_name", "grant_amount"],
          rows: [
            [101, "Aarav Nair", 5000],
            [102, "Maya Lin", null],
            [103, "Rohan Patel", null],
            [104, "Elena Cruz", 6000],
            [105, "Kabir Verma", null],
            [106, "Nora Singh", null],
            [null, null, 4000],
          ],
          note: "Row with grant_amount 4000 comes from g.student_id = 108 where s.student_id is NULL.",
        },
        outputExplanation: "Both sides' unmatched records stay visible for reconciliation.",
      },
      {
        level: "Intermediate",
        title: "Find mismatches on both sides",
        problemStatement:
          "Return only records present in STUDENTS or SCHOLARSHIP_HOLDERS that lack a match on the other side.",
        inputTables: ["STUDENTS", "SCHOLARSHIP_HOLDERS"],
        sqlQuery: `SELECT s.student_id AS stu_id, g.student_id AS grant_stu_id
FROM STUDENTS AS s
FULL OUTER JOIN SCHOLARSHIP_HOLDERS AS g
  ON s.student_id = g.student_id
WHERE s.student_id IS NULL OR g.student_id IS NULL;`,
        queryExplanation: "Symmetric anti-join keeping rows missing from either side.",
        expectedOutput: {
          columns: ["stu_id", "grant_stu_id"],
          rows: [
            [102, null],
            [103, null],
            [105, null],
            [106, null],
            [null, 108],
          ],
        },
        outputExplanation: "Highlights the 4 un-granted students and the 1 unmatched grant ID 108.",
      },
    ],
    executionSteps: [
      "Match pairs across left and right tables on the ON condition.",
      "Emit unmatched left rows padded with right NULLs.",
      "Emit unmatched right rows padded with left NULLs.",
    ],
    commonMistakes: [
      {
        title: "Selecting only s.student_id when right-only rows exist",
        incorrectSql: `SELECT s.student_id, g.grant_amount FROM STUDENTS s FULL OUTER JOIN SCHOLARSHIP_HOLDERS g ON s.student_id = g.student_id;`,
        whyItOccurs:
          "For unmatched right rows (108), s.student_id is NULL—so you lose the ID unless you select COALESCE(s.student_id, g.student_id)!",
        correctedSql: `SELECT COALESCE(s.student_id, g.student_id) AS student_id, s.student_name, g.grant_amount
FROM STUDENTS AS s
FULL OUTER JOIN SCHOLARSHIP_HOLDERS AS g
  ON s.student_id = g.student_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a FULL OUTER JOIN between DEPARTMENTS and FACULTY on department_id.",
        hint: "Use FULL OUTER JOIN FACULTY AS f ON d.department_id = f.department_id.",
        solutionSql: `SELECT d.department_name, f.faculty_name
FROM DEPARTMENTS AS d
FULL OUTER JOIN FACULTY AS f
  ON d.department_id = f.department_id;`,
        solutionExplanation: "Shows Mathematics with NULL faculty alongside all matched pairs.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Use COALESCE(s.student_id, g.student_id) so student 108's ID displays cleanly in the STUDENTS vs SCHOLARSHIP_HOLDERS join.",
        hint: "Replace s.student_id in SELECT with COALESCE(s.student_id, g.student_id).",
        solutionSql: `SELECT COALESCE(s.student_id, g.student_id) AS student_id,
       s.student_name,
       g.grant_amount
FROM STUDENTS AS s
FULL OUTER JOIN SCHOLARSHIP_HOLDERS AS g
  ON s.student_id = g.student_id
ORDER BY student_id;`,
        solutionExplanation: "Displays 108 instead of NULL for the unmatched scholarship row.",
      },
      {
        difficulty: "Challenge",
        prompt: "Emulate FULL OUTER JOIN in MySQL (which lacks FULL OUTER JOIN) using LEFT JOIN, RIGHT JOIN, and UNION.",
        hint: "Combine LEFT JOIN and RIGHT JOIN with UNION.",
        solutionSql: `SELECT s.student_id, g.grant_amount
FROM STUDENTS AS s
LEFT JOIN SCHOLARSHIP_HOLDERS AS g ON s.student_id = g.student_id
UNION
SELECT g.student_id, g.grant_amount
FROM STUDENTS AS s
RIGHT JOIN SCHOLARSHIP_HOLDERS AS g ON s.student_id = g.student_id;`,
        solutionExplanation: "UNION merges both directional outer joins and removes duplicate matched pairs.",
      },
    ],
    prerequisiteTopicIds: ["ch-09-left-join", "ch-09-right-join"],
    relatedTopicIds: ["ch-12-union"],
  },
  {
    topicId: "ch-09-cross-join",
    title: "CROSS JOIN",
    simpleDefinition:
      "CROSS JOIN produces the Cartesian product of two tables, pairing every row of the first table with every row of the second table.",
    analogy:
      "Generating a grid of every T-shirt size (S, M, L) combined with every color (Black, Blue) -> 3 x 2 = 6 combinations.",
    whyItMatters:
      "Useful for generating combination matrices (e.g., every department x every semester), yet dangerous if triggered accidentally on large tables.",
    explanation:
      "Because `CROSS JOIN` takes no `ON` condition, a table with `M` rows crossed with a table of `N` rows always produces `M * N` output rows. Be careful: crossing two 10,000-row tables produces 100,000,000 rows!",
    howItWorks:
      "For each row in `table_a`, the DBMS pairs it sequentially with every row in `table_b`.",
    whenToUse: [
      "Generating dense matrices or schedules (every department x every course slot).",
      "Attaching a 1-row summary/constant table (`AVG(marks)`) to every row via `CROSS JOIN`.",
    ],
    terminology: [
      {
        term: "Cartesian Product",
        definition: "Set of all ordered pairs (a, b) formed by combining two sets without filtering.",
      },
    ],
    relatedConcepts: ["INNER JOIN", "Single-row Subqueries"],
    generalSyntax: `SELECT a.col, b.col
FROM table_a AS a
CROSS JOIN table_b AS b;`,
    syntaxComponents: [
      {
        token: "CROSS JOIN",
        required: true,
        explanation: "Produces all M * N combinations with no ON predicate.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "COURSES"],
    supplementaryTables: [
      {
        name: "SEMESTERS",
        description: "Academic terms used to build schedule combinations.",
        columns: [{ name: "term", dataType: "VARCHAR(12)", key: "PK" }],
        rows: [["Fall 2026"], ["Spring 2027"]],
      },
    ],
    workedExamples: [
      {
        level: "Simple",
        title: "Generate every Department x Semester planning matrix",
        problemStatement:
          "List every combination of the 4 departments with the 2 semesters (4 x 2 = 8 rows).",
        inputTables: ["DEPARTMENTS", "SEMESTERS"],
        sqlQuery: `SELECT d.department_name, sem.term
FROM DEPARTMENTS AS d
CROSS JOIN SEMESTERS AS sem
ORDER BY d.department_id, sem.term;`,
        queryExplanation: "Pairs all 4 departments with both Fall 2026 and Spring 2027.",
        expectedOutput: {
          columns: ["department_name", "term"],
          rows: [
            ["Computer Science", "Fall 2026"],
            ["Computer Science", "Spring 2027"],
            ["Data Science", "Fall 2026"],
            ["Data Science", "Spring 2027"],
            ["Electronics", "Fall 2026"],
            ["Electronics", "Spring 2027"],
            ["Mathematics", "Fall 2026"],
            ["Mathematics", "Spring 2027"],
          ],
        },
        outputExplanation: "Produces 4 x 2 = 8 planning slots.",
      },
      {
        level: "Intermediate",
        title: "Attach the overall university average to every graded student",
        problemStatement:
          "Compare each graded student's marks against the overall average (83.8) using CROSS JOIN.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT s.student_name, s.marks, stats.avg_marks,
       ROUND(s.marks - stats.avg_marks, 1) AS diff_from_avg
FROM STUDENTS AS s
CROSS JOIN (SELECT AVG(marks) AS avg_marks FROM STUDENTS) AS stats
WHERE s.marks IS NOT NULL
ORDER BY s.student_id;`,
        queryExplanation:
          "The derived table stats has 1 row (83.8), so CROSS JOIN attaches it cleanly to every student without duplicating rows.",
        expectedOutput: {
          columns: ["student_name", "marks", "avg_marks", "diff_from_avg"],
          rows: [
            ["Aarav Nair", 92, 83.8, 8.2],
            ["Maya Lin", 88, 83.8, 4.2],
            ["Rohan Patel", 76, 83.8, -7.8],
            ["Elena Cruz", 95, 83.8, 11.2],
            ["Kabir Verma", 68, 83.8, -15.8],
          ],
        },
        outputExplanation: "Shows each student's exact deviation from 83.8.",
      },
    ],
    executionSteps: [
      "Load left table (M rows) and right table (N rows).",
      "Pair each left row with every right row.",
      "Emit all M * N pairs (then filter with WHERE if specified).",
    ],
    commonMistakes: [
      {
        title: "Accidentally writing comma-join without WHERE",
        incorrectSql: `SELECT s.student_name, d.department_name FROM STUDENTS s, DEPARTMENTS d;`,
        whyItOccurs:
          "Old-style comma joins without a WHERE join condition silently run as a CROSS JOIN (6 * 4 = 24 rows instead of 6!).",
        correctedSql: `SELECT s.student_name, d.department_name
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Generate all combinations of COURSES and SEMESTERS (5 x 2 = 10 rows).",
        hint: "Use CROSS JOIN between COURSES and SEMESTERS.",
        solutionSql: `SELECT c.course_id, sem.term
FROM COURSES AS c
CROSS JOIN SEMESTERS AS sem;`,
        solutionExplanation: "Creates 10 course-semester scheduling slots.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Count the exact number of rows produced by STUDENTS CROSS JOIN DEPARTMENTS.",
        hint: "Use COUNT(*) on the CROSS JOIN.",
        solutionSql: `SELECT COUNT(*) AS total_pairs
FROM STUDENTS
CROSS JOIN DEPARTMENTS;`,
        solutionExplanation: "6 students x 4 departments = 24 pairs.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find all unique pairs of different students living in the same city using a CROSS JOIN + WHERE filter.",
        hint: "Use s1.city = s2.city AND s1.student_id < s2.student_id.",
        solutionSql: `SELECT s1.student_name AS student_1, s2.student_name AS student_2, s1.city
FROM STUDENTS AS s1
CROSS JOIN STUDENTS AS s2
WHERE s1.city = s2.city
  AND s1.student_id < s2.student_id;`,
        solutionExplanation: "Finds ('Aarav Nair', 'Elena Cruz', 'Bengaluru') once without self-pairs or reverse duplicates.",
      },
    ],
    prerequisiteTopicIds: ["ch-09-inner-join"],
    relatedTopicIds: ["ch-09-self-join"],
  },
  {
    topicId: "ch-09-self-join",
    title: "SELF JOIN",
    simpleDefinition:
      "A SELF JOIN joins a table to itself using two distinct table aliases so rows within the same table can be compared or linked hierarchically.",
    analogy:
      "An employee directory where each employee lists a 'Manager ID' that points to another employee inside that very same directory.",
    whyItMatters:
      "Org charts, faculty mentorship chains, category trees, and row-to-row comparisons within one table all depend on SELF JOINs.",
    explanation:
      "`SELF JOIN` is not a separate SQL keyword—it simply uses `INNER JOIN` or `LEFT JOIN` where both sides reference the same table under different aliases (e.g., `FACULTY AS f` and `FACULTY AS m`). Without distinct aliases, SQL cannot tell which copy's columns you mean.",
    howItWorks:
      "The DBMS treats the two aliases as two independent logical inputs, matching `f.mentor_id = m.faculty_id` just like any foreign-key join.",
    whenToUse: [
      "Querying hierarchies (employee -> manager, faculty -> mentor).",
      "Comparing rows within the same table (e.g., students from the same city).",
    ],
    terminology: [
      {
        term: "Adjacency List",
        definition: "Table storing a self-referencing parent_id / mentor_id foreign key.",
      },
    ],
    relatedConcepts: ["INNER JOIN", "LEFT JOIN", "Recursive CTEs"],
    generalSyntax: `SELECT child.col, parent.col
FROM table_name AS child
LEFT JOIN table_name AS parent
  ON child.parent_id = parent.id;`,
    syntaxComponents: [
      {
        token: "AS child / AS parent",
        required: true,
        explanation: "Mandatory distinct aliases separating the two logical roles of the same table.",
      },
    ],
    universityTableIds: ["FACULTY", "STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Display each faculty member and their mentor's name",
        problemStatement:
          "List every faculty member alongside their mentor's name, keeping top mentors with NULL.",
        inputTables: ["FACULTY"],
        sqlQuery: `SELECT f.faculty_name AS faculty,
       m.faculty_name AS mentor
FROM FACULTY AS f
LEFT JOIN FACULTY AS m
  ON f.mentor_id = m.faculty_id
ORDER BY f.faculty_id;`,
        queryExplanation:
          "f plays the mentee role and m plays the mentor role; LEFT JOIN keeps Dr. Meera Rao (mentor_id NULL).",
        expectedOutput: {
          columns: ["faculty", "mentor"],
          rows: [
            ["Dr. Meera Rao", null],
            ["Prof. Arjun Sen", "Dr. Meera Rao"],
            ["Dr. Clara Kim", "Dr. Meera Rao"],
            ["Prof. Vikram Das", "Prof. Arjun Sen"],
          ],
        },
        outputExplanation: "Resolves numeric mentor_id values into human-readable mentor names.",
      },
      {
        level: "Intermediate",
        title: "Find pairs of students sharing the same city",
        problemStatement:
          "Identify pairs of distinct students who live in the same city.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT s1.student_name AS student_a,
       s2.student_name AS student_b,
       s1.city
FROM STUDENTS AS s1
INNER JOIN STUDENTS AS s2
  ON s1.city = s2.city
 AND s1.student_id < s2.student_id;`,
        queryExplanation:
          "s1.student_id < s2.student_id prevents pairing Aarav with Aarav and eliminates reversed duplicate (Elena, Aarav).",
        expectedOutput: {
          columns: ["student_a", "student_b", "city"],
          rows: [["Aarav Nair", "Elena Cruz", "Bengaluru"]],
        },
        outputExplanation: "Cleanly identifies the sole city pair in Bengaluru.",
      },
    ],
    executionSteps: [
      "Create two logical table references using distinct aliases (f and m).",
      "Match child foreign key (f.mentor_id) to parent primary key (m.faculty_id).",
      "Project columns clearly aliased for each role.",
    ],
    commonMistakes: [
      {
        title: "Omitting table aliases or omitting < to prevent self-pairs",
        incorrectSql: `SELECT faculty_name, faculty_name FROM FACULTY JOIN FACULTY ON mentor_id = faculty_id;`,
        whyItOccurs:
          "Duplicate table names without aliases are illegal because every column reference is ambiguous.",
        correctedSql: `SELECT f.faculty_name, m.faculty_name AS mentor_name
FROM FACULTY AS f
LEFT JOIN FACULTY AS m ON f.mentor_id = m.faculty_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Use an INNER SELF JOIN on FACULTY to show only faculty members who have a mentor, along with their mentor's name.",
        hint: "Replace LEFT JOIN with INNER JOIN.",
        solutionSql: `SELECT f.faculty_name, m.faculty_name AS mentor_name
FROM FACULTY AS f
INNER JOIN FACULTY AS m
  ON f.mentor_id = m.faculty_id;`,
        solutionExplanation: "Excludes Dr. Meera Rao and returns the 3 mentored instructors.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find pairs of distinct students who share the same age.",
        hint: "Use s1.age = s2.age AND s1.student_id < s2.student_id.",
        solutionSql: `SELECT s1.student_name, s2.student_name, s1.age
FROM STUDENTS AS s1
INNER JOIN STUDENTS AS s2
  ON s1.age = s2.age AND s1.student_id < s2.student_id;`,
        solutionExplanation: "Finds (Aarav, Elena, 20) and (Maya, Kabir, 21).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find faculty members who have a mentor from a DIFFERENT department than their own.",
        hint: "Check f.department_id <> m.department_id.",
        solutionSql: `SELECT f.faculty_name, f.department_id AS my_dept,
       m.faculty_name AS mentor_name, m.department_id AS mentor_dept
FROM FACULTY AS f
INNER JOIN FACULTY AS m
  ON f.mentor_id = m.faculty_id
WHERE f.department_id <> m.department_id;`,
        solutionExplanation: "Finds Dr. Clara Kim (dept 2, mentored by Dr. Meera Rao in dept 1) and Prof. Vikram Das (dept 3, mentored by Prof. Arjun Sen in dept 1).",
      },
    ],
    prerequisiteTopicIds: ["ch-09-left-join"],
    relatedTopicIds: ["ch-13-recursive-ctes"],
  },
];

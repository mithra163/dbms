import type { LessonContent } from "@/types/lesson";

export const CHAPTER_08_LESSONS: LessonContent[] = [
  {
    topicId: "ch-08-group-by",
    title: "GROUP BY",
    simpleDefinition:
      "GROUP BY partitions rows sharing identical values in one or more columns into summary groups so aggregate functions run once per group.",
    analogy:
      "Sorting a stack of student exam cards into separate piles by Department, then calculating the count and average score of each pile.",
    whyItMatters:
      "Without GROUP BY, aggregate functions collapse an entire table into a single row; GROUP BY unlocks per-category, per-department, and per-course analytics.",
    explanation:
      "When a `SELECT` query includes `GROUP BY col`, SQL creates one group for each distinct value (or combination of values) of the grouping column(s). Every column in `SELECT` must either appear inside the `GROUP BY` clause or be wrapped inside an aggregate function (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`).",
    howItWorks:
      "After `FROM` and `WHERE`, the engine hashes or sorts rows by the `GROUP BY` key(s), assigns each row to its bucket, and computes aggregate functions across each bucket independently.",
    whenToUse: [
      "Per-department counts, average marks per city, or enrollments per course.",
      "Any query pairing category columns with aggregate metrics.",
    ],
    terminology: [
      {
        term: "Grouping Key",
        definition: "Column(s) whose distinct values define the buckets produced by GROUP BY.",
      },
    ],
    relatedConcepts: ["HAVING", "WHERE vs HAVING", "Aggregate Functions"],
    generalSyntax: `SELECT group_col, AGG_FUNC(target_col)
FROM table_name
[WHERE row_filter]
GROUP BY group_col;`,
    syntaxComponents: [
      {
        token: "GROUP BY group_col",
        required: true,
        explanation: "Defines the column(s) used to form aggregate groups.",
      },
      {
        token: "AGG_FUNC(target_col)",
        required: true,
        explanation: "Aggregate evaluated once per distinct group.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Count students and average marks per department",
        problemStatement:
          "Show each department_id alongside its student count and average marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id,
       COUNT(*) AS student_count,
       AVG(marks) AS avg_marks
FROM STUDENTS
GROUP BY department_id
ORDER BY department_id;`,
        queryExplanation:
          "Forms 3 groups (departments 1, 2, 3) and computes COUNT(*) and AVG(marks) per group.",
        expectedOutput: {
          columns: ["department_id", "student_count", "avg_marks"],
          rows: [
            [1, 3, 84.0],
            [2, 2, 91.5],
            [3, 1, 68.0],
          ],
        },
        outputExplanation:
          "Dept 1 has 3 students (101, 103, 106) and average (92+76)/2 = 84.0.",
      },
      {
        level: "Intermediate",
        title: "Group joined tables by department name",
        problemStatement:
          "Display department_name (including Mathematics with 0) and student count.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `SELECT d.department_name, COUNT(s.student_id) AS student_count
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s
  ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name
ORDER BY d.department_id;`,
        queryExplanation:
          "Uses COUNT(s.student_id) so Mathematics (NULL s.student_id) counts as 0 instead of 1.",
        expectedOutput: {
          columns: ["department_name", "student_count"],
          rows: [
            ["Computer Science", 3],
            ["Data Science", 2],
            ["Electronics", 1],
            ["Mathematics", 0],
          ],
        },
        outputExplanation:
          "Including both d.department_id and d.department_name in GROUP BY satisfies strict SQL mode.",
      },
    ],
    executionSteps: [
      "Read and join tables in FROM.",
      "Filter individual rows with WHERE.",
      "Partition remaining rows into buckets by GROUP BY key.",
      "Compute aggregate functions per bucket and project results.",
    ],
    commonMistakes: [
      {
        title: "Selecting a column not in GROUP BY and not aggregated",
        incorrectSql: `SELECT department_id, student_name, COUNT(*) FROM STUDENTS GROUP BY department_id;`,
        whyItOccurs:
          "Each department has multiple student names, so student_name has no single value per group.",
        correctedSql: `SELECT department_id, COUNT(*) AS student_count FROM STUDENTS GROUP BY department_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Count how many courses exist per credit value (3 vs 4 credits) in COURSES.",
        hint: "Group COURSES by credits.",
        solutionSql: `SELECT credits, COUNT(*) AS course_count
FROM COURSES
GROUP BY credits
ORDER BY credits;`,
        solutionExplanation: "Returns 3 credits (2 courses) and 4 credits (3 courses).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Count how many enrollments each student_id has in ENROLLMENTS.",
        hint: "Group ENROLLMENTS by student_id.",
        solutionSql: `SELECT student_id, COUNT(*) AS enrollment_count
FROM ENROLLMENTS
GROUP BY student_id
ORDER BY student_id;`,
        solutionExplanation: "101->2, 102->1, 103->1, 104->2.",
      },
      {
        difficulty: "Challenge",
        prompt: "Calculate each student's total enrolled credits (only for enrolled students) with student_name.",
        hint: "Join STUDENTS -> ENROLLMENTS -> COURSES and group by s.student_id, s.student_name.",
        solutionSql: `SELECT s.student_name, SUM(c.credits) AS total_credits
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id
GROUP BY s.student_id, s.student_name
ORDER BY total_credits DESC, s.student_name ASC;`,
        solutionExplanation: "Aarav (7), Elena (8: CS101 4 + DS105 4), Maya (4), Rohan (4).",
      },
    ],
    prerequisiteTopicIds: ["ch-07-count"],
    relatedTopicIds: ["ch-08-having", "ch-08-where-vs-having"],
  },
  {
    topicId: "ch-08-having",
    title: "HAVING",
    simpleDefinition:
      "HAVING filters entire grouped buckets AFTER GROUP BY and aggregate functions have been computed.",
    analogy:
      "After grouping students into department piles and counting each pile, keeping only piles that have at least 2 students.",
    whyItMatters:
      "Because `WHERE` runs before grouping, you cannot write `WHERE COUNT(*) >= 2`; HAVING exists specifically to filter on aggregate outcomes.",
    explanation:
      "`HAVING` accepts boolean predicates referencing aggregate functions (`COUNT(*)`, `AVG(marks)`, `SUM(credits)`) or grouping columns. Any group whose `HAVING` predicate evaluates to `FALSE` or `UNKNOWN` is discarded before `SELECT` projects the surviving groups.",
    howItWorks:
      "Following `GROUP BY` aggregation, the DBMS tests the `HAVING` condition once per group and keeps only qualifying groups.",
    whenToUse: [
      "Finding categories with at least N items (`HAVING COUNT(*) >= 2`).",
      "Finding departments whose average score exceeds a threshold (`HAVING AVG(marks) > 85`).",
    ],
    terminology: [
      {
        term: "Group Predicate",
        definition: "Condition evaluated once per aggregated group rather than per raw row.",
      },
    ],
    relatedConcepts: ["GROUP BY", "WHERE vs HAVING", "Aggregate Functions"],
    generalSyntax: `SELECT group_col, AGG_FUNC(col)
FROM table_name
[WHERE row_filter]
GROUP BY group_col
HAVING group_condition;`,
    syntaxComponents: [
      {
        token: "HAVING group_condition",
        required: true,
        explanation: "Boolean filter evaluated over aggregated group metrics.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Departments with at least 2 students",
        problemStatement: "Find department_ids that contain 2 or more students.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, COUNT(*) AS student_count
FROM STUDENTS
GROUP BY department_id
HAVING COUNT(*) >= 2
ORDER BY department_id;`,
        queryExplanation:
          "Groups all 6 students by department_id, then discards department 3 (count 1).",
        expectedOutput: {
          columns: ["department_id", "student_count"],
          rows: [
            [1, 3],
            [2, 2],
          ],
        },
        outputExplanation: "Departments 1 (3 students) and 2 (2 students) qualify.",
      },
      {
        level: "Intermediate",
        title: "Students taking more than one course",
        problemStatement: "Find students enrolled in at least 2 courses.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT s.student_name, COUNT(e.enrollment_id) AS course_count
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id
GROUP BY s.student_id, s.student_name
HAVING COUNT(e.enrollment_id) >= 2;`,
        queryExplanation: "Counts enrollments per student and keeps groups with >= 2.",
        expectedOutput: {
          columns: ["student_name", "course_count"],
          rows: [
            ["Aarav Nair", 2],
            ["Elena Cruz", 2],
          ],
        },
        outputExplanation: "Only Aarav Nair and Elena Cruz are enrolled in 2 courses.",
      },
    ],
    executionSteps: [
      "Form buckets using GROUP BY.",
      "Evaluate aggregate functions for each bucket.",
      "Apply HAVING to discard non-qualifying buckets.",
      "Project surviving groups in SELECT.",
    ],
    commonMistakes: [
      {
        title: "Using WHERE instead of HAVING for aggregate conditions",
        incorrectSql: `SELECT department_id, AVG(marks) FROM STUDENTS WHERE AVG(marks) > 85 GROUP BY department_id;`,
        whyItOccurs:
          "Aggregates do not exist during the WHERE row-filtering phase.",
        correctedSql: `SELECT department_id, AVG(marks) AS avg_marks
FROM STUDENTS
GROUP BY department_id
HAVING AVG(marks) > 85;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find cities in STUDENTS that appear more than once.",
        hint: "Group by city and use HAVING COUNT(*) > 1.",
        solutionSql: `SELECT city, COUNT(*) AS student_count
FROM STUDENTS
GROUP BY city
HAVING COUNT(*) > 1;`,
        solutionExplanation: "Returns Bengaluru (count 2).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find departments in STUDENTS whose average marks exceed 85.",
        hint: "Group by department_id and filter HAVING AVG(marks) > 85.",
        solutionSql: `SELECT department_id, AVG(marks) AS avg_marks
FROM STUDENTS
GROUP BY department_id
HAVING AVG(marks) > 85;`,
        solutionExplanation: "Returns department 2 (avg 91.5).",
      },
      {
        difficulty: "Challenge",
        prompt: "List course_ids in ENROLLMENTS that have at least 2 'A' grades.",
        hint: "Filter grade = 'A' in WHERE first, then GROUP BY course_id HAVING COUNT(*) >= 2.",
        solutionSql: `SELECT course_id, COUNT(*) AS a_count
FROM ENROLLMENTS
WHERE grade = 'A'
GROUP BY course_id
HAVING COUNT(*) >= 2;`,
        solutionExplanation: "CS101 has two 'A' grades (students 101 and 104).",
      },
    ],
    prerequisiteTopicIds: ["ch-08-group-by"],
    relatedTopicIds: ["ch-08-where-vs-having"],
  },
  {
    topicId: "ch-08-where-vs-having",
    title: "WHERE vs HAVING",
    simpleDefinition:
      "WHERE filters individual rows BEFORE grouping; HAVING filters aggregated groups AFTER GROUP BY.",
    analogy:
      "WHERE inspects each student individually before sorting them into department rooms; HAVING inspects each full room after the students are grouped.",
    whyItMatters:
      "Putting row filters in WHERE instead of HAVING speeds up queries (fewer rows enter grouping) and avoids subtle logical bugs where non-qualifying rows skew group averages.",
    explanation:
      "SQL can use `WHERE` and `HAVING` together in the same query, and each plays a distinct role: `WHERE` eliminates irrelevant individual rows (e.g., `WHERE age >= 21` or `WHERE grade = 'A'`) *before* `COUNT`/`AVG`/`SUM` run. `GROUP BY` then aggregates the remaining rows. Finally, `HAVING` eliminates groups based on aggregate results (e.g., `HAVING AVG(marks) >= 80`).",
    howItWorks:
      "Logical pipeline order: `FROM` -> `WHERE` (row filter) -> `GROUP BY` (group formation) -> `HAVING` (group filter) -> `SELECT` -> `ORDER BY`.",
    whenToUse: [
      "Always place row-level column conditions in `WHERE`.",
      "Use `HAVING` strictly for conditions involving aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`).",
    ],
    terminology: [
      {
        term: "Pre-Aggregation Filter",
        definition: "WHERE—reduces raw rows before buckets are constructed.",
      },
      {
        term: "Post-Aggregation Filter",
        definition: "HAVING—prunes entire buckets after aggregates are calculated.",
      },
    ],
    relatedConcepts: ["WHERE", "GROUP BY", "HAVING"],
    generalSyntax: `SELECT group_col, COUNT(*), AVG(metric_col)
FROM table_name
WHERE row_level_condition      -- runs BEFORE GROUP BY
GROUP BY group_col
HAVING group_level_condition;  -- runs AFTER GROUP BY`,
    syntaxComponents: [
      {
        token: "WHERE row_level_condition",
        required: false,
        explanation: "Discards individual rows before aggregates are calculated.",
      },
      {
        token: "HAVING group_level_condition",
        required: false,
        explanation: "Discards aggregated groups based on aggregate metrics.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Combine WHERE and HAVING cleanly",
        problemStatement:
          "Among students aged 21 or younger, find departments whose average marks are at least 85.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, AVG(marks) AS avg_marks
FROM STUDENTS
WHERE age <= 21
GROUP BY department_id
HAVING AVG(marks) >= 85
ORDER BY department_id;`,
        queryExplanation:
          "WHERE removes Rohan (22) and Nora (23) first; then GROUP BY averages the remaining rows per department; HAVING keeps groups >= 85.",
        expectedOutput: {
          columns: ["department_id", "avg_marks"],
          rows: [
            [1, 92.0],
            [2, 91.5],
          ],
        },
        outputExplanation:
          "Because Rohan (76, age 22) was filtered out in WHERE, department 1's average becomes 92.0 (Aarav alone) and passes HAVING!",
      },
      {
        level: "Intermediate",
        title: "Why filtering row attributes in HAVING instead of WHERE is slower or invalid",
        problemStatement:
          "Count students per department excluding Kabir (student_id = 105), keeping departments with >= 2 students.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, COUNT(*) AS total_students
FROM STUDENTS
WHERE student_id <> 105
GROUP BY department_id
HAVING COUNT(*) >= 2;`,
        queryExplanation:
          "student_id <> 105 belongs in WHERE (individual row attribute), while COUNT(*) >= 2 belongs in HAVING.",
        expectedOutput: {
          columns: ["department_id", "total_students"],
          rows: [
            [1, 3],
            [2, 2],
          ],
        },
        outputExplanation: "Returns departments 1 and 2 cleanly.",
      },
    ],
    executionSteps: [
      "FROM STUDENTS loads all 6 rows.",
      "WHERE filters individual rows before grouping.",
      "GROUP BY groups surviving rows and computes aggregates.",
      "HAVING filters aggregated groups before SELECT outputs them.",
    ],
    commonMistakes: [
      {
        title: "Putting non-aggregated row filters inside HAVING",
        incorrectSql: `SELECT department_id, COUNT(*) FROM STUDENTS GROUP BY department_id HAVING city = 'Bengaluru';`,
        whyItOccurs:
          "city is not in GROUP BY and not aggregated, so HAVING cannot test individual row cities.",
        correctedSql: `SELECT department_id, COUNT(*) AS bengaluru_count
FROM STUDENTS
WHERE city = 'Bengaluru'
GROUP BY department_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Using WHERE and GROUP BY, count how many students with marks >= 80 belong to each department.",
        hint: "Put marks >= 80 in WHERE, then GROUP BY department_id.",
        solutionSql: `SELECT department_id, COUNT(*) AS high_scorers
FROM STUDENTS
WHERE marks >= 80
GROUP BY department_id;`,
        solutionExplanation: "Returns dept 1 (1) and dept 2 (2).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Among courses with 4 credits, find departments offering more than 1 such course.",
        hint: "Filter credits = 4 in WHERE, group by department_id, filter COUNT(*) > 1 in HAVING.",
        solutionSql: `SELECT department_id, COUNT(*) AS four_credit_courses
FROM COURSES
WHERE credits = 4
GROUP BY department_id
HAVING COUNT(*) > 1;`,
        solutionExplanation: "Returns 0 rows because each department offers at most one 4-credit course.",
      },
      {
        difficulty: "Challenge",
        prompt: "Among students with non-null marks, find departments having at least 2 graded students and an average above 80.",
        hint: "WHERE marks IS NOT NULL, GROUP BY department_id, HAVING COUNT(*) >= 2 AND AVG(marks) > 80.",
        solutionSql: `SELECT department_id, COUNT(*) AS graded_count, AVG(marks) AS avg_marks
FROM STUDENTS
WHERE marks IS NOT NULL
GROUP BY department_id
HAVING COUNT(*) >= 2 AND AVG(marks) > 80;`,
        solutionExplanation: "Returns department 1 (2 graded, avg 84.0) and department 2 (2 graded, avg 91.5).",
      },
    ],
    prerequisiteTopicIds: ["ch-08-having"],
    relatedTopicIds: ["ch-05-where", "ch-08-group-by"],
  },
];

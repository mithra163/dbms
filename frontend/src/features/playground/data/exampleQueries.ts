import type { ExampleQueryCategory, ExampleQueryItem } from "@/types/playground";

export const EXAMPLE_CATEGORIES: ExampleQueryCategory[] = [
  "Basic SELECT",
  "Filtering",
  "Sorting",
  "Aggregation",
  "GROUP BY and HAVING",
  "Joins",
  "Subqueries",
  "Constraints",
  "Set operations",
  "Views",
  "CTEs",
  "Window functions",
  "Transactions",
  "DDL and DML",
];

export const PLAYGROUND_EXAMPLES: ExampleQueryItem[] = [
  {
    id: "ex-basic-select",
    category: "Basic SELECT",
    title: "All Students Projection",
    description: "Select student names, ages, marks, and cities from STUDENTS.",
    sql: `SELECT student_id, student_name, marks, city
FROM STUDENTS;`,
    relatedTopicId: "ch-04-select",
  },
  {
    id: "ex-distinct-cities",
    category: "Basic SELECT",
    title: "Unique Cities (DISTINCT)",
    description: "Eliminate duplicate city entries across STUDENTS.",
    sql: `SELECT DISTINCT city
FROM STUDENTS;`,
    relatedTopicId: "ch-04-distinct",
  },
  {
    id: "ex-where-filter",
    category: "Filtering",
    title: "Marks >= 85 with WHERE",
    description: "Filter high-scoring students while safely ignoring NULL marks.",
    sql: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE marks >= 85;`,
    relatedTopicId: "ch-05-where",
  },
  {
    id: "ex-is-null",
    category: "Filtering",
    title: "Missing Marks (IS NULL)",
    description: "Locate students whose exam marks have not been recorded yet.",
    sql: `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE marks IS NULL;`,
    relatedTopicId: "ch-05-is-null",
  },
  {
    id: "ex-sort-limit",
    category: "Sorting",
    title: "Top 3 Graded Students",
    description: "Sort marks descending and keep the top 3 rows with LIMIT.",
    sql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks DESC
LIMIT 3;`,
    relatedTopicId: "ch-06-limit",
  },
  {
    id: "ex-aggregates",
    category: "Aggregation",
    title: "COUNT, SUM, AVG, MIN, MAX",
    description: "Compare COUNT(*) vs COUNT(marks) alongside score summary metrics.",
    sql: `SELECT COUNT(*) AS total_students,
       COUNT(marks) AS graded_students,
       ROUND(AVG(marks), 2) AS avg_marks,
       MIN(marks) AS min_marks,
       MAX(marks) AS max_marks
FROM STUDENTS;`,
    relatedTopicId: "ch-07-avg",
  },
  {
    id: "ex-group-having",
    category: "GROUP BY and HAVING",
    title: "Departments With >= 2 Students",
    description: "Group students by department and filter groups using HAVING.",
    sql: `SELECT department_id,
       COUNT(*) AS student_count,
       ROUND(AVG(marks), 1) AS avg_marks
FROM STUDENTS
GROUP BY department_id
HAVING COUNT(*) >= 2
ORDER BY department_id;`,
    relatedTopicId: "ch-08-having",
  },
  {
    id: "ex-inner-join",
    category: "Joins",
    title: "Students & Departments (INNER JOIN)",
    description: "Combine STUDENTS with DEPARTMENTS using department_id.",
    sql: `SELECT s.student_id, s.student_name, d.department_name, s.marks
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id
ORDER BY s.student_id;`,
    relatedTopicId: "ch-09-inner-join",
  },
  {
    id: "ex-left-join",
    category: "Joins",
    title: "All Departments Including Empty (LEFT JOIN)",
    description: "Keep Mathematics (0 students) visible with LEFT JOIN.",
    sql: `SELECT d.department_name, COUNT(s.student_id) AS student_count
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s
  ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name
ORDER BY d.department_id;`,
    relatedTopicId: "ch-09-left-join",
  },
  {
    id: "ex-subquery",
    category: "Subqueries",
    title: "Above-Average Scorers (Subquery)",
    description: "Compare each student's marks against the dynamically computed average.",
    sql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks > (SELECT AVG(marks) FROM STUDENTS)
ORDER BY marks DESC;`,
    relatedTopicId: "ch-10-single-row",
  },
  {
    id: "ex-constraint-test",
    category: "Constraints",
    title: "Foreign Key Constraint Check",
    description: "Observe SQLite rejecting an invalid department_id (999) via FK.",
    sql: `INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)
VALUES (107, 'Test Student', 999, 20, 85, 'Pune');`,
    relatedTopicId: "ch-11-foreign-key",
  },
  {
    id: "ex-set-except",
    category: "Set operations",
    title: "Unenrolled Students (EXCEPT)",
    description: "Subtract enrolled student_ids from all student_ids.",
    sql: `SELECT student_id FROM STUDENTS
EXCEPT
SELECT student_id FROM ENROLLMENTS
ORDER BY student_id;`,
    relatedTopicId: "ch-12-except",
  },
  {
    id: "ex-create-view",
    category: "Views",
    title: "Create Directory View",
    description: "Create a reusable view joining STUDENTS and DEPARTMENTS.",
    sql: `CREATE VIEW IF NOT EXISTS v_student_directory AS
SELECT s.student_id, s.student_name, d.department_name, s.marks
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id;`,
    relatedTopicId: "ch-13-views",
  },
  {
    id: "ex-cte",
    category: "CTEs",
    title: "Department Benchmarks via CTE",
    description: "Use a WITH block to find students scoring above their own department average.",
    sql: `WITH dept_avg AS (
  SELECT department_id, ROUND(AVG(marks), 1) AS avg_marks
  FROM STUDENTS
  GROUP BY department_id
)
SELECT s.student_name, s.department_id, s.marks, da.avg_marks
FROM STUDENTS AS s
INNER JOIN dept_avg AS da ON s.department_id = da.department_id
WHERE s.marks > da.avg_marks;`,
    relatedTopicId: "ch-13-ctes",
  },
  {
    id: "ex-window-rank",
    category: "Window functions",
    title: "DENSE_RANK & LAG Over Marks",
    description: "Rank graded students and compute the gap behind the higher neighbor.",
    sql: `SELECT student_name,
       marks,
       DENSE_RANK() OVER (ORDER BY marks DESC) AS rank_pos,
       LAG(marks) OVER (ORDER BY marks DESC) - marks AS gap_to_above
FROM STUDENTS
WHERE marks IS NOT NULL;`,
    relatedTopicId: "ch-13-dense-rank",
  },
  {
    id: "ex-tx-begin",
    category: "Transactions",
    title: "Begin Explicit Transaction",
    description: "Open a transaction (run UPDATE then COMMIT or ROLLBACK next).",
    sql: `BEGIN TRANSACTION;`,
    relatedTopicId: "ch-14-begin",
  },
  {
    id: "ex-ddl-create",
    category: "DDL and DML",
    title: "Create New CLUBS Table",
    description: "Create a custom table and watch Database Explorer update automatically.",
    sql: `CREATE TABLE CLUBS (
  club_id INT PRIMARY KEY,
  club_name VARCHAR(50) NOT NULL UNIQUE,
  lead_student_id INT REFERENCES STUDENTS(student_id)
);`,
    relatedTopicId: "ch-02-create-table",
  },
];

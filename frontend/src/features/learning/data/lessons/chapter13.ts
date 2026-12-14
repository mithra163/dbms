import type { LessonContent } from "@/types/lesson";

export const CHAPTER_13_LESSONS: LessonContent[] = [
  {
    topicId: "ch-13-views",
    title: "Views",
    simpleDefinition:
      "A View is a named, saved SELECT query stored in the database catalog that you can query just like a virtual table.",
    analogy:
      "A saved custom window looking onto live tables—you don't duplicate the underlying furniture, you just get a clean, pre-filtered perspective.",
    whyItMatters:
      "Encapsulates complex multi-table joins into simple names and hides sensitive columns from downstream consumers.",
    explanation:
      "A standard `VIEW` stores no rows on disk—every time you query `SELECT * FROM view_name`, the DBMS runs the underlying `SELECT` definition against the latest live table data. Views simplify repeated reporting queries, present stable interfaces when schemas evolve, and restrict column/row visibility.",
    howItWorks:
      "The DBMS saves the parsed `SELECT` query in the catalog. When queried, the optimizer merges the view definition into the caller's query.",
    whenToUse: [
      "Simplifying repeated 3- or 4-table joins (e.g. `v_student_transcripts`).",
      "Exposing only non-sensitive student fields to reporting tools.",
    ],
    terminology: [
      {
        term: "Virtual Table",
        definition: "A queryable relation whose rows are computed dynamically from base tables rather than stored separately.",
      },
    ],
    relatedConcepts: ["Common Table Expressions (CTEs)", "SELECT", "CREATE TABLE"],
    generalSyntax: `CREATE VIEW view_name AS
SELECT column_list
FROM table_name
WHERE condition;`,
    syntaxComponents: [
      {
        token: "CREATE VIEW view_name AS",
        required: true,
        explanation: "Registers a reusable named query in the database schema.",
      },
      {
        token: "SELECT ...",
        required: true,
        explanation: "The defining query executed whenever the view is read.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Create a student directory view with department names",
        problemStatement:
          "Save a reusable view combining student details with their department name.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `CREATE VIEW v_student_directory AS
SELECT s.student_id, s.student_name, d.department_name, s.city
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;

SELECT student_id, student_name, department_name
FROM v_student_directory
WHERE city = 'Bengaluru';`,
        queryExplanation:
          "Callers filter the view cleanly without rewriting the JOIN every time.",
        expectedOutput: {
          columns: ["student_id", "student_name", "department_name"],
          rows: [
            [101, "Aarav Nair", "Computer Science"],
            [104, "Elena Cruz", "Data Science"],
          ],
        },
        outputExplanation: "Returns Aarav Nair and Elena Cruz dynamically from live base tables.",
      },
      {
        level: "Intermediate",
        title: "Department analytics view",
        problemStatement: "Create a view summarizing graded averages per department.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `CREATE VIEW v_dept_summary AS
SELECT d.department_name, COUNT(s.student_id) AS students, AVG(s.marks) AS avg_marks
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name;`,
        queryExplanation: "Exposes clean pre-aggregated department metrics.",
        expectedOutput: {
          columns: ["department_name", "students", "avg_marks"],
          rows: [
            ["Computer Science", 3, 84.0],
            ["Data Science", 2, 91.5],
            ["Electronics", 1, 68.0],
            ["Mathematics", 0, null],
          ],
        },
        outputExplanation: "Querying v_dept_summary always reflects current STUDENTS rows.",
      },
    ],
    executionSteps: [
      "Store view SELECT definition in catalog via CREATE VIEW.",
      "On SELECT FROM view_name, expand the view's query tree.",
      "Merge outer WHERE/ORDER BY and execute against base tables.",
    ],
    commonMistakes: [
      {
        title: "Assuming a standard View caches data for speed",
        incorrectSql: `-- Creating a complex View expecting it to skip base table joins`,
        whyItOccurs:
          "Standard views re-run the underlying query every time; caching requires a Materialized View or Indexes.",
        correctedSql: `-- Use Indexes on join/filter keys (or Materialized Views where supported) for query speed.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Create a view v_cs_students showing student_id, student_name, and marks for department_id = 1.",
        hint: "Use CREATE VIEW v_cs_students AS SELECT ... WHERE department_id = 1;",
        solutionSql: `CREATE VIEW v_cs_students AS
SELECT student_id, student_name, marks
FROM STUDENTS
WHERE department_id = 1;`,
        solutionExplanation: "Encapsulates Computer Science filtering into a clean view.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Create a view v_graded_honors for students with marks >= 85 and query it sorted by marks DESC.",
        hint: "Define the view without ORDER BY, then sort when querying the view.",
        solutionSql: `CREATE VIEW v_graded_honors AS
SELECT student_id, student_name, marks
FROM STUDENTS
WHERE marks >= 85;

SELECT * FROM v_graded_honors ORDER BY marks DESC;`,
        solutionExplanation: "Returns Elena (95), Aarav (92), and Maya (88).",
      },
      {
        difficulty: "Challenge",
        prompt: "Create a view v_enrollments_detail joining STUDENTS, ENROLLMENTS, and COURSES, then query all 'A' grades from it.",
        hint: "Project student_name, course_name, grade in the view.",
        solutionSql: `CREATE VIEW v_enrollments_detail AS
SELECT s.student_name, c.course_name, e.grade
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id;

SELECT student_name, course_name
FROM v_enrollments_detail
WHERE grade = 'A';`,
        solutionExplanation: "Hides the 3-table join behind a simple single-table SELECT.",
      },
    ],
    prerequisiteTopicIds: ["ch-09-inner-join", "ch-08-group-by"],
    relatedTopicIds: ["ch-13-ctes", "ch-13-indexes"],
  },
  {
    topicId: "ch-13-indexes",
    title: "Indexes",
    simpleDefinition:
      "An Index is a sorted lookup structure (typically a B-tree) built on one or more columns so the database can locate matching rows without scanning the entire table.",
    analogy:
      "The alphabetical index at the back of a textbook: instead of flipping through all 800 pages to find 'Normalization', you jump straight to page 412.",
    whyItMatters:
      "Without indexes, queries on million-row tables degrade into slow full-table scans; with thoughtful indexes, lookups take milliseconds—at a small cost to writes and disk.",
    explanation:
      "When you run `CREATE INDEX idx_students_dept ON STUDENTS(department_id)`, the DBMS builds a balanced tree mapping each `department_id` to its row locations. While indexes dramatically speed up `WHERE`, `JOIN ON`, and `ORDER BY`, every `INSERT`, `UPDATE`, and `DELETE` must update those indexes—so index selectively on high-use filter/join keys rather than every column.",
    howItWorks:
      "The query planner checks table statistics and available indexes; if selective enough, it performs an `INDEX SEEK` / `INDEX RANGE SCAN` instead of a full `TABLE SCAN`.",
    whenToUse: [
      "Foreign-key columns (`STUDENTS(department_id)`, `ENROLLMENTS(student_id)`).",
      "Columns frequently filtered (`WHERE city = ...`) or sorted (`ORDER BY marks`).",
    ],
    terminology: [
      {
        term: "B-Tree Index",
        definition: "Balanced tree structure keeping indexed keys sorted for O(log N) lookups and range scans.",
      },
      {
        term: "Full Table Scan",
        definition: "Reading every single page of a table sequentially because no helpful index applies.",
      },
    ],
    relatedConcepts: ["PRIMARY KEY", "UNIQUE", "LIKE"],
    generalSyntax: `CREATE [UNIQUE] INDEX index_name
ON table_name (column_1[, column_2]);`,
    syntaxComponents: [
      {
        token: "CREATE INDEX index_name",
        required: true,
        explanation: "Creates a named index structure in the schema.",
      },
      {
        token: "ON table_name (column_1)",
        required: true,
        explanation: "Target table and key column(s) to index.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Index a foreign key column for faster joins and filters",
        problemStatement: "Speed up lookups by department_id on STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `CREATE INDEX idx_students_department
ON STUDENTS (department_id);

SELECT student_id, student_name
FROM STUDENTS
WHERE department_id = 2;`,
        queryExplanation:
          "Locates department 2 rows directly via idx_students_department instead of scanning every student.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [102, "Maya Lin"],
            [104, "Elena Cruz"],
          ],
          note: "Results are identical; only physical lookup cost changes (O(log N) vs O(N)).",
        },
        outputExplanation: "Indexes accelerate execution transparently without altering query output.",
      },
      {
        level: "Intermediate",
        title: "Composite index order matters (Leftmost Prefix)",
        problemStatement:
          "Design an index on ENROLLMENTS supporting queries filtering by student_id or (student_id, course_id).",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `CREATE INDEX idx_enrollments_stu_course
ON ENROLLMENTS (student_id, course_id);`,
        queryExplanation:
          "Supports WHERE student_id = 101 AND course_id = 'CS101' as well as WHERE student_id = 101 alone.",
        expectedOutput: {
          columns: ["query_filter", "uses_composite_index"],
          rows: [
            ["WHERE student_id = 101", "YES (leftmost prefix)"],
            ["WHERE student_id = 101 AND course_id = 'CS101'", "YES (full key)"],
            ["WHERE course_id = 'CS101' alone", "NO (skips leftmost column)"],
          ],
        },
        outputExplanation: "Leftmost column order determines which queries can reuse a composite index.",
      },
    ],
    executionSteps: [
      "Build sorted B-tree entries pointing to table row IDs.",
      "On SELECT, query optimizer checks if WHERE/JOIN matches index leftmost prefix.",
      "Traverse B-tree in logarithmic steps to fetch only matching row IDs.",
    ],
    commonMistakes: [
      {
        title: "Expecting a leading-wildcard LIKE '%val' to use a standard B-tree index",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE student_name LIKE '%Nair';`,
        whyItOccurs:
          "B-trees sort from the start of the string; '%Nair' forces scanning every entry.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE student_name LIKE 'Aarav%'; -- prefix search uses B-tree`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a statement to create an index idx_students_city on STUDENTS(city).",
        hint: "Use CREATE INDEX idx_students_city ON STUDENTS (city);",
        solutionSql: `CREATE INDEX idx_students_city
ON STUDENTS (city);`,
        solutionExplanation: "Accelerates city lookups and city grouping.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Create a unique index idx_dept_name on DEPARTMENTS(department_name).",
        hint: "Use CREATE UNIQUE INDEX.",
        solutionSql: `CREATE UNIQUE INDEX idx_dept_name
ON DEPARTMENTS (department_name);`,
        solutionExplanation: "Simultaneously speeds up name lookups and enforces uniqueness.",
      },
      {
        difficulty: "Challenge",
        prompt: "Explain why wrapping an indexed column in a function (`WHERE age + 1 = 21`) defeats the index, and rewrite it cleanly.",
        hint: "Isolate the raw column on the left side of =.",
        solutionSql: `-- Rewritten so the B-tree index on age stays usable:
SELECT student_name, age
FROM STUDENTS
WHERE age = 20;`,
        solutionExplanation: "Keeping indexed columns untransformed makes expressions sargable (index-searchable).",
      },
    ],
    prerequisiteTopicIds: ["ch-05-like", "ch-11-unique"],
    relatedTopicIds: ["ch-13-views", "ch-11-primary-key"],
  },
  {
    topicId: "ch-13-ctes",
    title: "Common Table Expressions (CTEs)",
    simpleDefinition:
      "A Common Table Expression (CTE) uses the `WITH` clause to define one or more temporary named result sets scoped to a single SQL statement.",
    analogy:
      "Breaking a multi-step math proof into clearly labeled helper lemmas (`Step1`, `Step2`) before writing the final conclusion.",
    whyItMatters:
      "Replaces deeply nested subqueries with readable top-to-bottom pipelines and lets you reference the same intermediate result multiple times.",
    explanation:
      "Defined with `WITH cte_name AS (SELECT ...)`, a CTE exists only for the single query immediately following it. You can chain multiple comma-separated CTEs (`WITH step1 AS (...), step2 AS (SELECT ... FROM step1)`), making complex aggregations, rankings, and joins modular and easy to debug.",
    howItWorks:
      "The DBMS parses each CTE in order as a named logical query block, passes its output into subsequent CTEs or the main `SELECT`, and optimizes the combined plan.",
    whenToUse: [
      "Replacing 2+ levels of nested subqueries or derived tables.",
      "Pre-computing aggregations (`dept_averages`) before joining back to detail rows (`STUDENTS`).",
    ],
    terminology: [
      {
        term: "WITH Clause",
        definition: "SQL clause introducing one or more named Common Table Expressions.",
      },
    ],
    relatedConcepts: ["Nested Subqueries", "Recursive CTEs", "Views"],
    generalSyntax: `WITH cte_name AS (
  SELECT ...
)
SELECT ...
FROM cte_name;`,
    syntaxComponents: [
      {
        token: "WITH cte_name AS (...)",
        required: true,
        explanation: "Defines a temporary named query block for the statement.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Compare students to their department average using a CTE",
        problemStatement:
          "Compute each department's average marks in a CTE, then list students scoring above their department average.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `WITH dept_stats AS (
  SELECT department_id, ROUND(AVG(marks), 1) AS dept_avg
  FROM STUDENTS
  GROUP BY department_id
)
SELECT s.student_name, d.department_name, s.marks, ds.dept_avg
FROM STUDENTS AS s
INNER JOIN dept_stats AS ds ON s.department_id = ds.department_id
INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id
WHERE s.marks > ds.dept_avg
ORDER BY s.marks DESC;`,
        queryExplanation:
          "dept_stats computes averages once cleanly; the main query joins and compares.",
        expectedOutput: {
          columns: ["student_name", "department_name", "marks", "dept_avg"],
          rows: [
            ["Elena Cruz", "Data Science", 95, 91.5],
            ["Aarav Nair", "Computer Science", 92, 84.0],
          ],
        },
        outputExplanation: "Much cleaner than repeating a correlated subquery.",
      },
      {
        level: "Intermediate",
        title: "Chaining two CTEs together",
        problemStatement:
          "Count enrollments per student, then compute the average enrollments per enrolled student.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `WITH student_load AS (
  SELECT student_id, COUNT(*) AS course_count
  FROM ENROLLMENTS
  GROUP BY student_id
),
high_load AS (
  SELECT student_id, course_count
  FROM student_load
  WHERE course_count >= 2
)
SELECT s.student_name, h.course_count
FROM high_load AS h
INNER JOIN STUDENTS AS s ON h.student_id = s.student_id
ORDER BY s.student_id;`,
        queryExplanation:
          "Second CTE high_load reads directly from the first CTE student_load.",
        expectedOutput: {
          columns: ["student_name", "course_count"],
          rows: [
            ["Aarav Nair", 2],
            ["Elena Cruz", 2],
          ],
        },
        outputExplanation: "Demonstrates clean top-down pipeline composition.",
      },
    ],
    executionSteps: [
      "Evaluate CTE blocks in dependency order.",
      "Bind each CTE name inside subsequent CTEs and the main query.",
      "Execute the main query and discard temporary CTE scope when finished.",
    ],
    commonMistakes: [
      {
        title: "Repeating the WITH keyword for a second CTE",
        incorrectSql: `WITH a AS (SELECT 1) WITH b AS (SELECT 2) SELECT * FROM a, b;`,
        whyItOccurs:
          "WITH appears only ONCE at the top; subsequent CTEs are separated by commas.",
        correctedSql: `WITH a AS (SELECT 1 AS x), b AS (SELECT 2 AS y) SELECT * FROM a CROSS JOIN b;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a CTE graded_students filtering marks IS NOT NULL, then select top 3 by marks DESC.",
        hint: "WITH graded_students AS (...) SELECT ... ORDER BY marks DESC LIMIT 3;",
        solutionSql: `WITH graded_students AS (
  SELECT student_id, student_name, marks
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT student_name, marks
FROM graded_students
ORDER BY marks DESC
LIMIT 3;`,
        solutionExplanation: "Returns Elena (95), Aarav (92), and Maya (88).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Use a CTE to calculate total students per department, then join DEPARTMENTS to show department names including 0.",
        hint: "Compute GROUP BY department_id in the CTE, then LEFT JOIN DEPARTMENTS to the CTE.",
        solutionSql: `WITH counts AS (
  SELECT department_id, COUNT(*) AS total
  FROM STUDENTS
  GROUP BY department_id
)
SELECT d.department_name, COALESCE(c.total, 0) AS student_count
FROM DEPARTMENTS AS d
LEFT JOIN counts AS c ON d.department_id = c.department_id
ORDER BY d.department_id;`,
        solutionExplanation: "Shows CS: 3, DS: 2, Electronics: 1, Mathematics: 0.",
      },
      {
        difficulty: "Challenge",
        prompt: "Use a CTE to rank students using DENSE_RANK() and then filter the outer query for rank <= 2.",
        hint: "Compute DENSE_RANK() inside the CTE because window functions cannot go in WHERE.",
        solutionSql: `WITH ranked AS (
  SELECT student_name, marks,
         DENSE_RANK() OVER (ORDER BY marks DESC) AS rnk
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT student_name, marks, rnk
FROM ranked
WHERE rnk <= 2;`,
        solutionExplanation: "CTEs unlock filtering on window-function outputs cleanly.",
      },
    ],
    prerequisiteTopicIds: ["ch-10-nested"],
    relatedTopicIds: ["ch-13-recursive-ctes", "ch-13-window-functions"],
  },
  {
    topicId: "ch-13-recursive-ctes",
    title: "Recursive CTEs",
    simpleDefinition:
      "A Recursive CTE (`WITH RECURSIVE`) references itself to traverse hierarchical or graph-structured data of arbitrary depth.",
    analogy:
      "Climbing down a family tree or mentorship chain: start at the founder (Level 0), find everyone they mentor (Level 1), then everyone those people mentor (Level 2), until no more descendants remain.",
    whyItMatters:
      "Standard SELF JOINs can only reach a fixed number of hops (e.g., 1 mentor); Recursive CTEs handle trees of any depth in a single SQL query.",
    explanation:
      "A `WITH RECURSIVE` CTE always has two parts joined by `UNION ALL`: (1) the **anchor member** (base case returning initial root rows), and (2) the **recursive member** referencing the CTE itself (`JOIN cte_name ON ...`) to expand the next level. Recursion stops automatically as soon as the recursive step produces 0 new rows.",
    howItWorks:
      "Run the anchor query into a working set; repeatedly run the recursive query against the latest working set via `UNION ALL` until the working set is empty.",
    whenToUse: [
      "Walking mentorship/org hierarchies (`FACULTY.mentor_id`).",
      "Traversing category trees, bill-of-materials, or generating numeric sequences (`1..N`).",
    ],
    terminology: [
      {
        term: "Anchor Member",
        definition: "Non-recursive seed query producing the starting rows (depth = 0).",
      },
      {
        term: "Recursive Member",
        definition: "Query referencing the CTE itself to step one level deeper per iteration.",
      },
    ],
    relatedConcepts: ["Common Table Expressions (CTEs)", "SELF JOIN", "UNION ALL"],
    generalSyntax: `WITH RECURSIVE tree AS (
  -- Anchor member
  SELECT id, name, 0 AS depth FROM table_name WHERE parent_id IS NULL
  UNION ALL
  -- Recursive member
  SELECT child.id, child.name, parent.depth + 1
  FROM table_name AS child
  INNER JOIN tree AS parent ON child.parent_id = parent.id
)
SELECT * FROM tree;`,
    syntaxComponents: [
      {
        token: "WITH RECURSIVE",
        required: true,
        explanation: "Enables self-referencing inside the CTE definition.",
      },
      {
        token: "UNION ALL",
        required: true,
        explanation: "Connects anchor base case with recursive step.",
      },
    ],
    universityTableIds: ["FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Traverse the complete FACULTY mentorship hierarchy",
        problemStatement:
          "Start from root mentor Dr. Meera Rao (mentor_id IS NULL) and compute every faculty member's hierarchy depth.",
        inputTables: ["FACULTY"],
        sqlQuery: `WITH RECURSIVE mentorship_chain AS (
  SELECT faculty_id, faculty_name, mentor_id, 0 AS depth
  FROM FACULTY
  WHERE mentor_id IS NULL
  UNION ALL
  SELECT f.faculty_id, f.faculty_name, f.mentor_id, mc.depth + 1
  FROM FACULTY AS f
  INNER JOIN mentorship_chain AS mc
    ON f.mentor_id = mc.faculty_id
)
SELECT faculty_id, faculty_name, depth
FROM mentorship_chain
ORDER BY depth, faculty_id;`,
        queryExplanation:
          "Depth 0: Meera (201) -> Depth 1: Arjun (202), Clara (203) -> Depth 2: Vikram (204).",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name", "depth"],
          rows: [
            [201, "Dr. Meera Rao", 0],
            [202, "Prof. Arjun Sen", 1],
            [203, "Dr. Clara Kim", 1],
            [204, "Prof. Vikram Das", 2],
          ],
        },
        outputExplanation:
          "Reaches Prof. Vikram Das at depth 2 automatically without hardcoding two joins.",
      },
      {
        level: "Intermediate",
        title: "Generate a sequence of numbers 1 through 5",
        problemStatement:
          "Use a recursive CTE to generate integers 1..5 without a numbers table.",
        inputTables: ["FACULTY"],
        sqlQuery: `WITH RECURSIVE nums AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 5
)
SELECT n FROM nums;`,
        queryExplanation: "Stops automatically once n reaches 5 because n < 5 becomes FALSE.",
        expectedOutput: {
          columns: ["n"],
          rows: [[1], [2], [3], [4], [5]],
        },
        outputExplanation: "Produces 1, 2, 3, 4, 5 cleanly.",
      },
    ],
    executionSteps: [
      "Execute anchor query and place rows into working queue + output.",
      "Pop working rows and join with base table in recursive step.",
      "Append newly produced rows to output and next working queue.",
      "Halt when working queue becomes empty.",
    ],
    commonMistakes: [
      {
        title: "Forgetting a termination condition on cyclic or numeric recursion",
        incorrectSql: `WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums) SELECT * FROM nums;`,
        whyItOccurs:
          "Without WHERE n < 5, the recursive step never returns 0 rows and loops infinitely until timeout!",
        correctedSql: `WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE n < 5) SELECT * FROM nums;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a recursive CTE to generate numbers 1 through 4.",
        hint: "Anchor SELECT 1 AS n, recursive SELECT n + 1 FROM seq WHERE n < 4.",
        solutionSql: `WITH RECURSIVE seq AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < 4
)
SELECT n FROM seq;`,
        solutionExplanation: "Outputs 1, 2, 3, 4.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Modify the mentorship_chain recursive CTE to build a readable path string like 'Dr. Meera Rao -> Prof. Arjun Sen -> Prof. Vikram Das'.",
        hint: "Concatenate mc.path || ' -> ' || f.faculty_name in the recursive member.",
        solutionSql: `WITH RECURSIVE chain AS (
  SELECT faculty_id, faculty_name, faculty_name AS path
  FROM FACULTY
  WHERE mentor_id IS NULL
  UNION ALL
  SELECT f.faculty_id, f.faculty_name, c.path || ' -> ' || f.faculty_name
  FROM FACULTY AS f
  INNER JOIN chain AS c ON f.mentor_id = c.faculty_id
)
SELECT faculty_name, path FROM chain;`,
        solutionExplanation: "Tracks the full ancestor path at every depth.",
      },
      {
        difficulty: "Challenge",
        prompt: "Walk UPWARDS from Prof. Vikram Das (faculty_id = 204) to find all of his mentors up to the root.",
        hint: "Anchor on faculty_id = 204, then join on f.faculty_id = anc.mentor_id.",
        solutionSql: `WITH RECURSIVE ancestors AS (
  SELECT faculty_id, faculty_name, mentor_id, 0 AS steps_up
  FROM FACULTY
  WHERE faculty_id = 204
  UNION ALL
  SELECT f.faculty_id, f.faculty_name, f.mentor_id, a.steps_up + 1
  FROM FACULTY AS f
  INNER JOIN ancestors AS a ON f.faculty_id = a.mentor_id
)
SELECT faculty_id, faculty_name, steps_up FROM ancestors;`,
        solutionExplanation: "Outputs Vikram (0), Arjun (1), Meera (2).",
      },
    ],
    prerequisiteTopicIds: ["ch-13-ctes", "ch-09-self-join"],
    relatedTopicIds: ["ch-12-union-all"],
  },
  {
    topicId: "ch-13-window-functions",
    title: "Window Functions",
    simpleDefinition:
      "Window Functions compute aggregates, rankings, or neighbor lookups across a window of related rows defined by `OVER (...)` WITHOUT collapsing rows like GROUP BY does.",
    analogy:
      "Standing in a line sorted by score where every student keeps their own row AND gets to see their department average and class rank printed right beside their name.",
    whyItMatters:
      "Lets you show detail-level columns (`student_name`, `marks`) and group-level metrics (`AVG(marks) OVER (PARTITION BY department_id)`) side by side in one clean query.",
    explanation:
      "A window function is identified by the `OVER (...)` clause. Inside `OVER (...)`, `PARTITION BY col` divides rows into independent calculation windows (like `GROUP BY` without collapsing), and `ORDER BY col` defines sequencing within each window for rankings, running totals, or `LAG`/`LEAD`. Window functions execute after `WHERE`, `GROUP BY`, and `HAVING`, right before `ORDER BY`.",
    howItWorks:
      "For each row in the post-filter result, the engine evaluates the function over the row's partition/frame and attaches the computed scalar back onto that individual row.",
    whenToUse: [
      "Side-by-side detail + department average or running totals.",
      "Ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`) and row-to-row comparisons (`LAG`, `LEAD`).",
    ],
    terminology: [
      {
        term: "OVER (PARTITION BY ... ORDER BY ...)",
        definition: "Clause defining the window slice and row order seen by a window function.",
      },
    ],
    relatedConcepts: ["ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "LEAD"],
    generalSyntax: `SELECT col,
       FUNC() OVER (
         [PARTITION BY group_col]
         [ORDER BY sort_col]
       ) AS window_val
FROM table_name;`,
    syntaxComponents: [
      {
        token: "OVER (...)",
        required: true,
        explanation: "Marks the preceding function as a row-preserving window calculation.",
      },
      {
        token: "PARTITION BY group_col",
        required: false,
        explanation: "Splits rows into separate windows (defaults to entire result if omitted).",
      },
      {
        token: "ORDER BY sort_col",
        required: false,
        explanation: "Orders rows inside each partition for ranking, running sums, or offsets.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Show each student beside their department's average marks",
        problemStatement:
          "Display each graded student's marks alongside their department average without collapsing rows.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name,
       department_id,
       marks,
       ROUND(AVG(marks) OVER (PARTITION BY department_id), 1) AS dept_avg
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY department_id, student_id;`,
        queryExplanation:
          "PARTITION BY department_id averages each department yet preserves all 5 student rows.",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks", "dept_avg"],
          rows: [
            ["Aarav Nair", 1, 92, 84.0],
            ["Rohan Patel", 1, 76, 84.0],
            ["Maya Lin", 2, 88, 91.5],
            ["Elena Cruz", 2, 95, 91.5],
            ["Kabir Verma", 3, 68, 68.0],
          ],
        },
        outputExplanation: "Every student stays visible with their own department's exact average.",
      },
      {
        level: "Intermediate",
        title: "Running total of marks sorted by student_id",
        problemStatement:
          "Compute a cumulative sum of marks as student_id increases.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id,
       student_name,
       marks,
       SUM(marks) OVER (ORDER BY student_id) AS running_total
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY student_id;`,
        queryExplanation:
          "Adding ORDER BY inside OVER turns SUM into a cumulative running sum.",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks", "running_total"],
          rows: [
            [101, "Aarav Nair", 92, 92],
            [102, "Maya Lin", 88, 180],
            [103, "Rohan Patel", 76, 256],
            [104, "Elena Cruz", 95, 351],
            [105, "Kabir Verma", 68, 419],
          ],
        },
        outputExplanation: "Accumulates 92 -> 180 -> 256 -> 351 -> 419.",
      },
    ],
    executionSteps: [
      "Evaluate FROM, WHERE, GROUP BY, and HAVING.",
      "Partition rows by PARTITION BY and sort each partition by ORDER BY.",
      "Compute the window function value for every row and attach it as a new column.",
      "Apply final query ORDER BY and LIMIT.",
    ],
    commonMistakes: [
      {
        title: "Filtering a window function directly inside WHERE",
        incorrectSql: `SELECT student_name, RANK() OVER (ORDER BY marks DESC) AS r FROM STUDENTS WHERE r = 1;`,
        whyItOccurs:
          "WHERE runs BEFORE window functions exist; wrap the window query in a CTE first.",
        correctedSql: `WITH ranked AS (
  SELECT student_name, RANK() OVER (ORDER BY marks DESC) AS r
  FROM STUDENTS WHERE marks IS NOT NULL
)
SELECT student_name, r FROM ranked WHERE r = 1;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Display every graded student alongside the university-wide MAX(marks) using an empty `OVER ()`.",
        hint: "MAX(marks) OVER () treats the entire result as one window.",
        solutionSql: `SELECT student_name, marks, MAX(marks) OVER () AS highest_overall
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Shows 95 next to every student for easy comparison.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Show each student's difference from their department's average marks.",
        hint: "Compute marks - AVG(marks) OVER (PARTITION BY department_id).",
        solutionSql: `SELECT student_name, department_id, marks,
       ROUND(marks - AVG(marks) OVER (PARTITION BY department_id), 1) AS diff_from_dept
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Shows +8.0 for Aarav, -8.0 for Rohan, -3.5 for Maya, +3.5 for Elena, 0.0 for Kabir.",
      },
      {
        difficulty: "Challenge",
        prompt: "Using a CTE and window COUNT(*) OVER (PARTITION BY department_id), find students who are the ONLY graded student in their department.",
        hint: "Filter where dept_graded_count = 1 in the outer query.",
        solutionSql: `WITH dept_counts AS (
  SELECT student_name, department_id,
         COUNT(*) OVER (PARTITION BY department_id) AS dept_graded
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT student_name, department_id
FROM dept_counts
WHERE dept_graded = 1;`,
        solutionExplanation: "Returns Kabir Verma (department 3).",
      },
    ],
    prerequisiteTopicIds: ["ch-13-ctes", "ch-08-group-by"],
    relatedTopicIds: ["ch-13-row-number", "ch-13-rank", "ch-13-lag"],
  },
  {
    topicId: "ch-13-row-number",
    title: "ROW_NUMBER",
    simpleDefinition:
      "ROW_NUMBER() assigns a unique, sequential integer (`1, 2, 3, ...`) to each row inside its window partition.",
    analogy:
      "Handing out sequential queue tickets 1, 2, 3... even if two people arrived at almost the exact same time—no two tickets ever share a number.",
    whyItMatters:
      "Essential for picking strictly 1 row per group (such as the top student per department) or deduplicating rows deterministically.",
    explanation:
      "`ROW_NUMBER() OVER ([PARTITION BY ...] ORDER BY ...)` requires an `ORDER BY` inside `OVER` (in standard SQL) to define the numbering sequence. Unlike `RANK()` and `DENSE_RANK()`, `ROW_NUMBER()` NEVER assigns duplicate numbers on ties—if two rows tie on the sort key, one gets `1` and the other gets `2` (add a tie-breaker column like `student_id` for deterministic results).",
    howItWorks:
      "Sorts each partition according to `ORDER BY` and increments a per-partition counter starting from `1`.",
    whenToUse: [
      "Selecting exactly Top-1 (or Top-N) rows per group via `WHERE rn <= N` inside a CTE.",
      "Assigning unique row numbers across partitions.",
    ],
    terminology: [
      {
        term: "Top-N Per Group",
        definition: "Pattern combining PARTITION BY + ROW_NUMBER()/DENSE_RANK() + outer filter rn <= N.",
      },
    ],
    relatedConcepts: ["RANK", "DENSE_RANK", "Window Functions"],
    generalSyntax: `SELECT col,
       ROW_NUMBER() OVER (
         [PARTITION BY group_col]
         ORDER BY sort_col DESC
       ) AS row_num
FROM table_name;`,
    syntaxComponents: [
      {
        token: "ROW_NUMBER()",
        required: true,
        explanation: "Assigns unique 1, 2, 3... integers per partition.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Number graded students from highest to lowest marks",
        problemStatement: "Assign a unique sequential position 1..5 to graded students.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT ROW_NUMBER() OVER (ORDER BY marks DESC, student_id ASC) AS pos,
       student_name,
       marks
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        queryExplanation: "Numbers all 5 graded students uniquely 1 through 5.",
        expectedOutput: {
          columns: ["pos", "student_name", "marks"],
          rows: [
            [1, "Elena Cruz", 95],
            [2, "Aarav Nair", 92],
            [3, "Maya Lin", 88],
            [4, "Rohan Patel", 76],
            [5, "Kabir Verma", 68],
          ],
        },
        outputExplanation: "Assigns 1, 2, 3, 4, 5 sequentially.",
      },
      {
        level: "Intermediate",
        title: "Pick the single top scorer per department",
        problemStatement:
          "Use PARTITION BY department_id with ROW_NUMBER() to pick 1 winner per department.",
        inputTables: ["STUDENTS"],
        sqlQuery: `WITH dept_ranked AS (
  SELECT department_id,
         student_name,
         marks,
         ROW_NUMBER() OVER (
           PARTITION BY department_id
           ORDER BY marks DESC, student_id ASC
         ) AS rn
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT department_id, student_name, marks
FROM dept_ranked
WHERE rn = 1
ORDER BY department_id;`,
        queryExplanation:
          "Each department's counter resets to 1, and outer WHERE rn = 1 picks each department's #1.",
        expectedOutput: {
          columns: ["department_id", "student_name", "marks"],
          rows: [
            [1, "Aarav Nair", 92],
            [2, "Elena Cruz", 95],
            [3, "Kabir Verma", 68],
          ],
        },
        outputExplanation: "Returns 1 top student per department.",
      },
    ],
    executionSteps: [
      "Partition rows by PARTITION BY key.",
      "Sort each partition by ORDER BY key(s).",
      "Assign 1, 2, 3... strictly sequentially per partition.",
    ],
    commonMistakes: [
      {
        title: "Using ROW_NUMBER() when ties should share the same rank",
        incorrectSql: `SELECT student_name, age, ROW_NUMBER() OVER (ORDER BY age ASC) AS age_rank FROM STUDENTS;`,
        whyItOccurs:
          "Aarav and Elena are both age 20, yet ROW_NUMBER arbitrarily gives one rank 1 and the other rank 2.",
        correctedSql: `SELECT student_name, age, DENSE_RANK() OVER (ORDER BY age ASC) AS age_rank FROM STUDENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Number all 4 departments alphabetically using ROW_NUMBER().",
        hint: "Use ROW_NUMBER() OVER (ORDER BY department_name ASC).",
        solutionSql: `SELECT ROW_NUMBER() OVER (ORDER BY department_name ASC) AS seq,
       department_name
FROM DEPARTMENTS;`,
        solutionExplanation: "Numbers CS=1, DS=2, Electronics=3, Math=4.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Number students within each department from youngest to oldest.",
        hint: "PARTITION BY department_id ORDER BY age ASC, student_id ASC.",
        solutionSql: `SELECT department_id, student_name, age,
       ROW_NUMBER() OVER (
         PARTITION BY department_id
         ORDER BY age ASC, student_id ASC
       ) AS dept_age_order
FROM STUDENTS;`,
        solutionExplanation: "Numbers 1..3 in dept 1, 1..2 in dept 2, and 1 in dept 3.",
      },
      {
        difficulty: "Challenge",
        prompt: "Retrieve the 2nd highest scorer overall using ROW_NUMBER() inside a CTE.",
        hint: "Order by marks DESC and filter WHERE rn = 2.",
        solutionSql: `WITH numbered AS (
  SELECT student_name, marks,
         ROW_NUMBER() OVER (ORDER BY marks DESC, student_id ASC) AS rn
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT student_name, marks FROM numbered WHERE rn = 2;`,
        solutionExplanation: "Returns Aarav Nair (92).",
      },
    ],
    prerequisiteTopicIds: ["ch-13-window-functions"],
    relatedTopicIds: ["ch-13-rank", "ch-13-dense-rank"],
  },
  {
    topicId: "ch-13-rank",
    title: "RANK",
    simpleDefinition:
      "RANK() assigns rankings inside a window partition, giving tied values the SAME rank and leaving gaps after ties (e.g., `1, 1, 3`).",
    analogy:
      "Olympic medals: if two athletes tie for Gold (1st place), nobody receives Silver (2nd)—the next athlete gets Bronze (3rd).",
    whyItMatters:
      "Reflects true competitive standings where tied items share a position and subsequent items reflect how many competitors sit ahead of them.",
    explanation:
      "`RANK() OVER ([PARTITION BY ...] ORDER BY ...)` compares adjacent rows on the `ORDER BY` expression. When two rows have identical values, both receive the exact same rank `r`; the next distinct value receives rank `r + count_of_tied_rows`.",
    howItWorks:
      "Tracks row position `pos` starting at 1; if the sort key matches the previous row, reuse the previous rank; otherwise assign `pos`.",
    whenToUse: [
      "Olympic/competition-style rankings where ties skip subsequent rank numbers (`1, 1, 3`).",
    ],
    terminology: [
      {
        term: "Gapped Ranking",
        definition: "Ranking sequence that skips numbers after ties (1, 1, 3, 4).",
      },
    ],
    relatedConcepts: ["ROW_NUMBER", "DENSE_RANK", "Window Functions"],
    generalSyntax: `SELECT col,
       RANK() OVER (
         [PARTITION BY group_col]
         ORDER BY metric_col DESC
       ) AS rnk
FROM table_name;`,
    syntaxComponents: [
      {
        token: "RANK()",
        required: true,
        explanation: "Assigns equal ranks to ties and leaves gaps equal to tie count minus 1.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Rank students by age showing ties and gaps",
        problemStatement:
          "Rank all 6 students from youngest to oldest using RANK() to observe tie behavior.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name,
       age,
       RANK() OVER (ORDER BY age ASC) AS age_rank
FROM STUDENTS;`,
        queryExplanation:
          "Aarav (20) and Elena (20) tie at rank 1 -> Maya (21) and Kabir (21) tie at rank 3 (2 is skipped!) -> Rohan (22) gets rank 5 (4 is skipped!) -> Nora (23) gets rank 6.",
        expectedOutput: {
          columns: ["student_name", "age", "age_rank"],
          rows: [
            ["Aarav Nair", 20, 1],
            ["Elena Cruz", 20, 1],
            ["Maya Lin", 21, 3],
            ["Kabir Verma", 21, 3],
            ["Rohan Patel", 22, 5],
            ["Nora Singh", 23, 6],
          ],
        },
        outputExplanation: "Produces 1, 1, 3, 3, 5, 6—demonstrating gapped tie ranking.",
      },
      {
        level: "Intermediate",
        title: "Rank courses by credits descending",
        problemStatement: "Rank courses from highest credits to lowest using RANK().",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_id,
       credits,
       RANK() OVER (ORDER BY credits DESC) AS credit_rank
FROM COURSES;`,
        queryExplanation: "Three 4-credit courses tie at 1, so 3-credit courses receive rank 4.",
        expectedOutput: {
          columns: ["course_id", "credits", "credit_rank"],
          rows: [
            ["CS101", 4, 1],
            ["DS105", 4, 1],
            ["MA102", 4, 1],
            ["CS204", 3, 4],
            ["EC110", 3, 4],
          ],
        },
        outputExplanation: "Ranks 2 and 3 are skipped after the three-way tie at 1.",
      },
    ],
    executionSteps: [
      "Sort partition by ORDER BY key.",
      "Compare each row's key with the previous row.",
      "Reuse rank on tie; otherwise set rank = 1-based row position.",
    ],
    commonMistakes: [
      {
        title: "Expecting RANK() to return rank 2 after a tie for 1st",
        incorrectSql: `-- Filtering WHERE rnk = 2 on age_rank above returns 0 rows!`,
        whyItOccurs:
          "RANK() skips rank 2 when two rows tie at 1; use DENSE_RANK() when you want contiguous ranks without gaps.",
        correctedSql: `SELECT student_name, age, DENSE_RANK() OVER (ORDER BY age ASC) AS dense_age_rank FROM STUDENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Rank graded students by marks DESC using RANK().",
        hint: "Use RANK() OVER (ORDER BY marks DESC).",
        solutionSql: `SELECT student_name, marks,
       RANK() OVER (ORDER BY marks DESC) AS marks_rank
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Returns ranks 1..5 since all 5 marks are distinct.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Rank students within each department by age ASC using RANK().",
        hint: "Add PARTITION BY department_id inside OVER.",
        solutionSql: `SELECT department_id, student_name, age,
       RANK() OVER (PARTITION BY department_id ORDER BY age ASC) AS dept_age_rank
FROM STUDENTS;`,
        solutionExplanation: "Partitions ranks separately for departments 1, 2, and 3.",
      },
      {
        difficulty: "Challenge",
        prompt: "Use RANK() inside a CTE to find all students tied for the youngest age.",
        hint: "Keep rows WHERE rnk = 1.",
        solutionSql: `WITH age_ranks AS (
  SELECT student_name, age, RANK() OVER (ORDER BY age ASC) AS rnk
  FROM STUDENTS
)
SELECT student_name, age FROM age_ranks WHERE rnk = 1;`,
        solutionExplanation: "Returns both Aarav Nair (20) and Elena Cruz (20).",
      },
    ],
    prerequisiteTopicIds: ["ch-13-row-number"],
    relatedTopicIds: ["ch-13-dense-rank", "ch-13-window-functions"],
  },
  {
    topicId: "ch-13-dense-rank",
    title: "DENSE_RANK",
    simpleDefinition:
      "DENSE_RANK() assigns rankings inside a window partition, giving tied values the SAME rank WITHOUT leaving gaps (`1, 1, 2`).",
    analogy:
      "Awarding prize tiers: if two students tie for Gold (Tier 1), the very next student still receives Silver (Tier 2)—no tier numbers are skipped.",
    whyItMatters:
      "DENSE_RANK is the gold standard for 'Find the Nth highest salary/marks' problems when duplicate top values exist.",
    explanation:
      "`DENSE_RANK() OVER ([PARTITION BY ...] ORDER BY ...)` increments the rank counter by exactly `1` whenever the sort key changes. Thus a three-way tie for `1` is followed immediately by `2`—never `4`.",
    howItWorks:
      "Maintains a dense rank counter starting at `1`; keeps the same number on ties and increments by `+1` on each new distinct sort value.",
    whenToUse: [
      "Top-N distinct tiers (e.g., 'all students holding the 2nd highest age/score').",
      "Comparing consecutive tiers without skipped numbers.",
    ],
    terminology: [
      {
        term: "Dense (Gapless) Ranking",
        definition: "Ranking sequence that never skips numbers even when ties occur (1, 1, 2, 3).",
      },
    ],
    relatedConcepts: ["RANK", "ROW_NUMBER", "OFFSET"],
    generalSyntax: `SELECT col,
       DENSE_RANK() OVER (
         [PARTITION BY group_col]
         ORDER BY metric_col DESC
       ) AS drnk
FROM table_name;`,
    syntaxComponents: [
      {
        token: "DENSE_RANK()",
        required: true,
        explanation: "Assigns contiguous 1, 2, 3... ranks with equal values sharing the same rank.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Gapless age ranking across STUDENTS",
        problemStatement:
          "Compare DENSE_RANK() vs RANK() on student ages where 20 and 21 have ties.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name,
       age,
       RANK() OVER (ORDER BY age ASC) AS rnk,
       DENSE_RANK() OVER (ORDER BY age ASC) AS dense_rnk
FROM STUDENTS;`,
        queryExplanation:
          "RANK produces 1,1,3,3,5,6 whereas DENSE_RANK produces 1,1,2,2,3,4.",
        expectedOutput: {
          columns: ["student_name", "age", "rnk", "dense_rnk"],
          rows: [
            ["Aarav Nair", 20, 1, 1],
            ["Elena Cruz", 20, 1, 1],
            ["Maya Lin", 21, 3, 2],
            ["Kabir Verma", 21, 3, 2],
            ["Rohan Patel", 22, 5, 3],
            ["Nora Singh", 23, 6, 4],
          ],
        },
        outputExplanation: "Clearly contrasts gapped RANK vs contiguous DENSE_RANK.",
      },
      {
        level: "Intermediate",
        title: "Find all students in the 2nd youngest age tier",
        problemStatement: "Find everyone with the 2nd lowest age in STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `WITH age_tiers AS (
  SELECT student_name, age,
         DENSE_RANK() OVER (ORDER BY age ASC) AS tier
  FROM STUDENTS
)
SELECT student_name, age
FROM age_tiers
WHERE tier = 2;`,
        queryExplanation: "Returns all students tied at tier 2 (age 21).",
        expectedOutput: {
          columns: ["student_name", "age"],
          rows: [
            ["Maya Lin", 21],
            ["Kabir Verma", 21],
          ],
        },
        outputExplanation: "Both Maya and Kabir are returned cleanly—impossible with LIMIT 1 OFFSET 1.",
      },
    ],
    executionSteps: [
      "Partition rows and sort each partition by ORDER BY key.",
      "Keep current rank on tie; increment counter by +1 when key changes.",
      "Filter by drnk in an enclosing CTE if selecting a specific tier.",
    ],
    commonMistakes: [
      {
        title: "Using LIMIT/OFFSET for '2nd highest' when ties exist",
        incorrectSql: `SELECT student_name, age FROM STUDENTS ORDER BY age ASC LIMIT 1 OFFSET 1;`,
        whyItOccurs:
          "OFFSET 1 returns Elena (still age 20!) instead of the 2nd lowest age (21).",
        correctedSql: `WITH t AS (SELECT student_name, age, DENSE_RANK() OVER (ORDER BY age ASC) AS r FROM STUDENTS)
SELECT student_name, age FROM t WHERE r = 2;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Rank courses by credits DESC using DENSE_RANK().",
        hint: "Use DENSE_RANK() OVER (ORDER BY credits DESC).",
        solutionSql: `SELECT course_id, credits,
       DENSE_RANK() OVER (ORDER BY credits DESC) AS tier
FROM COURSES;`,
        solutionExplanation: "4-credit courses get tier 1; 3-credit courses get tier 2.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find all students holding the 3rd highest marks using DENSE_RANK() inside a CTE.",
        hint: "Filter marks IS NOT NULL, order marks DESC, and select WHERE dr = 3.",
        solutionSql: `WITH scored AS (
  SELECT student_name, marks,
         DENSE_RANK() OVER (ORDER BY marks DESC) AS dr
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT student_name, marks FROM scored WHERE dr = 3;`,
        solutionExplanation: "Returns Maya Lin (88).",
      },
      {
        difficulty: "Challenge",
        prompt: "Rank enrollments per course by grade ASC using DENSE_RANK() (where 'A' = tier 1, 'B' = tier 2).",
        hint: "PARTITION BY course_id ORDER BY grade ASC.",
        solutionSql: `SELECT course_id, student_id, grade,
       DENSE_RANK() OVER (PARTITION BY course_id ORDER BY grade ASC) AS grade_tier
FROM ENROLLMENTS;`,
        solutionExplanation: "In CS101, Aarav and Elena get tier 1 ('A') and Rohan gets tier 2 ('B').",
      },
    ],
    prerequisiteTopicIds: ["ch-13-rank"],
    relatedTopicIds: ["ch-13-row-number", "ch-06-offset"],
  },
  {
    topicId: "ch-13-lag",
    title: "LAG",
    simpleDefinition:
      "LAG() looks backward inside an ordered window partition to fetch a column value from a preceding row (by default 1 row earlier) without needing a self join.",
    analogy:
      "Reading a leaderboard row by row and noting the score of the person standing right ahead of you to compute the gap.",
    whyItMatters:
      "Powers period-over-period comparisons, score gaps, streak detection, and time-series deltas cleanly in a single scan.",
    explanation:
      "`LAG(expression [, offset [, default_value]]) OVER ([PARTITION BY ...] ORDER BY ...)` reads `expression` from the row `offset` steps before the current row (default `offset = 1`). For the very first row in a partition (which has no previous row), `LAG` returns `NULL` unless you provide a `default_value` as the 3rd argument.",
    howItWorks:
      "Inside each sorted partition, the engine maintains a lookback buffer of `offset` rows and returns the buffered value (or `default_value`) for the current row.",
    whenToUse: [
      "Calculating score gaps between consecutive ranked students (`prev_marks - marks`).",
      "Comparing current month/semester metrics against the previous period.",
    ],
    terminology: [
      {
        term: "Offset",
        definition: "Integer step distance backward (default 1) inside the ordered partition.",
      },
    ],
    relatedConcepts: ["LEAD", "Window Functions", "SELF JOIN"],
    generalSyntax: `SELECT col,
       LAG(col, 1, NULL) OVER (
         [PARTITION BY group_col]
         ORDER BY sort_col
       ) AS previous_val
FROM table_name;`,
    syntaxComponents: [
      {
        token: "LAG(expr, offset, default)",
        required: true,
        explanation: "Expression to fetch, optional rows back (default 1), optional fallback when out of bounds.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Compute the score gap behind the student ranked immediately ahead",
        problemStatement:
          "Sort graded students from highest to lowest marks and show how many points behind the next higher scorer each student is.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name,
       marks,
       LAG(marks) OVER (ORDER BY marks DESC) AS higher_neighbor_marks,
       LAG(marks) OVER (ORDER BY marks DESC) - marks AS gap_to_above
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        queryExplanation:
          "Elena (first row) has no preceding row so LAG returns NULL; Aarav sees 95 (gap 3); Maya sees 92 (gap 4).",
        expectedOutput: {
          columns: ["student_name", "marks", "higher_neighbor_marks", "gap_to_above"],
          rows: [
            ["Elena Cruz", 95, null, null],
            ["Aarav Nair", 92, 95, 3],
            ["Maya Lin", 88, 92, 4],
            ["Rohan Patel", 76, 88, 12],
            ["Kabir Verma", 68, 76, 8],
          ],
        },
        outputExplanation: "Calculates exact step gaps without any self-join.",
      },
      {
        level: "Intermediate",
        title: "Compare within each department using PARTITION BY",
        problemStatement:
          "Inside each department sorted by student_id, show the previous student's name (defaulting to 'None').",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id,
       student_id,
       student_name,
       LAG(student_name, 1, 'None') OVER (
         PARTITION BY department_id
         ORDER BY student_id ASC
       ) AS prev_dept_student
FROM STUDENTS;`,
        queryExplanation:
          "Partition boundaries reset LAG so dept 2's first student does not read from dept 1!",
        expectedOutput: {
          columns: ["department_id", "student_id", "student_name", "prev_dept_student"],
          rows: [
            [1, 101, "Aarav Nair", "None"],
            [1, 103, "Rohan Patel", "Aarav Nair"],
            [1, 106, "Nora Singh", "Rohan Patel"],
            [2, 102, "Maya Lin", "None"],
            [2, 104, "Elena Cruz", "Maya Lin"],
            [3, 105, "Kabir Verma", "None"],
          ],
        },
        outputExplanation: "First row of each department receives fallback 'None'.",
      },
    ],
    executionSteps: [
      "Partition and sort rows according to OVER (...).",
      "For each row at index i, read row at i - offset inside the same partition.",
      "Return default value (or NULL) if i - offset < 0.",
    ],
    commonMistakes: [
      {
        title: "Forgetting PARTITION BY when comparing within categories",
        incorrectSql: `SELECT department_id, marks, LAG(marks) OVER (ORDER BY student_id) FROM STUDENTS;`,
        whyItOccurs:
          "Without PARTITION BY department_id, the first student of department 2 compares against the last student of department 1.",
        correctedSql: `SELECT department_id, marks, LAG(marks) OVER (PARTITION BY department_id ORDER BY student_id) FROM STUDENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Order STUDENTS by student_id ASC and show each student's age alongside the previous student's age.",
        hint: "Use LAG(age) OVER (ORDER BY student_id ASC).",
        solutionSql: `SELECT student_id, student_name, age,
       LAG(age) OVER (ORDER BY student_id ASC) AS prev_age
FROM STUDENTS;`,
        solutionExplanation: "Shows NULL for 101, then 20, 21, 22, 20, 21.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Use LAG with offset 2 and default 0 on graded students ordered by marks DESC.",
        hint: "LAG(marks, 2, 0).",
        solutionSql: `SELECT student_name, marks,
       LAG(marks, 2, 0) OVER (ORDER BY marks DESC) AS two_places_ahead
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Returns 0 for top two rows, then 95, 92, 88.",
      },
      {
        difficulty: "Challenge",
        prompt: "Use LAG inside a CTE to find graded students whose marks dropped by more than 10 points compared to the student immediately above them.",
        hint: "Compute prev_marks via LAG, then filter prev_marks - marks > 10.",
        solutionSql: `WITH gaps AS (
  SELECT student_name, marks,
         LAG(marks) OVER (ORDER BY marks DESC) AS prev_marks
  FROM STUDENTS
  WHERE marks IS NOT NULL
)
SELECT student_name, marks, prev_marks, (prev_marks - marks) AS drop_amt
FROM gaps
WHERE prev_marks - marks > 10;`,
        solutionExplanation: "Identifies Rohan Patel (76 vs Maya's 88, drop of 12).",
      },
    ],
    prerequisiteTopicIds: ["ch-13-window-functions"],
    relatedTopicIds: ["ch-13-lead", "ch-13-row-number"],
  },
  {
    topicId: "ch-13-lead",
    title: "LEAD",
    simpleDefinition:
      "LEAD() looks forward inside an ordered window partition to fetch a column value from a subsequent row (by default 1 row ahead).",
    analogy:
      "Looking one spot ahead in an ordered queue to preview who comes next and what their score is.",
    whyItMatters:
      "Mirrors LAG() for forward-looking analytics—next event timestamps, next rank margin, or checking adjacent gaps.",
    explanation:
      "`LEAD(expression [, offset [, default_value]]) OVER ([PARTITION BY ...] ORDER BY ...)` reads `expression` from the row `offset` steps *after* the current row. For the final row of a partition (which has no subsequent row), `LEAD` returns `NULL` unless a `default_value` is given.",
    howItWorks:
      "Inside each sorted partition, the engine peeks ahead `offset` rows (default 1) and returns that future row's value onto the current row.",
    whenToUse: [
      "Showing the margin ahead of the next-place competitor (`marks - LEAD(marks)`).",
      "Finding the next scheduled item or next enrollment in chronological order.",
    ],
    terminology: [
      {
        term: "Forward Window Lookahead",
        definition: "Reading a value from a row positioned later in the same partition.",
      },
    ],
    relatedConcepts: ["LAG", "Window Functions", "ORDER BY"],
    generalSyntax: `SELECT col,
       LEAD(col, 1, NULL) OVER (
         [PARTITION BY group_col]
         ORDER BY sort_col
       ) AS next_val
FROM table_name;`,
    syntaxComponents: [
      {
        token: "LEAD(expr, offset, default)",
        required: true,
        explanation: "Expression to fetch from a later row, optional step count, optional fallback.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Preview the next student's marks and lead margin",
        problemStatement:
          "Sort graded students highest-to-lowest and show each student's lead over the next student below them.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name,
       marks,
       LEAD(marks) OVER (ORDER BY marks DESC) AS next_lower_marks,
       marks - LEAD(marks) OVER (ORDER BY marks DESC) AS lead_margin
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        queryExplanation:
          "Elena (95) leads Aarav (92) by 3; Kabir (68, last row) has NULL next_lower_marks.",
        expectedOutput: {
          columns: ["student_name", "marks", "next_lower_marks", "lead_margin"],
          rows: [
            ["Elena Cruz", 95, 92, 3],
            ["Aarav Nair", 92, 88, 4],
            ["Maya Lin", 88, 76, 12],
            ["Rohan Patel", 76, 68, 8],
            ["Kabir Verma", 68, null, null],
          ],
        },
        outputExplanation: "Each row looks ahead cleanly without self-joins.",
      },
      {
        level: "Intermediate",
        title: "Next course alphabetically inside each department",
        problemStatement:
          "Show each course and the next course_id inside its department (or 'End of Dept').",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT department_id,
       course_id,
       LEAD(course_id, 1, 'End of Dept') OVER (
         PARTITION BY department_id
         ORDER BY course_id ASC
       ) AS next_course
FROM COURSES
ORDER BY department_id, course_id;`,
        queryExplanation: "In dept 1, CS101 looks ahead to CS204; CS204 gets 'End of Dept'.",
        expectedOutput: {
          columns: ["department_id", "course_id", "next_course"],
          rows: [
            [1, "CS101", "CS204"],
            [1, "CS204", "End of Dept"],
            [2, "DS105", "End of Dept"],
            [3, "EC110", "End of Dept"],
            [4, "MA102", "End of Dept"],
          ],
        },
        outputExplanation: "Demonstrates partition-scoped LEAD with custom default.",
      },
    ],
    executionSteps: [
      "Partition rows by PARTITION BY and sort by ORDER BY.",
      "For each row at index i, read row at i + offset within the partition.",
      "Emit default value (or NULL) when i + offset exceeds partition length.",
    ],
    commonMistakes: [
      {
        title: "Omitting ORDER BY inside OVER when using LEAD or LAG",
        incorrectSql: `SELECT student_name, LEAD(marks) OVER () FROM STUDENTS;`,
        whyItOccurs:
          "Without ORDER BY, 'next row' has no defined meaning and most SQL dialects reject or produce arbitrary output.",
        correctedSql: `SELECT student_name, LEAD(marks) OVER (ORDER BY marks DESC) FROM STUDENTS WHERE marks IS NOT NULL;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all students sorted by student_id ASC alongside the next student's name via LEAD().",
        hint: "Use LEAD(student_name) OVER (ORDER BY student_id ASC).",
        solutionSql: `SELECT student_id, student_name,
       LEAD(student_name) OVER (ORDER BY student_id ASC) AS next_student
FROM STUDENTS;`,
        solutionExplanation: "Row 106 (Nora) returns NULL for next_student.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Replace NULL on the last row of the previous query with 'Last Student'.",
        hint: "Pass 1, 'Last Student' as 2nd and 3rd arguments to LEAD.",
        solutionSql: `SELECT student_id, student_name,
       LEAD(student_name, 1, 'Last Student') OVER (ORDER BY student_id ASC) AS next_student
FROM STUDENTS;`,
        solutionExplanation: "Returns 'Last Student' on Nora Singh's row.",
      },
      {
        difficulty: "Challenge",
        prompt: "Using both LAG and LEAD together, display each graded student's marks alongside both their upper neighbor and lower neighbor (ordered by marks DESC).",
        hint: "Combine LAG(marks) and LEAD(marks) over the same window.",
        solutionSql: `SELECT student_name,
       LAG(marks) OVER (ORDER BY marks DESC) AS above_marks,
       marks,
       LEAD(marks) OVER (ORDER BY marks DESC) AS below_marks
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Shows complete local neighborhood context on every row.",
      },
    ],
    prerequisiteTopicIds: ["ch-13-lag"],
    relatedTopicIds: ["ch-13-window-functions"],
  },
];

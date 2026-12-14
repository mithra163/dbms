import type { LessonContent } from "@/types/lesson";

export const CHAPTER_10_LESSONS: LessonContent[] = [
  {
    topicId: "ch-10-single-row",
    title: "Single-row Subqueries",
    simpleDefinition:
      "A single-row subquery is an inner SELECT query that returns at most one single scalar value (1 row, 1 column) for comparison with `=`, `>`, `<`, `>=`, or `<=`.",
    analogy:
      "First computing the class average on a scratchpad (83.8), then using that single number to find everyone who scored above it.",
    whyItMatters:
      "Lets queries compare individual rows dynamically against aggregates (`AVG`, `MAX`, `MIN`) or lookups without hardcoding magic numbers.",
    explanation:
      "Single-row subqueries sit inside parentheses after a standard comparison operator (`WHERE marks > (SELECT AVG(marks) FROM STUDENTS)`). Because operators like `=` or `>` expect a single scalar value, the database raises a runtime error if the inner query returns 2 or more rows.",
    howItWorks:
      "For an independent single-row subquery, the DBMS executes the inner query once first, obtains its single scalar result (e.g., `83.8`), substitutes that constant into the outer `WHERE`, and evaluates the outer query.",
    whenToUse: [
      "Comparing rows against `AVG`, `MIN`, or `MAX`.",
      "Looking up a single parent ID by name (e.g., `department_id = (SELECT department_id FROM DEPARTMENTS WHERE department_name = 'Data Science')`).",
    ],
    terminology: [
      {
        term: "Scalar Subquery",
        definition: "Subquery returning exactly 1 row and 1 column (or NULL if empty).",
      },
    ],
    relatedConcepts: ["AVG", "Multiple-row Subqueries", "Comparison Operators"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name > (SELECT AGG_FUNC(col) FROM table_name);`,
    syntaxComponents: [
      {
        token: "(SELECT ...)",
        required: true,
        explanation: "Parenthesized inner query returning at most 1 row and 1 column.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students scoring above the university average",
        problemStatement:
          "Find all students whose marks exceed the average marks of graded students.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks > (SELECT AVG(marks) FROM STUDENTS)
ORDER BY marks DESC;`,
        queryExplanation:
          "Inner query returns 83.8; outer query filters WHERE marks > 83.8.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Elena Cruz", 95],
            ["Aarav Nair", 92],
            ["Maya Lin", 88],
          ],
        },
        outputExplanation: "Returns the 3 students scoring above 83.8.",
      },
      {
        level: "Intermediate",
        title: "Look up department ID dynamically without hardcoding",
        problemStatement: "Find students belonging to 'Data Science'.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `SELECT student_id, student_name
FROM STUDENTS
WHERE department_id = (
  SELECT department_id
  FROM DEPARTMENTS
  WHERE department_name = 'Data Science'
);`,
        queryExplanation:
          "Inner query resolves 'Data Science' to 2; outer query filters department_id = 2.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [102, "Maya Lin"],
            [104, "Elena Cruz"],
          ],
        },
        outputExplanation: "Returns Maya Lin and Elena Cruz.",
      },
    ],
    executionSteps: [
      "Execute the inner subquery once to produce a single scalar value.",
      "Substitute the scalar result into the outer WHERE predicate.",
      "Filter outer rows and project the final columns.",
    ],
    commonMistakes: [
      {
        title: "Using = with a subquery that can return multiple rows",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE department_id = (SELECT department_id FROM COURSES WHERE credits = 4);`,
        whyItOccurs:
          "Three courses have 4 credits across departments 1, 2, and 4—returning multiple rows to `=` fails (or only checks the first in SQLite!).",
        correctedSql: `SELECT student_name
FROM STUDENTS
WHERE department_id IN (
  SELECT department_id FROM COURSES WHERE credits = 4
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find the student(s) with the highest marks using a single-row subquery.",
        hint: "Use WHERE marks = (SELECT MAX(marks) FROM STUDENTS).",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks = (SELECT MAX(marks) FROM STUDENTS);`,
        solutionExplanation: "Returns Elena Cruz (95).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find courses carrying more credits than the average course credits (3.6).",
        hint: "Compare credits > (SELECT AVG(credits) FROM COURSES).",
        solutionSql: `SELECT course_id, course_name, credits
FROM COURSES
WHERE credits > (SELECT AVG(credits) FROM COURSES);`,
        solutionExplanation: "Returns the three 4-credit courses (CS101, DS105, MA102).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students who scored higher than Rohan Patel (student_id = 103).",
        hint: "Inner query fetches Rohan's marks via student_id = 103.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks > (
  SELECT marks FROM STUDENTS WHERE student_id = 103
);`,
        solutionExplanation: "Returns Aarav (92), Maya (88), and Elena (95), all above 76.",
      },
    ],
    prerequisiteTopicIds: ["ch-07-avg", "ch-05-where"],
    relatedTopicIds: ["ch-10-multiple-row", "ch-10-correlated"],
  },
  {
    topicId: "ch-10-multiple-row",
    title: "Multiple-row Subqueries",
    simpleDefinition:
      "A multiple-row subquery returns a column containing zero, one, or many rows and is paired with set operators `IN`, `NOT IN`, `ANY`, or `ALL`.",
    analogy:
      "First compiling a list of all students enrolled in CS101, then looking up those students' full details from the master roster.",
    whyItMatters:
      "Lets you filter an outer table against a dynamically computed set of keys without necessarily duplicating rows via a join.",
    explanation:
      "Whenever an inner `SELECT` can produce more than one row, scalar operators (`=`, `>`) cannot be used directly. Instead, use `IN` (matches any value in the returned set), `NOT IN` (matches values absent from the set—always guard against `NULL`s!), or quantified comparisons (`ANY`, `ALL`).",
    howItWorks:
      "The DBMS evaluates the inner query to build a temporary value set, then tests each outer row against that set.",
    whenToUse: [
      "Filtering entities based on membership in another table (`WHERE student_id IN (SELECT ...)`).",
      "Avoiding duplicate outer rows that an `INNER JOIN` with a one-to-many table would create.",
    ],
    terminology: [
      {
        term: "Multi-Row Operator",
        definition: "Operators (IN, NOT IN, ANY, ALL) designed to evaluate a list of values returned by a subquery.",
      },
    ],
    relatedConcepts: ["IN", "EXISTS", "ANY", "ALL"],
    generalSyntax: `SELECT column_list
FROM outer_table
WHERE key_col [NOT] IN (
  SELECT key_col
  FROM inner_table
  WHERE condition
);`,
    syntaxComponents: [
      {
        token: "IN (SELECT ...)",
        required: true,
        explanation: "Tests whether outer row's key_col appears in the subquery's result set.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students enrolled in at least one course",
        problemStatement:
          "List every student who appears in ENROLLMENTS (without duplicating Aarav or Elena).",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (SELECT student_id FROM ENROLLMENTS)
ORDER BY student_id;`,
        queryExplanation:
          "Unlike INNER JOIN (which returns 6 rows), IN returns each qualifying student once.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [101, "Aarav Nair"],
            [102, "Maya Lin"],
            [103, "Rohan Patel"],
            [104, "Elena Cruz"],
          ],
        },
        outputExplanation: "Returns the 4 enrolled students cleanly without duplicates.",
      },
      {
        level: "Intermediate",
        title: "Courses that currently have zero enrollments",
        problemStatement: "Find courses not appearing in ENROLLMENTS.",
        inputTables: ["COURSES", "ENROLLMENTS"],
        sqlQuery: `SELECT course_id, course_name
FROM COURSES
WHERE course_id NOT IN (
  SELECT course_id FROM ENROLLMENTS WHERE course_id IS NOT NULL
);`,
        queryExplanation: "Excludes CS101, CS204, and DS105 safely with IS NOT NULL guard.",
        expectedOutput: {
          columns: ["course_id", "course_name"],
          rows: [
            ["EC110", "Embedded Storage"],
            ["MA102", "Discrete Math"],
          ],
        },
        outputExplanation: "Returns EC110 and MA102.",
      },
    ],
    executionSteps: [
      "Execute inner subquery to collect the set of matching keys.",
      "Test each outer row's key against the collected set.",
      "Emit qualifying outer rows once.",
    ],
    commonMistakes: [
      {
        title: "Returning multiple columns inside an IN subquery",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE student_id IN (SELECT student_id, grade FROM ENROLLMENTS);`,
        whyItOccurs:
          "A single-column IN expression expects exactly 1 column in the inner SELECT.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE student_id IN (SELECT student_id FROM ENROLLMENTS);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students who belong to departments that offer a 3-credit course.",
        hint: "Use department_id IN (SELECT department_id FROM COURSES WHERE credits = 3).",
        solutionSql: `SELECT student_id, student_name, department_id
FROM STUDENTS
WHERE department_id IN (
  SELECT department_id FROM COURSES WHERE credits = 3
);`,
        solutionExplanation: "Returns students in departments 1 and 3 (Aarav, Rohan, Kabir, Nora).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find students who have earned at least one 'B' grade in ENROLLMENTS.",
        hint: "Filter ENROLLMENTS by grade = 'B' inside IN.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id FROM ENROLLMENTS WHERE grade = 'B'
);`,
        solutionExplanation: "Returns Rohan Patel (103) and Elena Cruz (104).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find faculty members who do NOT mentor anyone, safely handling NULLs in mentor_id.",
        hint: "Add WHERE mentor_id IS NOT NULL in the NOT IN subquery.",
        solutionSql: `SELECT faculty_id, faculty_name
FROM FACULTY
WHERE faculty_id NOT IN (
  SELECT mentor_id FROM FACULTY WHERE mentor_id IS NOT NULL
);`,
        solutionExplanation: "Returns Dr. Clara Kim (203) and Prof. Vikram Das (204).",
      },
    ],
    prerequisiteTopicIds: ["ch-10-single-row", "ch-05-in"],
    relatedTopicIds: ["ch-10-nested", "ch-10-exists"],
  },
  {
    topicId: "ch-10-nested",
    title: "Nested Subqueries",
    simpleDefinition:
      "A nested subquery places one subquery inside another subquery (or inside FROM as a derived table) to solve multi-step questions cleanly.",
    analogy:
      "Russian nesting dolls: the innermost query finds a course ID, the middle query finds enrolled student IDs, and the outer query displays their names.",
    whyItMatters:
      "Allows breaking complex multi-hop questions into clear, composable steps.",
    explanation:
      "SQL supports nesting subqueries multiple levels deep: (1) inside `WHERE` (`SELECT ... WHERE id IN (SELECT ... WHERE id IN (SELECT ...))`) or (2) inside `FROM` as a **derived table** (`FROM (SELECT ...) AS sub`). When nesting becomes deeper than 2–3 levels, Common Table Expressions (`WITH`) usually read much cleaner.",
    howItWorks:
      "For non-correlated nested subqueries, SQL evaluates from the innermost query outward: the deepest query feeds the middle query, which feeds the outermost query.",
    whenToUse: [
      "Traversing 2–3 relational hops step by step without joins.",
      "Pre-aggregating in a derived table (`FROM (SELECT ...) AS sub`) before applying outer filters or averages.",
    ],
    terminology: [
      {
        term: "Derived Table",
        definition: "A subquery placed inside the FROM clause acting as a temporary inline table.",
      },
    ],
    relatedConcepts: ["Multiple-row Subqueries", "Common Table Expressions (CTEs)"],
    generalSyntax: `SELECT student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id
  FROM ENROLLMENTS
  WHERE course_id IN (
    SELECT course_id FROM COURSES WHERE credits = 4
  )
);`,
    syntaxComponents: [
      {
        token: "Innermost -> Middle -> Outer",
        required: true,
        explanation: "Each nested level passes its result set outward to the enclosing query.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS", "COURSES", "DEPARTMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Three-level nested query from course name to student names",
        problemStatement:
          "Find students enrolled in 'Data Warehousing' without writing a JOIN.",
        inputTables: ["STUDENTS", "ENROLLMENTS", "COURSES"],
        sqlQuery: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id
  FROM ENROLLMENTS
  WHERE course_id = (
    SELECT course_id
    FROM COURSES
    WHERE course_name = 'Data Warehousing'
  )
);`,
        queryExplanation:
          "Innermost returns 'DS105'; middle returns (102, 104); outer returns Maya and Elena.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [102, "Maya Lin"],
            [104, "Elena Cruz"],
          ],
        },
        outputExplanation: "Resolves two relational hops cleanly from inside out.",
      },
      {
        level: "Intermediate",
        title: "Aggregate of an aggregate via a derived table",
        problemStatement:
          "Compute the average of each department's average marks (avg-of-averages).",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT ROUND(AVG(dept_avg), 2) AS mean_of_dept_avgs
FROM (
  SELECT department_id, AVG(marks) AS dept_avg
  FROM STUDENTS
  GROUP BY department_id
) AS dept_summary;`,
        queryExplanation:
          "SQL forbids AVG(AVG(marks)), so the inner derived table computes dept_avg (84.0, 91.5, 68.0) and the outer query averages those 3 numbers.",
        expectedOutput: {
          columns: ["mean_of_dept_avgs"],
          rows: [[81.17]],
        },
        outputExplanation: "(84.0 + 91.5 + 68.0) / 3 = 81.17.",
      },
    ],
    executionSteps: [
      "Evaluate the innermost subquery first.",
      "Pass its output set to the enclosing middle subquery or derived table.",
      "Evaluate the outermost SELECT over the surviving rows.",
    ],
    commonMistakes: [
      {
        title: "Forgetting to alias a derived table inside FROM",
        incorrectSql: `SELECT AVG(dept_avg) FROM (SELECT AVG(marks) AS dept_avg FROM STUDENTS GROUP BY department_id);`,
        whyItOccurs:
          "PostgreSQL and MySQL require every derived table in FROM to have an alias (AS dept_summary).",
        correctedSql: `SELECT AVG(dept_avg) FROM (SELECT AVG(marks) AS dept_avg FROM STUDENTS GROUP BY department_id) AS dept_summary;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Use nested subqueries to find students enrolled in courses offered by 'Turing Hall' (building = 'Turing Hall').",
        hint: "DEPARTMENTS -> COURSES -> ENROLLMENTS -> STUDENTS.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id FROM ENROLLMENTS
  WHERE course_id IN (
    SELECT course_id FROM COURSES
    WHERE department_id = (
      SELECT department_id FROM DEPARTMENTS WHERE building = 'Turing Hall'
    )
  )
);`,
        solutionExplanation: "Returns Aarav (101), Rohan (103), and Elena (104).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Using a derived table, find the maximum department student count across departments.",
        hint: "Inner query counts students per department_id; outer query computes MAX(cnt).",
        solutionSql: `SELECT MAX(cnt) AS largest_dept_size
FROM (
  SELECT department_id, COUNT(*) AS cnt
  FROM STUDENTS
  GROUP BY department_id
) AS dept_counts;`,
        solutionExplanation: "Returns 3 (Computer Science).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students whose department has at least one faculty member mentored by Dr. Meera Rao (201).",
        hint: "Inner query finds department_id from FACULTY WHERE mentor_id = 201.",
        solutionSql: `SELECT student_name, department_id
FROM STUDENTS
WHERE department_id IN (
  SELECT department_id FROM FACULTY WHERE mentor_id = 201
);`,
        solutionExplanation: "Mentored faculty (202, 203) are in depts 1 and 2, matching students 101, 102, 103, 104, 106.",
      },
    ],
    prerequisiteTopicIds: ["ch-10-multiple-row"],
    relatedTopicIds: ["ch-13-ctes", "ch-10-correlated"],
  },
  {
    topicId: "ch-10-correlated",
    title: "Correlated Subqueries",
    simpleDefinition:
      "A correlated subquery references columns from the outer query, causing the inner query to depend on each outer candidate row.",
    analogy:
      "Checking each student against THEIR OWN department's average rather than the single university-wide average.",
    whyItMatters:
      "Independent subqueries compute one global constant; correlated subqueries answer per-group or per-row questions naturally.",
    explanation:
      "In a correlated subquery, the inner `SELECT` cannot run standalone because its `WHERE` clause refers to an outer table alias (for example, `WHERE s2.department_id = s1.department_id`). Conceptually, for each candidate row of `s1`, the database substitutes `s1.department_id`, evaluates the inner query, and tests the outer predicate.",
    howItWorks:
      "For each row of the outer query, bind the correlated outer attribute(s), evaluate the inner query (often optimized via decorrelation or index lookup by the query planner), and return the scalar or boolean result.",
    whenToUse: [
      "Comparing each row against its own group's `AVG`, `MAX`, or `MIN`.",
      "Driving `EXISTS` / `NOT EXISTS` checks.",
    ],
    terminology: [
      {
        term: "Outer Reference",
        definition: "Column inside the subquery belonging to a table declared in the outer query.",
      },
    ],
    relatedConcepts: ["EXISTS", "NOT EXISTS", "Window Functions"],
    generalSyntax: `SELECT outer.col
FROM table_name AS outer
WHERE outer.metric > (
  SELECT AGG_FUNC(inner.metric)
  FROM table_name AS inner
  WHERE inner.group_col = outer.group_col
);`,
    syntaxComponents: [
      {
        token: "inner.group_col = outer.group_col",
        required: true,
        explanation: "Correlation link binding the inner query to the current outer row.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students scoring above their own department's average",
        problemStatement:
          "Find students whose marks exceed the average marks of their own department.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT s1.student_name, s1.department_id, s1.marks
FROM STUDENTS AS s1
WHERE s1.marks > (
  SELECT AVG(s2.marks)
  FROM STUDENTS AS s2
  WHERE s2.department_id = s1.department_id
);`,
        queryExplanation:
          "Dept 1 avg is 84.0 (Aarav 92 passes); Dept 2 avg is 91.5 (Elena 95 passes, Maya 88 fails); Dept 3 avg is 68.0 (Kabir fails strict >).",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [
            ["Aarav Nair", 1, 92],
            ["Elena Cruz", 2, 95],
          ],
        },
        outputExplanation:
          "Maya Lin (88) passed the global average (83.8) earlier, yet fails her own department's 91.5 average!",
      },
      {
        level: "Intermediate",
        title: "Top scorer(s) in each department",
        problemStatement:
          "Find every student holding the highest marks within their department.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT s1.department_id, s1.student_name, s1.marks
FROM STUDENTS AS s1
WHERE s1.marks = (
  SELECT MAX(s2.marks)
  FROM STUDENTS AS s2
  WHERE s2.department_id = s1.department_id
)
ORDER BY s1.department_id;`,
        queryExplanation:
          "Checks each student's marks against MAX(marks) for their specific department_id.",
        expectedOutput: {
          columns: ["department_id", "student_name", "marks"],
          rows: [
            [1, "Aarav Nair", 92],
            [2, "Elena Cruz", 95],
            [3, "Kabir Verma", 68],
          ],
        },
        outputExplanation: "Selects the department champion from departments 1, 2, and 3.",
      },
    ],
    executionSteps: [
      "Read a candidate row from the outer alias (s1).",
      "Pass s1.department_id into the correlated inner subquery.",
      "Compute AVG/MAX over matching s2 rows.",
      "Compare s1.marks against the returned scalar and emit if TRUE.",
    ],
    commonMistakes: [
      {
        title: "Using the same table name without distinct aliases",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE marks > (SELECT AVG(marks) FROM STUDENTS WHERE department_id = department_id);`,
        whyItOccurs:
          "department_id = department_id resolves both sides to the inner table, matching ALL rows instead of correlating!",
        correctedSql: `SELECT s1.student_name
FROM STUDENTS AS s1
WHERE s1.marks > (
  SELECT AVG(s2.marks) FROM STUDENTS AS s2 WHERE s2.department_id = s1.department_id
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students who are the oldest in their own department.",
        hint: "Compare s1.age = (SELECT MAX(s2.age) FROM STUDENTS s2 WHERE s2.department_id = s1.department_id).",
        solutionSql: `SELECT s1.department_id, s1.student_name, s1.age
FROM STUDENTS AS s1
WHERE s1.age = (
  SELECT MAX(s2.age)
  FROM STUDENTS AS s2
  WHERE s2.department_id = s1.department_id
);`,
        solutionExplanation: "Returns Nora (dept 1, 23), Maya (dept 2, 21), Kabir (dept 3, 21).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find courses whose credits are strictly greater than the minimum credits in their own department.",
        hint: "Correlate COURSES c1 with COURSES c2 on c2.department_id = c1.department_id.",
        solutionSql: `SELECT c1.course_id, c1.course_name, c1.credits
FROM COURSES AS c1
WHERE c1.credits > (
  SELECT MIN(c2.credits)
  FROM COURSES AS c2
  WHERE c2.department_id = c1.department_id
);`,
        solutionExplanation: "In dept 1 (credits 4 and 3), CS101 (4) > min(3), so CS101 is returned.",
      },
      {
        difficulty: "Challenge",
        prompt: "Display each student's name alongside their total enrollment count using a correlated scalar subquery in SELECT.",
        hint: "SELECT s.student_name, (SELECT COUNT(*) FROM ENROLLMENTS e WHERE e.student_id = s.student_id) AS courses.",
        solutionSql: `SELECT s.student_name,
       (SELECT COUNT(*)
        FROM ENROLLMENTS AS e
        WHERE e.student_id = s.student_id) AS courses_taken
FROM STUDENTS AS s
ORDER BY s.student_id;`,
        solutionExplanation: "Returns 2, 1, 1, 2, 0, 0 for students 101..106 cleanly.",
      },
    ],
    prerequisiteTopicIds: ["ch-10-nested"],
    relatedTopicIds: ["ch-10-exists", "ch-13-window-functions"],
  },
  {
    topicId: "ch-10-exists",
    title: "EXISTS",
    simpleDefinition:
      "EXISTS tests whether a correlated subquery returns at least one matching row, evaluating immediately to TRUE or FALSE.",
    analogy:
      "Asking 'Does this student have ANY grade on file?'—as soon as you spot one grade slip, you say YES without counting the rest.",
    whyItMatters:
      "EXISTS short-circuits on the first matching row and avoids duplicate rows that an INNER JOIN produces when a parent has many children.",
    explanation:
      "`EXISTS (subquery)` returns `TRUE` if the subquery yields 1 or more rows, and `FALSE` if it yields 0 rows. What columns appear in the inner `SELECT` (`SELECT 1`, `SELECT *`) does not matter—only whether a row exists.",
    howItWorks:
      "For each outer row, the DBMS probes the inner subquery and stops immediately upon finding the first matching row (semi-join optimization).",
    whenToUse: [
      "Checking whether a parent record has at least one child record without duplicating parent rows.",
      "High-performance existence checks over large child tables.",
    ],
    terminology: [
      {
        term: "Semi-Join",
        definition: "Relational operation returning outer rows that have at least one match in an inner table, without multiplying rows.",
      },
    ],
    relatedConcepts: ["NOT EXISTS", "Correlated Subqueries", "IN"],
    generalSyntax: `SELECT outer.col
FROM outer_table AS outer
WHERE EXISTS (
  SELECT 1
  FROM inner_table AS inner
  WHERE inner.key = outer.key
);`,
    syntaxComponents: [
      {
        token: "EXISTS (SELECT 1 ...)",
        required: true,
        explanation: "Boolean predicate returning TRUE if >= 1 row matches inside.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS", "DEPARTMENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students with at least one enrollment",
        problemStatement:
          "Find every student who is enrolled in at least one course.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT s.student_id, s.student_name
FROM STUDENTS AS s
WHERE EXISTS (
  SELECT 1
  FROM ENROLLMENTS AS e
  WHERE e.student_id = s.student_id
)
ORDER BY s.student_id;`,
        queryExplanation:
          "Short-circuits as soon as one matching enrollment exists for each student.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [101, "Aarav Nair"],
            [102, "Maya Lin"],
            [103, "Rohan Patel"],
            [104, "Elena Cruz"],
          ],
        },
        outputExplanation: "Returns each enrolled student exactly once.",
      },
      {
        level: "Intermediate",
        title: "Departments that have at least one faculty member",
        problemStatement: "Find departments represented in FACULTY.",
        inputTables: ["DEPARTMENTS", "FACULTY"],
        sqlQuery: `SELECT d.department_id, d.department_name
FROM DEPARTMENTS AS d
WHERE EXISTS (
  SELECT 1
  FROM FACULTY AS f
  WHERE f.department_id = d.department_id
);`,
        queryExplanation: "Departments 1, 2, and 3 have faculty; Mathematics (4) returns 0 inner rows.",
        expectedOutput: {
          columns: ["department_id", "department_name"],
          rows: [
            [1, "Computer Science"],
            [2, "Data Science"],
            [3, "Electronics"],
          ],
        },
        outputExplanation: "Excludes Mathematics cleanly.",
      },
    ],
    executionSteps: [
      "Take an outer row.",
      "Probe inner subquery with outer correlation key.",
      "Stop on first match -> TRUE; if exhausted with 0 matches -> FALSE.",
    ],
    commonMistakes: [
      {
        title: "Forgetting the correlation WHERE inside EXISTS",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE EXISTS (SELECT 1 FROM ENROLLMENTS);`,
        whyItOccurs:
          "Without e.student_id = s.student_id, ENROLLMENTS is non-empty so EXISTS is TRUE for EVERY student (including 105 and 106)!",
        correctedSql: `SELECT s.student_name
FROM STUDENTS AS s
WHERE EXISTS (
  SELECT 1 FROM ENROLLMENTS AS e WHERE e.student_id = s.student_id
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find courses that have at least one enrollment using EXISTS.",
        hint: "Correlate e.course_id = c.course_id.",
        solutionSql: `SELECT c.course_id, c.course_name
FROM COURSES AS c
WHERE EXISTS (
  SELECT 1 FROM ENROLLMENTS AS e WHERE e.course_id = c.course_id
);`,
        solutionExplanation: "Returns CS101, CS204, and DS105.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find students who earned at least one 'A' grade using EXISTS.",
        hint: "Include e.grade = 'A' inside the EXISTS subquery.",
        solutionSql: `SELECT s.student_id, s.student_name
FROM STUDENTS AS s
WHERE EXISTS (
  SELECT 1 FROM ENROLLMENTS AS e
  WHERE e.student_id = s.student_id AND e.grade = 'A'
);`,
        solutionExplanation: "Returns Aarav (101), Maya (102), and Elena (104).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find departments that have at least one student scoring above 90.",
        hint: "Correlate STUDENTS s with DEPARTMENTS d and require s.marks > 90.",
        solutionSql: `SELECT d.department_id, d.department_name
FROM DEPARTMENTS AS d
WHERE EXISTS (
  SELECT 1 FROM STUDENTS AS s
  WHERE s.department_id = d.department_id AND s.marks > 90
);`,
        solutionExplanation: "Returns Computer Science (Aarav 92) and Data Science (Elena 95).",
      },
    ],
    prerequisiteTopicIds: ["ch-10-correlated"],
    relatedTopicIds: ["ch-10-not-exists", "ch-10-multiple-row"],
  },
  {
    topicId: "ch-10-not-exists",
    title: "NOT EXISTS",
    simpleDefinition:
      "NOT EXISTS checks that a correlated subquery returns zero rows, making it the safest way to find unmatched records even when NULLs are present.",
    analogy:
      "Confirming that a student has ZERO overdue library books before clearing them for graduation.",
    whyItMatters:
      "Unlike `NOT IN`, `NOT EXISTS` never breaks when the inner table contains `NULL` values.",
    explanation:
      "`NOT EXISTS (subquery)` evaluates to `TRUE` when the inner query returns 0 rows and `FALSE` as soon as 1 row matches. Because `EXISTS`/`NOT EXISTS` test row existence rather than value equality (`<> NULL`), `NULL`s in unrelated columns never cause the whole query to return empty.",
    howItWorks:
      "Performs an anti-semi-join: keeps an outer row only when no inner row satisfies the correlated predicate.",
    whenToUse: [
      "Finding records with zero related children (unenrolled students, empty departments).",
      "Always prefer `NOT EXISTS` over `NOT IN` when the inner column can contain `NULL`.",
    ],
    terminology: [
      {
        term: "NULL-Safe Anti-Join",
        definition: "NOT EXISTS or LEFT JOIN ... IS NULL pattern immune to three-valued NULL traps.",
      },
    ],
    relatedConcepts: ["EXISTS", "LEFT JOIN", "IS NULL"],
    generalSyntax: `SELECT outer.col
FROM outer_table AS outer
WHERE NOT EXISTS (
  SELECT 1
  FROM inner_table AS inner
  WHERE inner.key = outer.key
);`,
    syntaxComponents: [
      {
        token: "NOT EXISTS (...)",
        required: true,
        explanation: "Returns TRUE strictly when the inner query produces 0 rows.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students not enrolled in any course",
        problemStatement: "Find students who have zero entries in ENROLLMENTS.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT s.student_id, s.student_name
FROM STUDENTS AS s
WHERE NOT EXISTS (
  SELECT 1
  FROM ENROLLMENTS AS e
  WHERE e.student_id = s.student_id
);`,
        queryExplanation:
          "Only Kabir (105) and Nora (106) produce 0 inner matches.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [105, "Kabir Verma"],
            [106, "Nora Singh"],
          ],
        },
        outputExplanation: "Returns Kabir Verma and Nora Singh.",
      },
      {
        level: "Intermediate",
        title: "NULL-safe mentor check on FACULTY",
        problemStatement:
          "Find faculty members who do not mentor anyone else—without needing an IS NOT NULL guard.",
        inputTables: ["FACULTY"],
        sqlQuery: `SELECT f1.faculty_id, f1.faculty_name
FROM FACULTY AS f1
WHERE NOT EXISTS (
  SELECT 1
  FROM FACULTY AS f2
  WHERE f2.mentor_id = f1.faculty_id
);`,
        queryExplanation:
          "Because f2.mentor_id = f1.faculty_id is FALSE/UNKNOWN for Dr. Meera Rao's NULL mentor_id, it does not poison NOT EXISTS!",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name"],
          rows: [
            [203, "Dr. Clara Kim"],
            [204, "Prof. Vikram Das"],
          ],
        },
        outputExplanation: "Safely returns Clara and Vikram where naive NOT IN returned 0 rows.",
      },
    ],
    executionSteps: [
      "Take an outer candidate row.",
      "Evaluate the correlated inner query.",
      "If 0 rows match, NOT EXISTS is TRUE and the outer row is emitted.",
    ],
    commonMistakes: [
      {
        title: "Using NOT IN on nullable columns instead of NOT EXISTS",
        incorrectSql: `SELECT faculty_name FROM FACULTY WHERE faculty_id NOT IN (SELECT mentor_id FROM FACULTY);`,
        whyItOccurs:
          "A single NULL in mentor_id makes NOT IN return an empty set.",
        correctedSql: `SELECT f1.faculty_name FROM FACULTY AS f1
WHERE NOT EXISTS (SELECT 1 FROM FACULTY AS f2 WHERE f2.mentor_id = f1.faculty_id);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find departments with zero students using NOT EXISTS.",
        hint: "Correlate STUDENTS s with DEPARTMENTS d on department_id.",
        solutionSql: `SELECT d.department_id, d.department_name
FROM DEPARTMENTS AS d
WHERE NOT EXISTS (
  SELECT 1 FROM STUDENTS AS s WHERE s.department_id = d.department_id
);`,
        solutionExplanation: "Returns department 4 (Mathematics).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find courses that have no enrollments using NOT EXISTS.",
        hint: "Correlate ENROLLMENTS e with COURSES c on course_id.",
        solutionSql: `SELECT c.course_id, c.course_name
FROM COURSES AS c
WHERE NOT EXISTS (
  SELECT 1 FROM ENROLLMENTS AS e WHERE e.course_id = c.course_id
);`,
        solutionExplanation: "Returns EC110 and MA102.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students who have NEVER received a 'B' grade (including students with 0 enrollments).",
        hint: "Check NOT EXISTS for enrollments with e.student_id = s.student_id AND e.grade = 'B'.",
        solutionSql: `SELECT s.student_id, s.student_name
FROM STUDENTS AS s
WHERE NOT EXISTS (
  SELECT 1 FROM ENROLLMENTS AS e
  WHERE e.student_id = s.student_id AND e.grade = 'B'
);`,
        solutionExplanation: "Returns Aarav (101), Maya (102), Kabir (105), and Nora (106).",
      },
    ],
    prerequisiteTopicIds: ["ch-10-exists"],
    relatedTopicIds: ["ch-05-is-null", "ch-09-left-join"],
  },
  {
    topicId: "ch-10-any",
    title: "ANY",
    simpleDefinition:
      "ANY compares a scalar value against a subquery list and returns TRUE if the comparison holds for AT LEAST ONE value returned by the subquery.",
    analogy:
      "Qualifying for a prize if your score beats AT LEAST ONE score in the rival department.",
    whyItMatters:
      "`> ANY` means 'greater than the minimum', `< ANY` means 'less than the maximum', and `= ANY` is equivalent to `IN` (supported in PostgreSQL and MySQL).",
    explanation:
      "ANSI SQL provides `ANY` (and its synonym `SOME`) to pair standard comparison operators (`=`, `>`, `>=`, `<`, `<=`, `<>`) with multi-row subqueries. For instance, `marks > ANY (88, 95)` evaluates to `marks > 88 OR marks > 95`, which succeeds whenever `marks > 88`! (Note: SQLite does not support `ANY`/`ALL` syntax directly; in SQLite you write `> (SELECT MIN(...))` or `EXISTS`.)",
    howItWorks:
      "The subquery produces a set of values; if at least one element satisfies `outer_val <op> inner_val`, the predicate is `TRUE`.",
    whenToUse: [
      "Expressing 'exceeds at least one benchmark' (`> ANY`) in PostgreSQL/MySQL.",
      "Writing portable SQL with `> (SELECT MIN(...))` when targeting SQLite as well.",
    ],
    terminology: [
      {
        term: "Existential Quantifier",
        definition: "Logical condition requiring at least one element of a set to satisfy a comparison.",
      },
    ],
    relatedConcepts: ["ALL", "MIN", "IN"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name > ANY (SELECT column FROM other_table);
-- Portable SQLite equivalent: WHERE column_name > (SELECT MIN(column) FROM other_table)`,
    syntaxComponents: [
      {
        token: "> ANY (...)",
        required: true,
        explanation: "TRUE if outer value is greater than at least one value in the subquery result.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students scoring higher than at least one Data Science student",
        problemStatement:
          "Find students outside Data Science (dept 2: marks 88, 95) who scored higher than at least one Data Science student.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE department_id <> 2
  AND marks > ANY (
    SELECT marks FROM STUDENTS WHERE department_id = 2
  );`,
        queryExplanation:
          "Dept 2 marks are (88, 95). Only Aarav Nair (92) is > 88 (even though 92 < 95).",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [["Aarav Nair", 1, 92]],
        },
        outputExplanation: "92 > 88 is TRUE, so > ANY succeeds for Aarav Nair.",
      },
      {
        level: "Intermediate",
        title: "Portable SQLite equivalent using MIN",
        problemStatement:
          "Write the same logic so it also runs on engines like SQLite without ANY syntax.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE department_id <> 2
  AND marks > (
    SELECT MIN(marks) FROM STUDENTS WHERE department_id = 2
  );`,
        queryExplanation: "Beating at least one value is mathematically identical to beating MIN.",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [["Aarav Nair", 1, 92]],
        },
        outputExplanation: "Returns Aarav Nair cleanly across PostgreSQL, MySQL, and SQLite.",
      },
    ],
    executionSteps: [
      "Evaluate the inner subquery to obtain the target set (e.g., 88, 95).",
      "Compare each outer row's value against elements in the set.",
      "Emit the outer row if at least one comparison returns TRUE.",
    ],
    commonMistakes: [
      {
        title: "Confusing <> ANY with NOT IN",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE department_id <> ANY (SELECT department_id FROM COURSES WHERE credits = 3);`,
        whyItOccurs:
          "<> ANY (1, 3) means 'not equal to 1 OR not equal to 3', which is TRUE for EVERY number (1 <> 3 is TRUE, 3 <> 1 is TRUE)!",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE department_id NOT IN (SELECT department_id FROM COURSES WHERE credits = 3);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "What is `= ANY (1, 2)` equivalent to in standard SQL?",
        hint: "Compare with IN (1, 2).",
        solutionSql: `SELECT student_name, department_id
FROM STUDENTS
WHERE department_id IN (1, 2);`,
        solutionExplanation: "= ANY is strictly equivalent to IN.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find students scoring lower than AT LEAST ONE Computer Science student (marks: 92, 76) using `< ANY`.",
        hint: "Compare against (SELECT marks FROM STUDENTS WHERE department_id = 1 AND marks IS NOT NULL).",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks < ANY (
  SELECT marks FROM STUDENTS WHERE department_id = 1 AND marks IS NOT NULL
);`,
        solutionExplanation: "Everyone with marks < 92 (Maya 88, Rohan 76, Kabir 68) qualifies.",
      },
      {
        difficulty: "Challenge",
        prompt: "Rewrite `< ANY` from the previous exercise using a portable `MAX(...)` scalar subquery.",
        hint: "Less than ANY equals less than MAX.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks < (
  SELECT MAX(marks) FROM STUDENTS WHERE department_id = 1
);`,
        solutionExplanation: "Returns Maya (88), Rohan (76), and Kabir (68) across every SQL dialect.",
      },
    ],
    prerequisiteTopicIds: ["ch-10-multiple-row"],
    relatedTopicIds: ["ch-10-all", "ch-07-min"],
  },
  {
    topicId: "ch-10-all",
    title: "ALL",
    simpleDefinition:
      "ALL compares a scalar value against a subquery list and returns TRUE only if the comparison holds for EVERY SINGLE value returned by the subquery.",
    analogy:
      "Becoming overall champion requires beating EVERY single competitor's score, not just one.",
    whyItMatters:
      "`> ALL` means 'greater than the maximum', `< ALL` means 'less than the minimum', and `<> ALL` is equivalent to `NOT IN`.",
    explanation:
      "Unlike `ANY`, `ALL` requires universal satisfaction: `marks > ALL (76, 92)` holds only if `marks > 76 AND marks > 92` (i.e., `marks > 92`). Beware of `NULL`s inside an `ALL` subquery: if any inner row is `NULL`, `x > NULL` is `UNKNOWN`, causing `> ALL` to evaluate to `UNKNOWN` and return zero rows! Always filter `WHERE inner_col IS NOT NULL` inside `ALL` subqueries.",
    howItWorks:
      "The DBMS tests `outer_val <op> inner_val` across every element returned by the inner query; if all return `TRUE` (or the inner query is empty), the outer row qualifies.",
    whenToUse: [
      "Finding values strictly greater than every value in another group (`> ALL`).",
      "Using portable `> (SELECT MAX(...))` when targeting SQLite as well as PostgreSQL/MySQL.",
    ],
    terminology: [
      {
        term: "Universal Quantifier",
        definition: "Logical condition requiring every element of a set to satisfy a comparison.",
      },
    ],
    relatedConcepts: ["ANY", "MAX", "NOT EXISTS"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name > ALL (
  SELECT inner_col FROM other_table WHERE inner_col IS NOT NULL
);`,
    syntaxComponents: [
      {
        token: "> ALL (...)",
        required: true,
        explanation: "TRUE only if outer value beats every non-null value returned by the subquery.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students beating ALL Computer Science students",
        problemStatement:
          "Find students who scored strictly higher than every graded Computer Science student (92, 76).",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE marks > ALL (
  SELECT marks
  FROM STUDENTS
  WHERE department_id = 1 AND marks IS NOT NULL
);`,
        queryExplanation:
          "Inner non-null marks in dept 1 are (92, 76). Only Elena Cruz (95) exceeds every value.",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [["Elena Cruz", 2, 95]],
        },
        outputExplanation:
          "Without marks IS NOT NULL, Nora's NULL in dept 1 would cause ALL to return 0 rows!",
      },
      {
        level: "Intermediate",
        title: "Portable SQLite equivalent using MAX",
        problemStatement:
          "Express the same query using MAX(marks) for universal compatibility.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE marks > (
  SELECT MAX(marks) FROM STUDENTS WHERE department_id = 1
);`,
        queryExplanation: "MAX automatically ignores NULLs and returns 92.",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [["Elena Cruz", 2, 95]],
        },
        outputExplanation: "Returns Elena Cruz (95) safely on every SQL engine.",
      },
    ],
    executionSteps: [
      "Evaluate the inner subquery (filtering out NULLs).",
      "Verify the outer value satisfies the operator against every inner value.",
      "Emit qualifying outer rows.",
    ],
    commonMistakes: [
      {
        title: "Forgetting IS NOT NULL inside an ALL subquery",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE marks > ALL (SELECT marks FROM STUDENTS WHERE department_id = 1);`,
        whyItOccurs:
          "Nora Singh (dept 1) has NULL marks, so `95 > NULL` is UNKNOWN and `ALL` fails!",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE marks > ALL (SELECT marks FROM STUDENTS WHERE department_id = 1 AND marks IS NOT NULL);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students scoring strictly lower than ALL Data Science students (88, 95) using `< ALL`.",
        hint: "Compare marks < ALL (SELECT marks FROM STUDENTS WHERE department_id = 2).",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks < ALL (
  SELECT marks FROM STUDENTS WHERE department_id = 2
);`,
        solutionExplanation: "Returns Rohan (76) and Kabir (68).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Rewrite the previous `< ALL` query using `MIN(marks)` so it works identically in SQLite.",
        hint: "Less than ALL equals less than MIN.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks < (
  SELECT MIN(marks) FROM STUDENTS WHERE department_id = 2
);`,
        solutionExplanation: "MIN in dept 2 is 88; returns Rohan (76) and Kabir (68).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students whose age is >= ALL students in the university (finding the oldest student(s)).",
        hint: "Use age >= ALL (SELECT age FROM STUDENTS).",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
WHERE age >= ALL (SELECT age FROM STUDENTS);`,
        solutionExplanation: "Returns Nora Singh (23).",
      },
    ],
    prerequisiteTopicIds: ["ch-10-any"],
    relatedTopicIds: ["ch-07-max", "ch-10-not-exists"],
  },
];

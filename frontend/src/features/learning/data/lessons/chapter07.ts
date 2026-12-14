import type { LessonContent } from "@/types/lesson";

export const CHAPTER_07_LESSONS: LessonContent[] = [
  {
    topicId: "ch-07-count",
    title: "COUNT",
    simpleDefinition:
      "COUNT is an aggregate function that returns the number of rows (with `COUNT(*)`) or non-null column values (with `COUNT(column)`).",
    analogy:
      "Counting how many students are enrolled in a class vs. counting how many of those students actually turned in an exam paper.",
    whyItMatters:
      "COUNT powers every headcount, inventory count, and group-size metric in SQL—and knowing `COUNT(*)` vs `COUNT(col)` prevents silent off-by-one bugs on NULL columns.",
    explanation:
      "`COUNT(*)` counts every row in the result or group regardless of NULL cells. `COUNT(column)` counts only rows where `column IS NOT NULL`. Adding `DISTINCT` inside (`COUNT(DISTINCT column)`) counts how many unique non-null values exist.",
    howItWorks:
      "The DBMS scans matching rows (or groups) and increments a counter for every row (`*`) or every non-null cell (`column`).",
    whenToUse: [
      "Counting total records in a table or per group (`COUNT(*)`).",
      "Counting how many rows actually have a populated nullable attribute (`COUNT(marks)`).",
    ],
    terminology: [
      {
        term: "Aggregate Function",
        definition: "Function collapsing multiple rows into a single summary value.",
      },
      {
        term: "COUNT(*) vs COUNT(col)",
        definition: "COUNT(*) includes rows with NULLs; COUNT(col) skips rows where col is NULL.",
      },
    ],
    relatedConcepts: ["SUM", "AVG", "GROUP BY", "DISTINCT"],
    generalSyntax: `SELECT COUNT(*) AS total_rows,
       COUNT(column_name) AS non_null_rows,
       COUNT(DISTINCT column_name) AS unique_values
FROM table_name;`,
    syntaxComponents: [
      {
        token: "COUNT(*)",
        required: true,
        explanation: "Counts all rows including rows containing NULLs.",
      },
      {
        token: "COUNT(column_name)",
        required: false,
        explanation: "Counts only non-null entries in column_name.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Compare COUNT(*) vs COUNT(marks) vs COUNT(DISTINCT city)",
        problemStatement:
          "Count total students, graded students, and unique cities represented in STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT COUNT(*) AS total_students,
       COUNT(marks) AS graded_students,
       COUNT(DISTINCT city) AS unique_cities
FROM STUDENTS;`,
        queryExplanation:
          "Nora Singh has NULL marks, and Bengaluru appears twice, demonstrating all three COUNT forms.",
        expectedOutput: {
          columns: ["total_students", "graded_students", "unique_cities"],
          rows: [[6, 5, 5]],
        },
        outputExplanation:
          "6 total student rows, 5 non-null marks, and 5 distinct cities.",
      },
      {
        level: "Intermediate",
        title: "Count filtered enrollments",
        problemStatement: "Count how many 'A' grades were awarded in ENROLLMENTS.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `SELECT COUNT(*) AS a_grades
FROM ENROLLMENTS
WHERE grade = 'A';`,
        queryExplanation: "WHERE filters to the 4 'A' rows before COUNT(*) runs.",
        expectedOutput: {
          columns: ["a_grades"],
          rows: [[4]],
        },
        outputExplanation: "Returns 4.",
      },
    ],
    executionSteps: [
      "Filter rows using WHERE (if specified).",
      "Group rows using GROUP BY (or treat all rows as 1 group).",
      "Evaluate COUNT(*) or COUNT(col) across each group.",
    ],
    commonMistakes: [
      {
        title: "Using COUNT(nullable_col) when you wanted total row count",
        incorrectSql: `SELECT COUNT(marks) FROM STUDENTS; -- expecting 6 total students`,
        whyItOccurs:
          "COUNT(marks) ignores Nora Singh because her marks are NULL, returning 5 instead of 6.",
        correctedSql: `SELECT COUNT(*) FROM STUDENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Count the total number of courses in COURSES.",
        hint: "Use COUNT(*) FROM COURSES.",
        solutionSql: `SELECT COUNT(*) AS total_courses
FROM COURSES;`,
        solutionExplanation: "Returns 5.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Count how many faculty members have an assigned mentor (non-null mentor_id).",
        hint: "Use COUNT(mentor_id) on FACULTY.",
        solutionSql: `SELECT COUNT(mentor_id) AS mentored_faculty
FROM FACULTY;`,
        solutionExplanation: "Skips Dr. Meera Rao (NULL), returning 3.",
      },
      {
        difficulty: "Challenge",
        prompt: "Count how many distinct students appear in ENROLLMENTS.",
        hint: "Use COUNT(DISTINCT student_id).",
        solutionSql: `SELECT COUNT(DISTINCT student_id) AS active_students
FROM ENROLLMENTS;`,
        solutionExplanation: "Returns 4 unique students (101, 102, 103, 104).",
      },
    ],
    prerequisiteTopicIds: ["ch-04-distinct", "ch-05-where"],
    relatedTopicIds: ["ch-07-sum", "ch-08-group-by"],
  },
  {
    topicId: "ch-07-sum",
    title: "SUM",
    simpleDefinition:
      "SUM is an aggregate function that adds up all non-null numeric values in a column or expression.",
    analogy:
      "Adding every item on a store receipt—skipping any blank lines—to compute the grand total.",
    whyItMatters:
      "Financial totals, credit hours, inventory quantities, and cumulative points depend on SUM.",
    explanation:
      "`SUM(expression)` adds numeric values across all rows in a group while automatically ignoring `NULL`s. If every row in the matched group has `NULL` (or zero rows match `WHERE`), `SUM` returns `NULL`—not `0` (use `COALESCE(SUM(col), 0)` when you want `0`).",
    howItWorks:
      "Iterates through non-null numeric values in the group, accumulating their arithmetic total.",
    whenToUse: [
      "Summing course credits, total marks, revenue, or hours.",
      "Calculating totals per department or per student via `GROUP BY`.",
    ],
    terminology: [
      {
        term: "NULL Ignorance",
        definition: "Standard behavior where aggregates skip NULL cells instead of turning the sum into NULL.",
      },
    ],
    relatedConcepts: ["COUNT", "AVG", "GROUP BY"],
    generalSyntax: `SELECT SUM(numeric_column) AS total_value
FROM table_name
[WHERE condition];`,
    syntaxComponents: [
      {
        token: "SUM(numeric_column)",
        required: true,
        explanation: "Numeric column or expression whose non-null values are summed.",
      },
    ],
    universityTableIds: ["COURSES", "STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Total credits across all courses",
        problemStatement: "Compute the combined credit value of all courses in COURSES.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT SUM(credits) AS total_credits
FROM COURSES;`,
        queryExplanation: "Sums 4 + 3 + 4 + 3 + 4.",
        expectedOutput: {
          columns: ["total_credits"],
          rows: [[18]],
        },
        outputExplanation: "All 5 courses total 18 credits.",
      },
      {
        level: "Intermediate",
        title: "Total marks per department",
        problemStatement: "Calculate the sum of marks in STUDENTS for department 1.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT SUM(marks) AS cs_total_marks
FROM STUDENTS
WHERE department_id = 1;`,
        queryExplanation:
          "Adds Aarav (92) + Rohan (76), ignoring Nora (NULL).",
        expectedOutput: {
          columns: ["cs_total_marks"],
          rows: [[168]],
        },
        outputExplanation: "Returns 168 without failing on Nora's NULL.",
      },
    ],
    executionSteps: [
      "Filter rows using WHERE.",
      "Ignore rows where the target expression is NULL.",
      "Accumulate numeric sum and emit one aggregate row (or one per group).",
    ],
    commonMistakes: [
      {
        title: "Expecting SUM on zero matching rows to return 0",
        incorrectSql: `SELECT SUM(marks) FROM STUDENTS WHERE department_id = 4; -- returns NULL, not 0`,
        whyItOccurs:
          "The sum of an empty set in SQL is NULL unless wrapped in COALESCE.",
        correctedSql: `SELECT COALESCE(SUM(marks), 0) AS dept_marks FROM STUDENTS WHERE department_id = 4;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Calculate the total marks across all graded students in STUDENTS.",
        hint: "Use SUM(marks) FROM STUDENTS.",
        solutionSql: `SELECT SUM(marks) AS all_marks
FROM STUDENTS;`,
        solutionExplanation: "92 + 88 + 76 + 95 + 68 = 419.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Compute total credits offered by Computer Science (department_id = 1) in COURSES.",
        hint: "Filter WHERE department_id = 1 before SUM(credits).",
        solutionSql: `SELECT SUM(credits) AS cs_credits
FROM COURSES
WHERE department_id = 1;`,
        solutionExplanation: "CS101 (4) + CS204 (3) = 7.",
      },
      {
        difficulty: "Challenge",
        prompt: "Calculate the total course credits Aarav Nair (student_id = 101) is enrolled in.",
        hint: "Join ENROLLMENTS and COURSES on course_id and filter e.student_id = 101.",
        solutionSql: `SELECT SUM(c.credits) AS enrolled_credits
FROM ENROLLMENTS AS e
INNER JOIN COURSES AS c
  ON e.course_id = c.course_id
WHERE e.student_id = 101;`,
        solutionExplanation: "Aarav takes CS101 (4) + CS204 (3) = 7 credits.",
      },
    ],
    prerequisiteTopicIds: ["ch-07-count"],
    relatedTopicIds: ["ch-07-avg", "ch-08-group-by"],
  },
  {
    topicId: "ch-07-avg",
    title: "AVG",
    simpleDefinition:
      "AVG computes the arithmetic mean (`SUM(col) / COUNT(col)`) of all non-null values in a numeric column.",
    analogy:
      "Calculating the class average test score by dividing the sum of graded papers by the number of students who actually took the test.",
    whyItMatters:
      "AVG automatically skips NULLs instead of treating missing scores as zero, which is crucial for accurate analytics.",
    explanation:
      "`AVG(col)` adds every non-null value and divides by `COUNT(col)` (NOT `COUNT(*)`!). For `STUDENTS`, 5 students have marks summing to 419 while Nora Singh has `NULL` marks, so `AVG(marks)` computes `419 / 5 = 83.8`, not `419 / 6 = 69.83`. If missing values should count as `0`, explicitly wrap the column: `AVG(COALESCE(marks, 0))`.",
    howItWorks:
      "Accumulates both `sum` and `non_null_count` across matching rows, then divides `sum / non_null_count` as a floating/decimal result.",
    whenToUse: [
      "Average marks, average course credits, or department benchmarks.",
      "Comparing individual rows against an overall average via subqueries.",
    ],
    terminology: [
      {
        term: "Arithmetic Mean",
        definition: "Sum of non-null values divided by the count of non-null values.",
      },
    ],
    relatedConcepts: ["SUM", "COUNT", "Single-row Subqueries"],
    generalSyntax: `SELECT AVG(numeric_column) AS average_value
FROM table_name
[WHERE condition];`,
    syntaxComponents: [
      {
        token: "AVG(numeric_column)",
        required: true,
        explanation: "Computes mean over non-null numeric entries.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "University-wide average marks",
        problemStatement: "Compute the average marks of graded students in STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT AVG(marks) AS avg_marks
FROM STUDENTS;`,
        queryExplanation: "Divides 419 by 5 non-null rows (skipping Nora's NULL).",
        expectedOutput: {
          columns: ["avg_marks"],
          rows: [[83.8]],
        },
        outputExplanation: "Returns 83.8.",
      },
      {
        level: "Intermediate",
        title: "Average marks per department",
        problemStatement: "Calculate each department's average student marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, AVG(marks) AS dept_avg
FROM STUDENTS
GROUP BY department_id
ORDER BY department_id;`,
        queryExplanation: "Evaluates AVG independently inside each department bucket.",
        expectedOutput: {
          columns: ["department_id", "dept_avg"],
          rows: [
            [1, 84.0],
            [2, 91.5],
            [3, 68.0],
          ],
        },
        outputExplanation: "Dept 1: (92+76)/2 = 84.0; Dept 2: (88+95)/2 = 91.5; Dept 3: 68.0.",
      },
    ],
    executionSteps: [
      "Filter rows with WHERE and group with GROUP BY.",
      "Track non-null sum and non-null count per group.",
      "Compute sum / count as the group's average.",
    ],
    commonMistakes: [
      {
        title: "Trying to filter by AVG() inside WHERE",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE marks > AVG(marks);`,
        whyItOccurs:
          "Aggregate functions cannot appear directly inside WHERE because WHERE runs before aggregation.",
        correctedSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks > (SELECT AVG(marks) FROM STUDENTS);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Calculate the average number of credits across all courses in COURSES.",
        hint: "Use AVG(credits) FROM COURSES.",
        solutionSql: `SELECT AVG(credits) AS avg_credits
FROM COURSES;`,
        solutionExplanation: "18 / 5 = 3.6.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Calculate the average age of students living in Bengaluru.",
        hint: "Filter WHERE city = 'Bengaluru' before AVG(age).",
        solutionSql: `SELECT AVG(age) AS bengaluru_avg_age
FROM STUDENTS
WHERE city = 'Bengaluru';`,
        solutionExplanation: "(20 + 20) / 2 = 20.0.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find all students whose marks exceed the university average (83.8).",
        hint: "Compare marks against a scalar subquery (SELECT AVG(marks) FROM STUDENTS).",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks > (SELECT AVG(marks) FROM STUDENTS);`,
        solutionExplanation: "Returns Aarav (92), Maya (88), and Elena (95).",
      },
    ],
    prerequisiteTopicIds: ["ch-07-sum"],
    relatedTopicIds: ["ch-10-single-row", "ch-08-having"],
  },
  {
    topicId: "ch-07-min",
    title: "MIN",
    simpleDefinition:
      "MIN returns the smallest non-null value in a column—lowest number, earliest date, or first string alphabetically.",
    analogy:
      "Finding the lowest exam score or the alphabetically earliest student name on a roster.",
    whyItMatters:
      "Identifies floor thresholds, earliest timestamps, and minimum scores without having to sort and slice an entire table.",
    explanation:
      "`MIN(expression)` scans all non-null values in a group and keeps the smallest according to the column's data type. Like all aggregates, it ignores `NULL`s and returns `NULL` only if no non-null values exist.",
    howItWorks:
      "Initializes running minimum from the first non-null value and updates whenever a smaller value appears (or reads the first entry of a B-tree index instantly).",
    whenToUse: [
      "Finding minimum marks, lowest age, or earliest enrollment.",
      "Combining `MIN` and `MAX` in one query to inspect data ranges.",
    ],
    terminology: [
      {
        term: "Minimum Bound",
        definition: "Smallest non-null value under numeric, chronological, or lexicographic ordering.",
      },
    ],
    relatedConcepts: ["MAX", "ORDER BY", "GROUP BY"],
    generalSyntax: `SELECT MIN(column_name) AS min_value
FROM table_name;`,
    syntaxComponents: [
      {
        token: "MIN(column_name)",
        required: true,
        explanation: "Column or expression from which the smallest non-null value is extracted.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Lowest exam score and youngest age",
        problemStatement: "Find the lowest marks and youngest student age in STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT MIN(marks) AS lowest_marks, MIN(age) AS youngest_age
FROM STUDENTS;`,
        queryExplanation: "Ignores Nora's NULL marks and finds minimum across non-null cells.",
        expectedOutput: {
          columns: ["lowest_marks", "youngest_age"],
          rows: [[68, 20]],
        },
        outputExplanation: "Kabir holds 68 marks; Aarav and Elena are age 20.",
      },
      {
        level: "Intermediate",
        title: "Minimum marks per department",
        problemStatement: "Find the lowest marks recorded in each department.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, MIN(marks) AS min_marks
FROM STUDENTS
GROUP BY department_id
ORDER BY department_id;`,
        queryExplanation: "Computes MIN(marks) separately for departments 1, 2, and 3.",
        expectedOutput: {
          columns: ["department_id", "min_marks"],
          rows: [
            [1, 76],
            [2, 88],
            [3, 68],
          ],
        },
        outputExplanation: "Dept 1 min is Rohan (76), Dept 2 min is Maya (88), Dept 3 min is Kabir (68).",
      },
    ],
    executionSteps: [
      "Filter rows using WHERE and group if GROUP BY is present.",
      "Skip NULL values and track the smallest value seen.",
      "Emit the minimum value per group.",
    ],
    commonMistakes: [
      {
        title: "Selecting a non-grouped column alongside MIN() expecting the matching row",
        incorrectSql: `SELECT student_name, MIN(marks) FROM STUDENTS;`,
        whyItOccurs:
          "Standard SQL forbids mixing ungrouped student_name with aggregate MIN(marks), and engines like SQLite may return an arbitrary name rather than Kabir Verma.",
        correctedSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks = (SELECT MIN(marks) FROM STUDENTS);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find the minimum number of credits in COURSES.",
        hint: "Use MIN(credits).",
        solutionSql: `SELECT MIN(credits) AS min_credits
FROM COURSES;`,
        solutionExplanation: "Returns 3.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find the alphabetically earliest student_name in STUDENTS.",
        hint: "MIN works on text columns too.",
        solutionSql: `SELECT MIN(student_name) AS first_alphabetical
FROM STUDENTS;`,
        solutionExplanation: "Returns 'Aarav Nair'.",
      },
      {
        difficulty: "Challenge",
        prompt: "Return the full student row (name, city, marks) for the student with the lowest marks.",
        hint: "Match marks = (SELECT MIN(marks) FROM STUDENTS).",
        solutionSql: `SELECT student_name, city, marks
FROM STUDENTS
WHERE marks = (SELECT MIN(marks) FROM STUDENTS);`,
        solutionExplanation: "Returns ('Kabir Verma', 'Delhi', 68).",
      },
    ],
    prerequisiteTopicIds: ["ch-07-count"],
    relatedTopicIds: ["ch-07-max", "ch-10-single-row"],
  },
  {
    topicId: "ch-07-max",
    title: "MAX",
    simpleDefinition:
      "MAX returns the largest non-null value in a column—highest number, latest date, or last string alphabetically.",
    analogy:
      "Checking a scoreboard solely to read the highest score achieved.",
    whyItMatters:
      "Used constantly to find peak scores, latest timestamps, and highest IDs or thresholds.",
    explanation:
      "`MAX(expression)` works identically to `MIN` in reverse: it ignores `NULL`s and selects the largest non-null value across all rows in the group. To retrieve the full row (like the top student's name) cleanly in standard SQL, pair `MAX` inside a subquery or use `ORDER BY ... DESC LIMIT 1` / `RANK()`.",
    howItWorks:
      "Scans non-null values in the group (or reads the top of a B-tree index) and retains the largest value.",
    whenToUse: [
      "Finding maximum marks, latest enrollment ID, or range spread (`MAX(col) - MIN(col)`).",
    ],
    terminology: [
      {
        term: "Range Spread",
        definition: "Difference between MAX(col) and MIN(col) summarizing data dispersion.",
      },
    ],
    relatedConcepts: ["MIN", "RANK", "Single-row Subqueries"],
    generalSyntax: `SELECT MAX(column_name) AS max_value
FROM table_name;`,
    syntaxComponents: [
      {
        token: "MAX(column_name)",
        required: true,
        explanation: "Column or expression from which the largest non-null value is returned.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Highest score and score spread",
        problemStatement:
          "Find the highest marks and the difference between highest and lowest marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT MAX(marks) AS top_marks,
       MAX(marks) - MIN(marks) AS score_range
FROM STUDENTS;`,
        queryExplanation: "Computes 95 and 95 - 68 = 27 in a single scan.",
        expectedOutput: {
          columns: ["top_marks", "score_range"],
          rows: [[95, 27]],
        },
        outputExplanation: "Top score is 95 and spread is 27 points.",
      },
      {
        level: "Intermediate",
        title: "Highest marks per department",
        problemStatement: "Find the top score in each department.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, MAX(marks) AS top_marks
FROM STUDENTS
GROUP BY department_id
ORDER BY department_id;`,
        queryExplanation: "Computes MAX(marks) inside each department group.",
        expectedOutput: {
          columns: ["department_id", "top_marks"],
          rows: [
            [1, 92],
            [2, 95],
            [3, 68],
          ],
        },
        outputExplanation: "Dept 1 peak: 92; Dept 2 peak: 95; Dept 3 peak: 68.",
      },
    ],
    executionSteps: [
      "Filter rows with WHERE and partition with GROUP BY if present.",
      "Ignore NULL values and track the largest observed value.",
      "Return the maximum value per group.",
    ],
    commonMistakes: [
      {
        title: "Assuming MAX(marks) returns the student_name too",
        incorrectSql: `SELECT student_name, MAX(marks) FROM STUDENTS;`,
        whyItOccurs:
          "Standard SQL rejects non-aggregated columns outside GROUP BY.",
        correctedSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks = (SELECT MAX(marks) FROM STUDENTS);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find the highest enrollment_id in ENROLLMENTS.",
        hint: "Use MAX(enrollment_id).",
        solutionSql: `SELECT MAX(enrollment_id) AS latest_enrollment_id
FROM ENROLLMENTS;`,
        solutionExplanation: "Returns 6.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find the maximum age among Computer Science students (department_id = 1).",
        hint: "Filter WHERE department_id = 1 before MAX(age).",
        solutionSql: `SELECT MAX(age) AS max_cs_age
FROM STUDENTS
WHERE department_id = 1;`,
        solutionExplanation: "Returns 23 (Nora Singh).",
      },
      {
        difficulty: "Challenge",
        prompt: "List all students who achieved the maximum marks in their own department.",
        hint: "Use a correlated subquery comparing s.marks = (SELECT MAX(s2.marks) FROM STUDENTS AS s2 WHERE s2.department_id = s.department_id).",
        solutionSql: `SELECT s.department_id, s.student_name, s.marks
FROM STUDENTS AS s
WHERE s.marks = (
  SELECT MAX(s2.marks)
  FROM STUDENTS AS s2
  WHERE s2.department_id = s.department_id
)
ORDER BY s.department_id;`,
        solutionExplanation: "Returns Aarav (dept 1, 92), Elena (dept 2, 95), and Kabir (dept 3, 68).",
      },
    ],
    prerequisiteTopicIds: ["ch-07-min"],
    relatedTopicIds: ["ch-08-group-by", "ch-10-correlated"],
  },
];

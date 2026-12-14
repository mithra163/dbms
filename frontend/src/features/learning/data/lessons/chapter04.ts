import type { LessonContent } from "@/types/lesson";

export const CHAPTER_04_LESSONS: LessonContent[] = [
  {
    topicId: "ch-04-select",
    title: "SELECT",
    simpleDefinition:
      "SELECT is a DQL command that reads data from one or more tables and projects the specific columns or expressions you ask for.",
    analogy:
      "Looking at a full student spreadsheet and copying only the Name and Marks columns onto a clean summary sheet without changing the original file.",
    whyItMatters:
      "SELECT is the foundation of virtually every data retrieval, analytics, and application read operation in SQL.",
    explanation:
      "In Data Query Language (DQL), `SELECT` never alters stored rows—it creates a read-only output relation containing just the requested columns, calculations, or literals. Choosing explicit columns instead of grabbing everything keeps applications faster, clearer, and resilient when new columns are added to tables.",
    howItWorks:
      "Logically, the DBMS first locates the source table in `FROM`, applies any filters, and then projects the expressions listed after `SELECT` in the exact column order you specify.",
    whenToUse: [
      "Whenever reading specific fields or computed expressions from a table.",
      "In production queries where fetching unused columns wastes bandwidth and memory.",
    ],
    terminology: [
      {
        term: "Projection",
        definition: "Relational operation choosing a subset of columns (and computed expressions) from a table.",
      },
      {
        term: "Result Set",
        definition: "The temporary tabular output returned by a SELECT query.",
      },
    ],
    relatedConcepts: ["SELECT *", "DISTINCT", "Column Aliases", "WHERE"],
    generalSyntax: `SELECT column_1, column_2
FROM table_name;`,
    syntaxComponents: [
      {
        token: "SELECT",
        required: true,
        explanation: "Starts the query and declares the output columns or expressions.",
      },
      {
        token: "column_1, column_2",
        required: true,
        explanation: "Comma-separated column names or computed expressions.",
      },
      {
        token: "FROM table_name",
        required: true,
        explanation: "Specifies which table provides the input rows.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Project student names and cities",
        problemStatement: "Display only each student's name and city from STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, city
FROM STUDENTS;`,
        queryExplanation: "Reads all 6 rows of STUDENTS and outputs just 2 columns.",
        expectedOutput: {
          columns: ["student_name", "city"],
          rows: [
            ["Aarav Nair", "Bengaluru"],
            ["Maya Lin", "Mumbai"],
            ["Rohan Patel", "Ahmedabad"],
            ["Elena Cruz", "Bengaluru"],
            ["Kabir Verma", "Delhi"],
            ["Nora Singh", "Chennai"],
          ],
        },
        outputExplanation:
          "All 6 rows appear in output, narrowed from 6 columns to 2.",
      },
      {
        level: "Intermediate",
        title: "Project a calculated column alongside stored columns",
        problemStatement:
          "Show each student's name, current marks, and what their score would be with 5 bonus marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks, marks + 5 AS boosted_marks
FROM STUDENTS;`,
        queryExplanation:
          "Evaluates marks + 5 per row; arithmetic on NULL produces NULL.",
        expectedOutput: {
          columns: ["student_name", "marks", "boosted_marks"],
          rows: [
            ["Aarav Nair", 92, 97],
            ["Maya Lin", 88, 93],
            ["Rohan Patel", 76, 81],
            ["Elena Cruz", 95, 100],
            ["Kabir Verma", 68, 73],
            ["Nora Singh", null, null],
          ],
        },
        outputExplanation:
          "Nora Singh has NULL marks, so NULL + 5 remains NULL without altering the stored table.",
      },
    ],
    executionSteps: [
      "Identify the source relation from the FROM clause (STUDENTS).",
      "Read every row in the relation.",
      "Evaluate the SELECT expressions (columns or arithmetic) for each row.",
      "Assemble and return the resulting projection table.",
    ],
    commonMistakes: [
      {
        title: "Trailing comma before FROM",
        incorrectSql: `SELECT student_name, marks,
FROM STUDENTS;`,
        whyItOccurs:
          "Leaving a comma after the last column causes a syntax error at FROM.",
        correctedSql: `SELECT student_name, marks
FROM STUDENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select department_name and building from DEPARTMENTS.",
        hint: "List both columns after SELECT.",
        solutionSql: `SELECT department_name, building
FROM DEPARTMENTS;`,
        solutionExplanation: "Projects the name and building of all 4 departments.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Select course_id, course_name, and total lecture hours assuming 15 hours per credit.",
        hint: "Compute credits * 15 AS lecture_hours.",
        solutionSql: `SELECT course_id, course_name, credits * 15 AS lecture_hours
FROM COURSES;`,
        solutionExplanation: "Computes 60 or 45 lecture hours dynamically for each course.",
      },
      {
        difficulty: "Challenge",
        prompt: "Display student_name and marks out of 100 as a decimal ratio (marks / 100.0) for all students.",
        hint: "Divide by 100.0 rather than integer 100.",
        solutionSql: `SELECT student_name, marks / 100.0 AS score_ratio
FROM STUDENTS;`,
        solutionExplanation: "Avoids integer truncation (which would turn 92 / 100 into 0 in SQLite/Postgres).",
      },
    ],
    prerequisiteTopicIds: ["ch-01-tables-rows-columns"],
    relatedTopicIds: ["ch-04-select-all", "ch-04-distinct", "ch-04-column-aliases"],
  },
  {
    topicId: "ch-04-select-all",
    title: "SELECT *",
    simpleDefinition:
      "SELECT * is a shorthand wildcard that retrieves every column in the source table in its schema-defined order.",
    analogy:
      "Photocopying every column on an entire form rather than transcribing specific boxes.",
    whyItMatters:
      "SELECT * is handy for quick interactive exploration, yet knowing when to avoid it in application code prevents performance waste and fragile column-order bugs.",
    explanation:
      "The asterisk (`*`) tells the DBMS to expand the projection list to all columns declared in the `FROM` table(s). While convenient in a SQL playground to inspect what a table contains, production queries should name explicit columns so adding large text/blob columns later does not slow down existing features.",
    howItWorks:
      "During query parsing, the DBMS inspects catalog metadata for the table(s) in `FROM` and substitutes every column name in definition order.",
    whenToUse: [
      "Quickly inspecting table structure and sample rows during learning or debugging.",
      "Inside `COUNT(*)` or `EXISTS (SELECT * ...)` where specific column projection is irrelevant.",
    ],
    terminology: [
      {
        term: "Wildcard (*)",
        definition: "Symbol expanding to all columns of the referenced table(s).",
      },
    ],
    relatedConcepts: ["SELECT", "COUNT", "EXISTS"],
    generalSyntax: `SELECT *
FROM table_name;`,
    syntaxComponents: [
      {
        token: "*",
        required: true,
        explanation: "Expands to all columns in the source table(s).",
      },
      {
        token: "FROM table_name",
        required: true,
        explanation: "Supplies the table whose columns will be expanded.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Inspect the entire DEPARTMENTS table",
        problemStatement: "View every column and row stored in DEPARTMENTS.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `SELECT *
FROM DEPARTMENTS;`,
        queryExplanation:
          "Expands * to (department_id, department_name, building).",
        expectedOutput: {
          columns: ["department_id", "department_name", "building"],
          rows: [
            [1, "Computer Science", "Turing Hall"],
            [2, "Data Science", "Lovelace Wing"],
            [3, "Electronics", "Maxwell Block"],
            [4, "Mathematics", "Euler Center"],
          ],
        },
        outputExplanation: "Outputs all 3 columns and all 4 rows in definition order.",
      },
      {
        level: "Intermediate",
        title: "Combine table alias prefix with * after a filter",
        problemStatement: "Inspect all columns of FACULTY who work in department 1.",
        inputTables: ["FACULTY"],
        sqlQuery: `SELECT f.*
FROM FACULTY AS f
WHERE f.department_id = 1;`,
        queryExplanation:
          "f.* projects every column of FACULTY for rows matching department_id = 1.",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name", "department_id", "mentor_id"],
          rows: [
            [201, "Dr. Meera Rao", 1, null],
            [202, "Prof. Arjun Sen", 1, 201],
          ],
        },
        outputExplanation: "Returns all 4 columns for the 2 Computer Science instructors.",
      },
    ],
    executionSteps: [
      "Look up all column definitions for the table in FROM.",
      "Expand * into an ordered column list.",
      "Filter rows if WHERE is present and return all columns.",
    ],
    commonMistakes: [
      {
        title: "Using SELECT * in application APIs or views with joins",
        incorrectSql: `SELECT * FROM STUDENTS JOIN DEPARTMENTS ON STUDENTS.department_id = DEPARTMENTS.department_id;`,
        whyItOccurs:
          "Returns duplicate department_id columns and breaks downstream code if a table later gains new columns.",
        correctedSql: `SELECT s.student_id, s.student_name, d.department_name
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Inspect every column and row of the COURSES table.",
        hint: "Use SELECT * FROM COURSES;.",
        solutionSql: `SELECT *
FROM COURSES;`,
        solutionExplanation: "Returns all 4 columns across all 5 courses.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Use SELECT * with WHERE to view full records of students aged 20.",
        hint: "Combine SELECT * FROM STUDENTS with WHERE age = 20.",
        solutionSql: `SELECT *
FROM STUDENTS
WHERE age = 20;`,
        solutionExplanation: "Returns full records for Aarav Nair (101) and Elena Cruz (104).",
      },
      {
        difficulty: "Challenge",
        prompt: "Join STUDENTS and DEPARTMENTS, but project only all columns from STUDENTS (s.*) plus d.department_name.",
        hint: "Use table alias s.* alongside d.department_name.",
        solutionSql: `SELECT s.*, d.department_name
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;`,
        solutionExplanation: "Scoping * to s.* avoids duplicating department_name/building columns unnecessarily.",
      },
    ],
    prerequisiteTopicIds: ["ch-04-select"],
    relatedTopicIds: ["ch-04-select", "ch-04-distinct"],
  },
  {
    topicId: "ch-04-distinct",
    title: "DISTINCT",
    simpleDefinition:
      "DISTINCT removes duplicate rows from a SELECT query's output so each unique value or combination appears only once.",
    analogy:
      "Reading an attendance sheet where five students come from two cities and writing down only the unique city names without repeats.",
    whyItMatters:
      "Raw tables naturally contain repeated attribute values (cities, department IDs, grades); DISTINCT produces clean unique lists and accurate distinct counts.",
    explanation:
      "Placed immediately after `SELECT`, `DISTINCT` evaluates the entire projected column tuple for each row and keeps only one copy of any identical row. When multiple columns follow `DISTINCT`, uniqueness is checked across the combined pair/tuple, not just the first column.",
    howItWorks:
      "After evaluating `FROM`, `WHERE`, and projecting columns, the DBMS groups or sorts output rows and discards exact duplicates (treating multiple `NULL`s as equal to each other for deduplication).",
    whenToUse: [
      "Listing unique cities, departments, or categories present in a table.",
      "Counting unique participants via `COUNT(DISTINCT column)`.",
    ],
    terminology: [
      {
        term: "Deduplication",
        definition: "Process of removing repeated identical output tuples.",
      },
      {
        term: "Composite Distinctness",
        definition: "Uniqueness evaluated across all selected columns together.",
      },
    ],
    relatedConcepts: ["SELECT", "GROUP BY", "COUNT"],
    generalSyntax: `SELECT DISTINCT column_1[, column_2]
FROM table_name;`,
    syntaxComponents: [
      {
        token: "DISTINCT",
        required: true,
        explanation: "Modifier placed directly after SELECT to eliminate duplicate output rows.",
      },
      {
        token: "column_1[, column_2]",
        required: true,
        explanation: "Columns whose combined values define uniqueness.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "List unique student home cities",
        problemStatement: "Find all distinct cities where students reside.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT DISTINCT city
FROM STUDENTS;`,
        queryExplanation:
          "Both Aarav (101) and Elena (104) live in Bengaluru; DISTINCT keeps Bengaluru once.",
        expectedOutput: {
          columns: ["city"],
          rows: [
            ["Bengaluru"],
            ["Mumbai"],
            ["Ahmedabad"],
            ["Delhi"],
            ["Chennai"],
          ],
          note: "6 student rows collapse to 5 unique cities.",
        },
        outputExplanation: "Duplicate 'Bengaluru' is eliminated from the result.",
      },
      {
        level: "Intermediate",
        title: "Distinct combinations across two columns",
        problemStatement:
          "Find all unique (department_id, age) pairs in STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT DISTINCT department_id, age
FROM STUDENTS;`,
        queryExplanation:
          "Uniqueness is checked over the pair (department_id, age); all 6 pairs are distinct here.",
        expectedOutput: {
          columns: ["department_id", "age"],
          rows: [
            [1, 20],
            [2, 21],
            [1, 22],
            [2, 20],
            [3, 21],
            [1, 23],
          ],
        },
        outputExplanation:
          "Department 1 appears three times because its ages (20, 22, 23) differ.",
      },
    ],
    executionSteps: [
      "Read rows from the source table and apply WHERE if present.",
      "Project the requested column values.",
      "Sort or hash projected tuples to eliminate exact duplicate rows.",
      "Emit one row per unique projection.",
    ],
    commonMistakes: [
      {
        title: "Placing DISTINCT before a second column",
        incorrectSql: `SELECT student_name, DISTINCT city FROM STUDENTS;`,
        whyItOccurs:
          "DISTINCT applies to the entire SELECT row and must appear immediately after SELECT.",
        correctedSql: `SELECT DISTINCT city FROM STUDENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all unique department_id values that currently have at least one student.",
        hint: "Use SELECT DISTINCT department_id FROM STUDENTS;.",
        solutionSql: `SELECT DISTINCT department_id
FROM STUDENTS;`,
        solutionExplanation: "Returns 1, 2, and 3 (department 4 has no students).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find all unique course_ids that have at least one enrollment in ENROLLMENTS.",
        hint: "Select distinct course_id from ENROLLMENTS.",
        solutionSql: `SELECT DISTINCT course_id
FROM ENROLLMENTS;`,
        solutionExplanation: "Returns 'CS101', 'CS204', and 'DS105'.",
      },
      {
        difficulty: "Challenge",
        prompt: "Count how many unique students have enrolled in at least one course.",
        hint: "Use COUNT(DISTINCT student_id) on ENROLLMENTS.",
        solutionSql: `SELECT COUNT(DISTINCT student_id) AS enrolled_students
FROM ENROLLMENTS;`,
        solutionExplanation:
          "Returns 4 (students 101, 102, 103, 104) rather than 6 total enrollment rows.",
      },
    ],
    prerequisiteTopicIds: ["ch-04-select"],
    relatedTopicIds: ["ch-07-count", "ch-08-group-by"],
  },
  {
    topicId: "ch-04-column-aliases",
    title: "Column Aliases",
    simpleDefinition:
      "A Column Alias uses AS to give a projected column or calculated expression a clean, temporary display name in the query output.",
    analogy:
      "Labeling a report column 'Bonus Score' on a printed sheet without renaming the underlying column inside the master database.",
    whyItMatters:
      "Computed expressions like `AVG(marks)` or `marks * 1.0` otherwise appear with awkward or engine-dependent headers; aliases make outputs readable for both humans and API consumers.",
    explanation:
      "Using `expression AS alias_name` renames the output column header for the duration of that query only—the underlying table schema stays untouched. Remember SQL's logical evaluation order: aliases created in `SELECT` are available to `ORDER BY`, NOT to `WHERE` or `GROUP BY` (in standard SQL).",
    howItWorks:
      "During the `SELECT` projection phase, the DBMS labels the output column metadata with `alias_name`. Later phases such as `ORDER BY` can sort by that alias.",
    whenToUse: [
      "Naming aggregate functions (`COUNT(*) AS total_students`) or arithmetic expressions.",
      "Disambiguating columns with identical names from joined tables (e.g., `s.student_name` vs `d.department_name`).",
    ],
    terminology: [
      {
        term: "AS Keyword",
        definition: "Explicit keyword binding an output expression to an alias name.",
      },
      {
        term: "Scope of Alias",
        definition: "Aliases live only for the current query output and cannot be referenced in WHERE.",
      },
    ],
    relatedConcepts: ["SELECT", "ORDER BY", "Aggregate Functions"],
    generalSyntax: `SELECT column_or_expression AS alias_name
FROM table_name;`,
    syntaxComponents: [
      {
        token: "AS",
        required: false,
        explanation: "Optional in SQL, though strongly recommended for readability.",
      },
      {
        token: "alias_name",
        required: true,
        explanation: "Temporary header name (use snake_case or double quotes if spaces are needed).",
      },
    ],
    universityTableIds: ["COURSES", "STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Rename columns for a course catalog display",
        problemStatement:
          "Show course_id as code and course_name as title from COURSES.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_id AS code, course_name AS title
FROM COURSES;`,
        queryExplanation: "Replaces technical column names with clean display headers.",
        expectedOutput: {
          columns: ["code", "title"],
          rows: [
            ["CS101", "Database Systems"],
            ["CS204", "Query Optimization"],
            ["DS105", "Data Warehousing"],
            ["EC110", "Embedded Storage"],
            ["MA102", "Discrete Math"],
          ],
        },
        outputExplanation: "Output headers become code and title while COURSES stays unchanged.",
      },
      {
        level: "Intermediate",
        title: "Alias a computed expression and sort by it",
        problemStatement:
          "Calculate marks needed to reach 100 for graded students and sort by points_to_perfect ascending.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, 100 - marks AS points_to_perfect
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY points_to_perfect ASC;`,
        queryExplanation:
          "ORDER BY executes after SELECT, so it can reference the alias points_to_perfect directly.",
        expectedOutput: {
          columns: ["student_name", "points_to_perfect"],
          rows: [
            ["Elena Cruz", 5],
            ["Aarav Nair", 8],
            ["Maya Lin", 12],
            ["Rohan Patel", 24],
            ["Kabir Verma", 32],
          ],
        },
        outputExplanation: "Students closest to 100 appear first under the points_to_perfect column.",
      },
    ],
    executionSteps: [
      "Load rows from FROM and filter via WHERE (using real column names, not SELECT aliases).",
      "Compute projected expressions in SELECT and attach alias names.",
      "Apply ORDER BY (aliases are now in scope) and emit the labeled output.",
    ],
    commonMistakes: [
      {
        title: "Referencing a SELECT alias inside WHERE",
        incorrectSql: `SELECT student_name, 100 - marks AS gap
FROM STUDENTS
WHERE gap < 15;`,
        whyItOccurs:
          "WHERE runs logically before SELECT, so the alias gap does not exist yet during filtering.",
        correctedSql: `SELECT student_name, 100 - marks AS gap
FROM STUDENTS
WHERE 100 - marks < 15;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select student_name AS name and city AS hometown from STUDENTS.",
        hint: "Use AS after each column.",
        solutionSql: `SELECT student_name AS name, city AS hometown
FROM STUDENTS;`,
        solutionExplanation: "Labels the two projected columns cleanly.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Show total graded students as graded_count and highest score as top_score from STUDENTS.",
        hint: "Use COUNT(marks) AS graded_count and MAX(marks) AS top_score.",
        solutionSql: `SELECT COUNT(marks) AS graded_count, MAX(marks) AS top_score
FROM STUDENTS;`,
        solutionExplanation: "Returns graded_count = 5 and top_score = 95.",
      },
      {
        difficulty: "Challenge",
        prompt: "Show each student's name and marks doubled out of 200 as scaled_marks, sorted descending by scaled_marks (excluding NULL marks).",
        hint: "Filter WHERE marks IS NOT NULL and sort by the alias.",
        solutionSql: `SELECT student_name, marks * 2 AS scaled_marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY scaled_marks DESC;`,
        solutionExplanation: "Demonstrates that ORDER BY can sort using the SELECT alias.",
      },
    ],
    prerequisiteTopicIds: ["ch-04-select"],
    relatedTopicIds: ["ch-06-order-by", "ch-05-where"],
  },
];

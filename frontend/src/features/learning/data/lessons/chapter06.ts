import type { LessonContent } from "@/types/lesson";

export const CHAPTER_06_LESSONS: LessonContent[] = [
  {
    topicId: "ch-06-order-by",
    title: "ORDER BY",
    simpleDefinition:
      "ORDER BY sorts a query's output rows based on one or more columns or expressions.",
    analogy:
      "Sorting a stack of graded exam papers alphabetically by student name or by score before handing them back.",
    whyItMatters:
      "Relational tables have no guaranteed physical row order; without ORDER BY, row order is arbitrary and LIMIT/OFFSET pagination becomes unpredictable.",
    explanation:
      "`ORDER BY` runs near the end of SQL logical execution—after `FROM`, `WHERE`, `GROUP BY`, `HAVING`, and `SELECT`. Because it runs after `SELECT`, you can sort by column names, computed expressions, or `SELECT` aliases. Multi-column sorting (`ORDER BY department_id ASC, marks DESC`) sorts by the first column and uses the second column to break ties.",
    howItWorks:
      "The query engine sorts the projected result rows (or reads an already-sorted index) according to the specified sort keys and directions before applying `LIMIT`/`OFFSET`.",
    whenToUse: [
      "Leaderboards, alphabetical directories, and chronological feeds.",
      "Always whenever using `LIMIT` and `OFFSET` for pagination.",
    ],
    terminology: [
      {
        term: "Sort Key",
        definition: "Column or expression used to compare and order output rows.",
      },
      {
        term: "Tie-Breaker Column",
        definition: "Secondary sort column that orders rows sharing identical values in the primary sort key.",
      },
    ],
    relatedConcepts: ["ASC", "DESC", "LIMIT", "OFFSET"],
    generalSyntax: `SELECT column_list
FROM table_name
[WHERE condition]
ORDER BY col_1 [ASC | DESC], col_2 [ASC | DESC];`,
    syntaxComponents: [
      {
        token: "ORDER BY col_1",
        required: true,
        explanation: "Primary sort key ordering the final result set.",
      },
      {
        token: ", col_2",
        required: false,
        explanation: "Optional tie-breaker column applied when col_1 values match.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Sort students alphabetically by name",
        problemStatement: "List all students sorted A-to-Z by student_name.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name
FROM STUDENTS
ORDER BY student_name;`,
        queryExplanation: "Defaults to ascending (A-to-Z) order when ASC/DESC is omitted.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [101, "Aarav Nair"],
            [104, "Elena Cruz"],
            [105, "Kabir Verma"],
            [102, "Maya Lin"],
            [106, "Nora Singh"],
            [103, "Rohan Patel"],
          ],
        },
        outputExplanation: "Rows are reordered alphabetically by student_name.",
      },
      {
        level: "Intermediate",
        title: "Multi-column sort by department then marks",
        problemStatement:
          "Sort graded students by department_id ascending, then highest marks first inside each department.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT department_id, student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY department_id ASC, marks DESC;`,
        queryExplanation:
          "Groups departments 1, 2, 3 in order and ranks students highest-to-lowest within each department.",
        expectedOutput: {
          columns: ["department_id", "student_name", "marks"],
          rows: [
            [1, "Aarav Nair", 92],
            [1, "Rohan Patel", 76],
            [2, "Elena Cruz", 95],
            [2, "Maya Lin", 88],
            [3, "Kabir Verma", 68],
          ],
        },
        outputExplanation: "Each column in ORDER BY carries its own independent direction.",
      },
    ],
    executionSteps: [
      "Evaluate FROM, WHERE, and SELECT projection.",
      "Compare rows using the primary ORDER BY key (and secondary keys on ties).",
      "Return the sorted output rows.",
    ],
    commonMistakes: [
      {
        title: "Placing ORDER BY before WHERE",
        incorrectSql: `SELECT student_name FROM STUDENTS ORDER BY marks DESC WHERE department_id = 1;`,
        whyItOccurs:
          "SQL clause order strictly requires WHERE before ORDER BY.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE department_id = 1 ORDER BY marks DESC;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all courses sorted alphabetically by course_name.",
        hint: "Use ORDER BY course_name.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
ORDER BY course_name;`,
        solutionExplanation: "Orders Data Warehousing, Database Systems, Discrete Math, Embedded Storage, Query Optimization.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Sort graded students by age ascending, then student_name ascending.",
        hint: "List age ASC, student_name ASC in ORDER BY.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
ORDER BY age ASC, student_name ASC;`,
        solutionExplanation: "Orders 20-year-olds (Aarav, Elena), then 21 (Kabir, Maya), 22 (Rohan), 23 (Nora).",
      },
      {
        difficulty: "Challenge",
        prompt: "Sort DEPARTMENTS by building name alphabetically.",
        hint: "Use ORDER BY building.",
        solutionSql: `SELECT department_name, building
FROM DEPARTMENTS
ORDER BY building ASC;`,
        solutionExplanation: "Orders Euler Center, Lovelace Wing, Maxwell Block, Turing Hall.",
      },
    ],
    prerequisiteTopicIds: ["ch-04-select"],
    relatedTopicIds: ["ch-06-asc", "ch-06-desc", "ch-06-limit"],
  },
  {
    topicId: "ch-06-asc",
    title: "ASC",
    simpleDefinition:
      "ASC specifies ascending sort order inside ORDER BY: smallest to largest for numbers, A to Z for text, and oldest to newest for dates.",
    analogy:
      "Climbing stairs from the lowest floor (68) up to the top floor (95).",
    whyItMatters:
      "ASC is the default sort direction in SQL, and writing it explicitly makes multi-column ORDER BY clauses crystal clear.",
    explanation:
      "When you write `ORDER BY column ASC`, numeric values sort from smallest to highest, strings sort lexicographically (`'A'` before `'Z'`), and dates sort chronologically. Note how SQL engines differ on `NULL` placement: SQLite and MySQL place `NULL` first in `ASC` order, whereas PostgreSQL places `NULL` last unless `NULLS FIRST` is specified.",
    howItWorks:
      "The sort comparator treats `a < b` as placing `a` before `b`.",
    whenToUse: [
      "Chronological timelines, lowest-price-first lists, and alphabetical directories.",
      "Explicitly documenting direction in multi-column sorts alongside DESC.",
    ],
    terminology: [
      {
        term: "Ascending Order",
        definition: "Ordering from minimum value up to maximum value.",
      },
    ],
    relatedConcepts: ["ORDER BY", "DESC"],
    generalSyntax: `SELECT column_list
FROM table_name
ORDER BY column_name ASC;`,
    syntaxComponents: [
      {
        token: "ASC",
        required: false,
        explanation: "Explicit ascending direction keyword (also the default when omitted).",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Sort graded students from lowest to highest marks",
        problemStatement: "List graded students in ascending order of marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks ASC;`,
        queryExplanation: "Excludes NULL and orders 68 -> 76 -> 88 -> 92 -> 95.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Kabir Verma", 68],
            ["Rohan Patel", 76],
            ["Maya Lin", 88],
            ["Aarav Nair", 92],
            ["Elena Cruz", 95],
          ],
        },
        outputExplanation: "Smallest mark appears first; highest mark appears last.",
      },
      {
        level: "Intermediate",
        title: "Sort courses by credits ascending, then course_id ascending",
        problemStatement: "Order 3-credit courses before 4-credit courses, sorted by code.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_id, course_name, credits
FROM COURSES
ORDER BY credits ASC, course_id ASC;`,
        queryExplanation: "Primary key credits ASC places 3 before 4; course_id ASC breaks ties.",
        expectedOutput: {
          columns: ["course_id", "course_name", "credits"],
          rows: [
            ["CS204", "Query Optimization", 3],
            ["EC110", "Embedded Storage", 3],
            ["CS101", "Database Systems", 4],
            ["DS105", "Data Warehousing", 4],
            ["MA102", "Discrete Math", 4],
          ],
        },
        outputExplanation: "Both 3-credit courses appear first alphabetically by course_id.",
      },
    ],
    executionSteps: [
      "Filter rows with WHERE.",
      "Sort rows from minimum to maximum along the ASC key.",
      "Emit sorted tuples.",
    ],
    commonMistakes: [
      {
        title: "Writing ASCENDING instead of ASC",
        incorrectSql: `SELECT student_name FROM STUDENTS ORDER BY age ASCENDING;`,
        whyItOccurs:
          "SQL standard requires the short keyword ASC, not the full English word.",
        correctedSql: `SELECT student_name FROM STUDENTS ORDER BY age ASC;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Sort STUDENTS by age ASC.",
        hint: "Use ORDER BY age ASC.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
ORDER BY age ASC;`,
        solutionExplanation: "Places 20-year-olds first and 23-year-old Nora last.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Sort FACULTY alphabetically by faculty_name ASC.",
        hint: "Use ORDER BY faculty_name ASC.",
        solutionSql: `SELECT faculty_id, faculty_name
FROM FACULTY
ORDER BY faculty_name ASC;`,
        solutionExplanation: "Orders Dr. Clara Kim, Dr. Meera Rao, Prof. Arjun Sen, Prof. Vikram Das.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find the lowest-scoring graded student using ORDER BY marks ASC and LIMIT 1.",
        hint: "Filter marks IS NOT NULL, sort marks ASC, take 1 row.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks ASC
LIMIT 1;`,
        solutionExplanation: "Returns Kabir Verma (68).",
      },
    ],
    prerequisiteTopicIds: ["ch-06-order-by"],
    relatedTopicIds: ["ch-06-desc", "ch-06-limit"],
  },
  {
    topicId: "ch-06-desc",
    title: "DESC",
    simpleDefinition:
      "DESC specifies descending sort order inside ORDER BY: largest to smallest for numbers, Z to A for text, and newest to oldest for dates.",
    analogy:
      "A leaderboard ranking competitors from 1st place (highest score) down to last place.",
    whyItMatters:
      "Top-N leaderboards, latest activity feeds, and highest-value reports all rely on DESC.",
    explanation:
      "Unlike `ASC`, `DESC` is never applied automatically—you must write `DESC` explicitly after each column you want sorted in reverse order. A frequent bug is writing `ORDER BY a, b DESC` thinking `DESC` applies to both `a` and `b`; in SQL, `a` defaults to `ASC` and only `b` is `DESC`.",
    howItWorks:
      "The sort comparator reverses ordering (`b < a`) along the marked column.",
    whenToUse: [
      "Top-scorer leaderboards (`ORDER BY marks DESC`).",
      "Most-recent-first sorting on timestamps or IDs.",
    ],
    terminology: [
      {
        term: "Descending Order",
        definition: "Ordering from maximum value down to minimum value.",
      },
    ],
    relatedConcepts: ["ORDER BY", "ASC", "LIMIT"],
    generalSyntax: `SELECT column_list
FROM table_name
ORDER BY column_name DESC;`,
    syntaxComponents: [
      {
        token: "DESC",
        required: true,
        explanation: "Explicitly reverses the sort direction on the preceding sort column.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Rank graded students from highest to lowest marks",
        problemStatement: "Build a merit list ordered from top score down to lowest score.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks DESC;`,
        queryExplanation: "Places Elena (95) first and Kabir (68) last.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Elena Cruz", 95],
            ["Aarav Nair", 92],
            ["Maya Lin", 88],
            ["Rohan Patel", 76],
            ["Kabir Verma", 68],
          ],
        },
        outputExplanation: "Marks descend cleanly from 95 down to 68.",
      },
      {
        level: "Intermediate",
        title: "Apply DESC independently per column",
        problemStatement:
          "Sort students by age DESC, and for identical ages sort student_name ASC.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, age
FROM STUDENTS
ORDER BY age DESC, student_name ASC;`,
        queryExplanation: "Oldest students appear first; same-age ties break A-to-Z.",
        expectedOutput: {
          columns: ["student_name", "age"],
          rows: [
            ["Nora Singh", 23],
            ["Rohan Patel", 22],
            ["Kabir Verma", 21],
            ["Maya Lin", 21],
            ["Aarav Nair", 20],
            ["Elena Cruz", 20],
          ],
        },
        outputExplanation: "Kabir precedes Maya at age 21, and Aarav precedes Elena at age 20.",
      },
    ],
    executionSteps: [
      "Evaluate FROM and WHERE.",
      "Sort rows from maximum to minimum on the DESC column.",
      "Break ties using any secondary sort columns.",
    ],
    commonMistakes: [
      {
        title: "Expecting one DESC to cover multiple columns",
        incorrectSql: `SELECT department_id, marks FROM STUDENTS ORDER BY department_id, marks DESC;`,
        whyItOccurs:
          "Only marks is descending here; department_id still sorts ASC.",
        correctedSql: `SELECT department_id, marks FROM STUDENTS ORDER BY department_id DESC, marks DESC;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all students sorted by student_id DESC.",
        hint: "Use ORDER BY student_id DESC.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
ORDER BY student_id DESC;`,
        solutionExplanation: "Lists students 106 down to 101.",
      },
      {
        difficulty: "Intermediate",
        prompt: "List courses with highest credits first, breaking ties by course_name ASC.",
        hint: "Use ORDER BY credits DESC, course_name ASC.",
        solutionSql: `SELECT course_id, course_name, credits
FROM COURSES
ORDER BY credits DESC, course_name ASC;`,
        solutionExplanation: "Places the three 4-credit courses alphabetically before the two 3-credit courses.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find the top 2 highest-scoring students using DESC and LIMIT.",
        hint: "Filter marks IS NOT NULL, sort marks DESC, LIMIT 2.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks DESC
LIMIT 2;`,
        solutionExplanation: "Returns Elena Cruz (95) and Aarav Nair (92).",
      },
    ],
    prerequisiteTopicIds: ["ch-06-asc"],
    relatedTopicIds: ["ch-06-limit", "ch-13-row-number"],
  },
  {
    topicId: "ch-06-limit",
    title: "LIMIT",
    simpleDefinition:
      "LIMIT caps the maximum number of rows returned by a SELECT query.",
    analogy:
      "Asking for only the top 3 winners on a podium instead of printing all 500 race finishers.",
    whyItMatters:
      "Prevents accidental huge result transfers and powers Top-N queries and paginated feeds.",
    explanation:
      "`LIMIT n` executes at the very end of a query—after filtering, grouping, projecting, and sorting! Using `LIMIT` without `ORDER BY` returns an arbitrary sample of rows; pairing `ORDER BY ... LIMIT n` deterministically returns the exact Top-N or Bottom-N rows.",
    howItWorks:
      "Once rows are sorted (or streamed), the query engine stops emitting after `n` rows have been delivered.",
    whenToUse: [
      "Top-N leaderboards (`ORDER BY marks DESC LIMIT 3`).",
      "Previewing a handful of rows from a large table (`LIMIT 5`).",
    ],
    terminology: [
      {
        term: "Top-N Query",
        definition: "Pattern combining ORDER BY ... DESC/ASC with LIMIT N to retrieve extreme rows.",
      },
    ],
    relatedConcepts: ["ORDER BY", "OFFSET", "DESC"],
    generalSyntax: `SELECT column_list
FROM table_name
ORDER BY sort_column
LIMIT row_count;`,
    syntaxComponents: [
      {
        token: "LIMIT row_count",
        required: true,
        explanation: "Non-negative integer specifying the maximum number of output rows.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Top 3 scorers in the university",
        problemStatement: "Retrieve the 3 students with the highest marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks DESC
LIMIT 3;`,
        queryExplanation: "Sorts graded students descending and slices the first 3 rows.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Elena Cruz", 95],
            ["Aarav Nair", 92],
            ["Maya Lin", 88],
          ],
        },
        outputExplanation: "Returns Elena, Aarav, and Maya.",
      },
      {
        level: "Intermediate",
        title: "Youngest student alphabetically on tie",
        problemStatement: "Find the first youngest student alphabetically.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, age
FROM STUDENTS
ORDER BY age ASC, student_name ASC
LIMIT 1;`,
        queryExplanation: "Tie-breaker ensures deterministic result between Aarav and Elena (both age 20).",
        expectedOutput: {
          columns: ["student_name", "age"],
          rows: [["Aarav Nair", 20]],
        },
        outputExplanation: "Always returns Aarav Nair reliably.",
      },
    ],
    executionSteps: [
      "Execute FROM, WHERE, and SELECT.",
      "Sort rows using ORDER BY.",
      "Emit at most row_count rows and stop.",
    ],
    commonMistakes: [
      {
        title: "Using LIMIT without ORDER BY for a Top-N question",
        incorrectSql: `SELECT student_name, marks FROM STUDENTS LIMIT 3;`,
        whyItOccurs:
          "Without ORDER BY, LIMIT simply returns whichever 3 rows storage happens to read first (101, 102, 103), not the top 3 marks!",
        correctedSql: `SELECT student_name, marks FROM STUDENTS WHERE marks IS NOT NULL ORDER BY marks DESC LIMIT 3;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Return the first 2 departments alphabetically by department_name.",
        hint: "Sort by department_name ASC and apply LIMIT 2.",
        solutionSql: `SELECT department_id, department_name
FROM DEPARTMENTS
ORDER BY department_name ASC
LIMIT 2;`,
        solutionExplanation: "Returns Computer Science and Data Science.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find the 2 oldest students in STUDENTS.",
        hint: "Order by age DESC and LIMIT 2.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
ORDER BY age DESC
LIMIT 2;`,
        solutionExplanation: "Returns Nora Singh (23) and Rohan Patel (22).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find the highest-scoring student inside Computer Science (department_id = 1).",
        hint: "Filter department_id = 1 AND marks IS NOT NULL, then ORDER BY marks DESC LIMIT 1.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE department_id = 1 AND marks IS NOT NULL
ORDER BY marks DESC
LIMIT 1;`,
        solutionExplanation: "Returns Aarav Nair (92).",
      },
    ],
    prerequisiteTopicIds: ["ch-06-desc"],
    relatedTopicIds: ["ch-06-offset"],
  },
  {
    topicId: "ch-06-offset",
    title: "OFFSET",
    simpleDefinition:
      "OFFSET skips a specified number of leading rows before returning rows up to the LIMIT count, enabling page-by-page pagination.",
    analogy:
      "Opening a sorted directory and skipping the first 10 names so you can read names 11 through 20 on Page 2.",
    whyItMatters:
      "Web dashboards, search results, and APIs paginate long lists using `LIMIT page_size OFFSET (page - 1) * page_size`.",
    explanation:
      "`OFFSET k` always pairs with `ORDER BY` and `LIMIT`. For example, `ORDER BY marks DESC LIMIT 2 OFFSET 2` skips the top 2 students and returns the 3rd and 4th highest scorers! Note that very large offsets on huge tables become slower because the engine still counts past skipped rows (keyset pagination is preferred at massive scale).",
    howItWorks:
      "After sorting, the engine discards the first `k` rows and then emits up to `n` rows specified by `LIMIT`.",
    whenToUse: [
      "Standard page 1 / page 2 / page 3 UI pagination.",
      "Finding the 2nd or 3rd highest value (`LIMIT 1 OFFSET 1`).",
    ],
    terminology: [
      {
        term: "Pagination",
        definition: "Splitting a sorted result set into fixed-size slices across pages.",
      },
    ],
    relatedConcepts: ["LIMIT", "ORDER BY", "DENSE_RANK"],
    generalSyntax: `SELECT column_list
FROM table_name
ORDER BY sort_column
LIMIT page_size OFFSET skip_count;`,
    syntaxComponents: [
      {
        token: "LIMIT page_size",
        required: true,
        explanation: "Number of rows per page.",
      },
      {
        token: "OFFSET skip_count",
        required: true,
        explanation: "Number of sorted rows to skip before emitting output.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Paginate students (Page 2, 2 rows per page)",
        problemStatement:
          "Display students 3 and 4 sorted by student_id ascending.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name
FROM STUDENTS
ORDER BY student_id ASC
LIMIT 2 OFFSET 2;`,
        queryExplanation: "Skips rows 101 and 102, then returns the next 2 rows (103, 104).",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [103, "Rohan Patel"],
            [104, "Elena Cruz"],
          ],
        },
        outputExplanation: "Cleanly delivers Page 2 of a 2-per-page student list.",
      },
      {
        level: "Intermediate",
        title: "Find the 2nd highest scorer",
        problemStatement:
          "Retrieve the runner-up student with the second-highest marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks DESC
LIMIT 1 OFFSET 1;`,
        queryExplanation: "Skips Elena Cruz (95) and returns the next row (Aarav Nair, 92).",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [["Aarav Nair", 92]],
        },
        outputExplanation:
          "Note: if two students tied at 95, DENSE_RANK handles tied '2nd highest' better than OFFSET.",
      },
    ],
    executionSteps: [
      "Evaluate FROM, WHERE, SELECT, and ORDER BY.",
      "Skip the first skip_count rows.",
      "Emit up to page_size remaining rows.",
    ],
    commonMistakes: [
      {
        title: "Using OFFSET without ORDER BY",
        incorrectSql: `SELECT student_name FROM STUDENTS LIMIT 2 OFFSET 2;`,
        whyItOccurs:
          "Without ORDER BY, Page 1 and Page 2 can overlap or return duplicate rows across requests.",
        correctedSql: `SELECT student_name FROM STUDENTS ORDER BY student_id ASC LIMIT 2 OFFSET 2;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Return Page 3 of STUDENTS (2 students per page) ordered by student_id ASC.",
        hint: "Page 3 skips (3 - 1) * 2 = 4 rows, so use LIMIT 2 OFFSET 4.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
ORDER BY student_id ASC
LIMIT 2 OFFSET 4;`,
        solutionExplanation: "Returns Kabir Verma (105) and Nora Singh (106).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find the 3rd lowest-scoring graded student using ORDER BY marks ASC, LIMIT, and OFFSET.",
        hint: "Skip the 2 lowest scores with LIMIT 1 OFFSET 2.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL
ORDER BY marks ASC
LIMIT 1 OFFSET 2;`,
        solutionExplanation: "Skips Kabir (68) and Rohan (76), returning Maya Lin (88).",
      },
      {
        difficulty: "Challenge",
        prompt: "Paginate COURSES ordered by course_id ASC to show the last 2 courses (out of 5).",
        hint: "Skip the first 3 courses with OFFSET 3 and LIMIT 2.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
ORDER BY course_id ASC
LIMIT 2 OFFSET 3;`,
        solutionExplanation: "Returns EC110 and MA102.",
      },
    ],
    prerequisiteTopicIds: ["ch-06-limit"],
    relatedTopicIds: ["ch-13-row-number", "ch-13-dense-rank"],
  },
];

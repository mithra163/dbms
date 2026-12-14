import type { LessonContent } from "@/types/lesson";

export const CHAPTER_05_LESSONS: LessonContent[] = [
  {
    topicId: "ch-05-where",
    title: "WHERE",
    simpleDefinition:
      "WHERE filters rows from a table so only records satisfying a boolean condition continue to the output.",
    analogy:
      "A security guard checking every ticket at the gate and letting only matching ticket holders inside.",
    whyItMatters:
      "Without WHERE, queries return entire tables and UPDATE/DELETE commands affect every single record.",
    explanation:
      "Evaluated logically immediately after `FROM` (and joins), `WHERE` tests a boolean predicate on each candidate row. Rows where the condition evaluates to `TRUE` are kept; rows evaluating to `FALSE` or `UNKNOWN` (due to `NULL`) are discarded before grouping or projection.",
    howItWorks:
      "The query engine scans rows (or uses an index), evaluates the predicate per row, and passes only matching rows to `SELECT` or `ORDER BY`.",
    whenToUse: [
      "Filtering rows by ID, category, score threshold, or city.",
      "Restricting UPDATE and DELETE statements to targeted records.",
    ],
    terminology: [
      {
        term: "Predicate",
        definition: "An expression evaluating to TRUE, FALSE, or UNKNOWN for each row.",
      },
      {
        term: "Three-Valued Logic",
        definition: "SQL boolean logic where comparisons with NULL yield UNKNOWN instead of TRUE/FALSE.",
      },
    ],
    relatedConcepts: ["Comparison Operators", "AND", "OR", "HAVING"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE condition;`,
    syntaxComponents: [
      {
        token: "WHERE",
        required: true,
        explanation: "Keyword introducing the row-level filter predicate.",
      },
      {
        token: "condition",
        required: true,
        explanation: "Boolean test evaluated per row.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Filter students from Computer Science",
        problemStatement: "Find all students belonging to department_id = 1.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE department_id = 1;`,
        queryExplanation:
          "Tests department_id = 1 on each of the 6 student rows and keeps rows 101, 103, and 106.",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks"],
          rows: [
            [101, "Aarav Nair", 92],
            [103, "Rohan Patel", 76],
            [106, "Nora Singh", null],
          ],
        },
        outputExplanation:
          "All three Computer Science students appear, including Nora Singh whose marks are NULL.",
      },
      {
        level: "Intermediate",
        title: "Filter 4-credit courses",
        problemStatement: "List course codes and names for 4-credit courses.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_id, course_name
FROM COURSES
WHERE credits = 4;`,
        queryExplanation: "Excludes 3-credit courses CS204 and EC110.",
        expectedOutput: {
          columns: ["course_id", "course_name"],
          rows: [
            ["CS101", "Database Systems"],
            ["DS105", "Data Warehousing"],
            ["MA102", "Discrete Math"],
          ],
        },
        outputExplanation: "Returns the 3 courses carrying 4 credits.",
      },
    ],
    executionSteps: [
      "Identify the source table in FROM.",
      "Examine each row one by one.",
      "Evaluate the WHERE condition (keep TRUE, drop FALSE and UNKNOWN).",
      "Project the requested columns from kept rows.",
    ],
    commonMistakes: [
      {
        title: "Using double quotes around string literals",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE city = "Bengaluru";`,
        whyItOccurs:
          "In standard SQL, double quotes delimit column/table identifiers, whereas single quotes delimit text values.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE city = 'Bengaluru';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select student_name and city for students living in 'Mumbai'.",
        hint: "Use WHERE city = 'Mumbai'.",
        solutionSql: `SELECT student_name, city
FROM STUDENTS
WHERE city = 'Mumbai';`,
        solutionExplanation: "Matches Maya Lin (102).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find all enrollments in ENROLLMENTS that received grade 'A'.",
        hint: "Filter WHERE grade = 'A'.",
        solutionSql: `SELECT enrollment_id, student_id, course_id
FROM ENROLLMENTS
WHERE grade = 'A';`,
        solutionExplanation: "Returns enrollments 1, 2, 3, and 5.",
      },
      {
        difficulty: "Challenge",
        prompt: "List courses offered by department 1 that carry 3 credits.",
        hint: "Combine department_id = 1 AND credits = 3.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE department_id = 1 AND credits = 3;`,
        solutionExplanation: "Finds ('CS204', 'Query Optimization').",
      },
    ],
    prerequisiteTopicIds: ["ch-04-select"],
    relatedTopicIds: ["ch-05-comparison-operators", "ch-08-where-vs-having"],
  },
  {
    topicId: "ch-05-comparison-operators",
    title: "Comparison Operators",
    simpleDefinition:
      "Comparison operators (`=`, `<>` / `!=`, `<`, `<=`, `>`, `>=`) test equality, inequality, or ordering between two values in SQL.",
    analogy:
      "Scales and measuring tapes checking whether an exam score equals, exceeds, or falls below a passing threshold.",
    whyItMatters:
      "Nearly every quantitative filter—thresholds, dates, scores, prices—relies on exact comparison operators.",
    explanation:
      "SQL provides six core comparison operators: `=` (equal—never `==`), `<>` or `!=` (not equal; `<>` is ANSI standard), `<` (less than), `<=` (less than or equal), `>` (greater than), and `>=` (greater than or equal). They work on numbers, dates, and strings (alphabetically). Any comparison against `NULL` yields `UNKNOWN`, never `TRUE`.",
    howItWorks:
      "For each row, the DBMS compares the left operand and right operand according to their data types and keeps rows where the comparison evaluates to `TRUE`.",
    whenToUse: [
      "Numeric thresholds such as `marks >= 85` or `age < 22`.",
      "Excluding specific values with `<>` (e.g., `department_id <> 1`).",
    ],
    terminology: [
      {
        term: "ANSI Inequality (<>)",
        definition: "Standard SQL not-equal operator supported across all RDBMS engines.",
      },
    ],
    relatedConcepts: ["WHERE", "BETWEEN", "IS NULL"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name { = | <> | != | < | <= | > | >= } value;`,
    syntaxComponents: [
      {
        token: "= / <> / < / <= / > / >=",
        required: true,
        explanation: "Binary comparison operator evaluating left and right values.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students scoring strictly above 88",
        problemStatement: "Find students with marks > 88.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks > 88;`,
        queryExplanation: "Excludes Maya Lin (88) because > is strict inequality.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Aarav Nair", 92],
            ["Elena Cruz", 95],
          ],
        },
        outputExplanation: "Only 92 and 95 are strictly greater than 88.",
      },
      {
        level: "Intermediate",
        title: "Students outside Computer Science",
        problemStatement: "List students whose department_id is not equal to 1.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name, department_id
FROM STUDENTS
WHERE department_id <> 1;`,
        queryExplanation: "Uses ANSI <> to exclude department 1.",
        expectedOutput: {
          columns: ["student_id", "student_name", "department_id"],
          rows: [
            [102, "Maya Lin", 2],
            [104, "Elena Cruz", 2],
            [105, "Kabir Verma", 3],
          ],
        },
        outputExplanation: "Returns students in departments 2 and 3.",
      },
    ],
    executionSteps: [
      "Load each row from STUDENTS.",
      "Compare the column value against the target constant.",
      "Discard FALSE and NULL/UNKNOWN outcomes; emit TRUE rows.",
    ],
    commonMistakes: [
      {
        title: "Using == instead of = for equality",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE age == 20;`,
        whyItOccurs:
          "Developers carry over C/Java/Python == syntax, whereas SQL uses a single =.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE age = 20;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students with age <= 20.",
        hint: "Use <= 20.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
WHERE age <= 20;`,
        solutionExplanation: "Returns Aarav Nair (20) and Elena Cruz (20).",
      },
      {
        difficulty: "Intermediate",
        prompt: "List students whose marks are less than 80.",
        hint: "Use WHERE marks < 80.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks < 80;`,
        solutionExplanation: "Returns Rohan Patel (76) and Kabir Verma (68); Nora (NULL) is excluded.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find enrollments whose grade is not equal to 'A'.",
        hint: "Use grade <> 'A'.",
        solutionSql: `SELECT enrollment_id, student_id, course_id, grade
FROM ENROLLMENTS
WHERE grade <> 'A';`,
        solutionExplanation: "Returns enrollment_id 4 (B) and 6 (B).",
      },
    ],
    prerequisiteTopicIds: ["ch-05-where"],
    relatedTopicIds: ["ch-05-between", "ch-05-and"],
  },
  {
    topicId: "ch-05-and",
    title: "AND",
    simpleDefinition:
      "AND combines two or more conditions in a WHERE clause and keeps a row only when EVERY condition evaluates to TRUE.",
    analogy:
      "Boarding an international flight requires BOTH a valid ticket AND a valid passport—missing either stops you at the gate.",
    whyItMatters:
      "Multi-criteria searches (such as department + minimum marks + age) require narrowing results with AND.",
    explanation:
      "The logical `AND` operator performs boolean conjunction: `TRUE AND TRUE` is `TRUE`; anything paired with `FALSE` is `FALSE`; `TRUE AND UNKNOWN` is `UNKNOWN`. Also note operator precedence: SQL evaluates `AND` before `OR`, so always add parentheses when mixing them.",
    howItWorks:
      "Each condition is tested for the row; only when all `AND`-joined predicates return `TRUE` does the row pass.",
    whenToUse: [
      "Narrowing results using multiple independent requirements simultaneously.",
      "Combining range bounds (e.g., `marks >= 75 AND marks <= 90`).",
    ],
    terminology: [
      {
        term: "Conjunction",
        definition: "Boolean operation requiring all sub-conditions to hold true together.",
      },
    ],
    relatedConcepts: ["OR", "NOT", "BETWEEN"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE condition_1 AND condition_2;`,
    syntaxComponents: [
      {
        token: "condition_1 AND condition_2",
        required: true,
        explanation: "Both boolean expressions must evaluate to TRUE for a row to qualify.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Computer Science students scoring above 80",
        problemStatement:
          "Find students in department 1 who have marks > 80.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE department_id = 1 AND marks > 80;`,
        queryExplanation: "Requires both department_id = 1 and marks > 80.",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [["Aarav Nair", 1, 92]],
        },
        outputExplanation:
          "Rohan (76) fails marks > 80 and Nora (NULL) yields UNKNOWN; only Aarav passes both.",
      },
      {
        level: "Intermediate",
        title: "Three simultaneous conditions",
        problemStatement:
          "Find students from Bengaluru aged 20 with marks >= 90.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE city = 'Bengaluru' AND age = 20 AND marks >= 90;`,
        queryExplanation: "Chains three AND predicates to pinpoint honors students in Bengaluru.",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks"],
          rows: [
            [101, "Aarav Nair", 92],
            [104, "Elena Cruz", 95],
          ],
        },
        outputExplanation: "Both Aarav and Elena satisfy all three criteria.",
      },
    ],
    executionSteps: [
      "Read candidate row from STUDENTS.",
      "Evaluate condition_1 and condition_2.",
      "Keep row only if both evaluate to TRUE.",
    ],
    commonMistakes: [
      {
        title: "Asking for two mutually exclusive values on the same column with AND",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE city = 'Bengaluru' AND city = 'Mumbai';`,
        whyItOccurs:
          "Beginners say 'students in Bengaluru and Mumbai' in English, but one row cannot have city equal to both values at once!",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE city = 'Bengaluru' OR city = 'Mumbai';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students in department 2 who scored at least 90.",
        hint: "Combine department_id = 2 AND marks >= 90.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE department_id = 2 AND marks >= 90;`,
        solutionExplanation: "Returns Elena Cruz (95).",
      },
      {
        difficulty: "Intermediate",
        prompt: "List 4-credit courses not belonging to department 1.",
        hint: "Use credits = 4 AND department_id <> 1.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE credits = 4 AND department_id <> 1;`,
        solutionExplanation: "Returns DS105 and MA102.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find enrollments for student 101 that earned grade 'A'.",
        hint: "Use student_id = 101 AND grade = 'A'.",
        solutionSql: `SELECT enrollment_id, course_id
FROM ENROLLMENTS
WHERE student_id = 101 AND grade = 'A';`,
        solutionExplanation: "Returns enrollments 1 (CS101) and 2 (CS204).",
      },
    ],
    prerequisiteTopicIds: ["ch-05-comparison-operators"],
    relatedTopicIds: ["ch-05-or", "ch-05-between"],
  },
  {
    topicId: "ch-05-or",
    title: "OR",
    simpleDefinition:
      "OR combines conditions and keeps a row whenever AT LEAST ONE of the conditions evaluates to TRUE.",
    analogy:
      "Entering a campus lab if you hold either a Student ID OR a Faculty Badge.",
    whyItMatters:
      "OR broadens a query to match alternative values or multiple qualifying branches.",
    explanation:
      "With `OR`, `TRUE OR FALSE` is `TRUE`, and even `TRUE OR UNKNOWN` is `TRUE`! Because `AND` binds tighter than `OR` in SQL precedence, always wrap `OR` branches in parentheses when combining them with `AND`.",
    howItWorks:
      "Each condition is tested; if any branch yields `TRUE`, the row passes immediately.",
    whenToUse: [
      "Matching alternative cities, departments, or qualification paths.",
      "Using `IN` as a cleaner shorthand when comparing one column to many values.",
    ],
    terminology: [
      {
        term: "Operator Precedence",
        definition: "Rule stating AND evaluates before OR unless overridden by parentheses ().",
      },
    ],
    relatedConcepts: ["AND", "IN", "NOT"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE condition_1 OR condition_2;`,
    syntaxComponents: [
      {
        token: "condition_1 OR condition_2",
        required: true,
        explanation: "Row is retained if either condition evaluates to TRUE.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students living in Mumbai or Delhi",
        problemStatement: "Find students residing in either Mumbai or Delhi.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, city
FROM STUDENTS
WHERE city = 'Mumbai' OR city = 'Delhi';`,
        queryExplanation: "Keeps rows matching either city.",
        expectedOutput: {
          columns: ["student_name", "city"],
          rows: [
            ["Maya Lin", "Mumbai"],
            ["Kabir Verma", "Delhi"],
          ],
        },
        outputExplanation: "Returns Maya Lin and Kabir Verma.",
      },
      {
        level: "Intermediate",
        title: "Using parentheses when combining OR with AND",
        problemStatement:
          "Find students in department 1 or 2 whose marks are >= 90.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE (department_id = 1 OR department_id = 2)
  AND marks >= 90;`,
        queryExplanation:
          "Parentheses ensure the OR executes first before testing marks >= 90.",
        expectedOutput: {
          columns: ["student_name", "department_id", "marks"],
          rows: [
            ["Aarav Nair", 1, 92],
            ["Elena Cruz", 2, 95],
          ],
        },
        outputExplanation:
          "Without parentheses, department_id = 1 would have skipped the marks >= 90 check!",
      },
    ],
    executionSteps: [
      "Read row from table.",
      "Evaluate parenthesized OR group first.",
      "Combine with remaining AND predicates and keep TRUE rows.",
    ],
    commonMistakes: [
      {
        title: "Omitting parentheses when mixing AND and OR",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE department_id = 1 OR department_id = 2 AND marks >= 90;`,
        whyItOccurs:
          "SQL parses this as department_id = 1 OR (department_id = 2 AND marks >= 90), wrongly returning Rohan and Nora from department 1!",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE (department_id = 1 OR department_id = 2) AND marks >= 90;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students aged 20 or aged 23.",
        hint: "Use age = 20 OR age = 23.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
WHERE age = 20 OR age = 23;`,
        solutionExplanation: "Returns Aarav (20), Elena (20), and Nora (23).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find courses that either carry 3 credits or belong to department 4.",
        hint: "Use credits = 3 OR department_id = 4.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE credits = 3 OR department_id = 4;`,
        solutionExplanation: "Returns CS204, EC110, and MA102.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students with marks >= 90 OR marks IS NULL who belong to department 1.",
        hint: "Wrap the OR inside parentheses before AND department_id = 1.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE (marks >= 90 OR marks IS NULL)
  AND department_id = 1;`,
        solutionExplanation: "Returns Aarav Nair (92) and Nora Singh (NULL) from department 1.",
      },
    ],
    prerequisiteTopicIds: ["ch-05-and"],
    relatedTopicIds: ["ch-05-in", "ch-05-not"],
  },
  {
    topicId: "ch-05-not",
    title: "NOT",
    simpleDefinition:
      "NOT reverses the truth value of a boolean condition, turning TRUE into FALSE and FALSE into TRUE (while UNKNOWN remains UNKNOWN).",
    analogy:
      "Saying 'everyone NOT wearing a lab coat' to exclude a specific group.",
    whyItMatters:
      "NOT pairs cleanly with IN, BETWEEN, LIKE, and EXISTS to express exclusions clearly.",
    explanation:
      "`NOT` negates a predicate: `NOT TRUE` is `FALSE`, `NOT FALSE` is `TRUE`, and `NOT UNKNOWN` stays `UNKNOWN`! Because of that third rule, negating a nullable column condition (`NOT (marks >= 80)`) does NOT match rows where `marks IS NULL`.",
    howItWorks:
      "The inner predicate runs first; `NOT` flips `TRUE <-> FALSE` and leaves `UNKNOWN` as `UNKNOWN`.",
    whenToUse: [
      "Negating compound conditions (`NOT IN`, `NOT LIKE`, `NOT BETWEEN`, `NOT EXISTS`).",
    ],
    terminology: [
      {
        term: "Negation",
        definition: "Boolean inversion turning TRUE to FALSE and FALSE to TRUE.",
      },
    ],
    relatedConcepts: ["AND", "OR", "NOT EXISTS"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE NOT condition;`,
    syntaxComponents: [
      {
        token: "NOT",
        required: true,
        explanation: "Boolean negation prefix before a condition or operator (NOT IN, NOT LIKE).",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Exclude Bengaluru students",
        problemStatement: "Find students who do NOT live in Bengaluru.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, city
FROM STUDENTS
WHERE NOT (city = 'Bengaluru');`,
        queryExplanation: "Flips TRUE for Aarav and Elena to FALSE, keeping the remaining 4 rows.",
        expectedOutput: {
          columns: ["student_name", "city"],
          rows: [
            ["Maya Lin", "Mumbai"],
            ["Rohan Patel", "Ahmedabad"],
            ["Kabir Verma", "Delhi"],
            ["Nora Singh", "Chennai"],
          ],
        },
        outputExplanation: "Returns the 4 non-Bengaluru students.",
      },
      {
        level: "Intermediate",
        title: "Why NOT skips NULL rows",
        problemStatement:
          "Check which rows match WHERE NOT (marks >= 85) in STUDENTS.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE NOT (marks >= 85);`,
        queryExplanation:
          "For Nora (NULL), marks >= 85 is UNKNOWN, and NOT UNKNOWN is still UNKNOWN, so Nora is excluded.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Rohan Patel", 76],
            ["Kabir Verma", 68],
          ],
          note: "Nora Singh (NULL) is NOT returned unless OR marks IS NULL is added.",
        },
        outputExplanation: "Returns only Rohan (76) and Kabir (68).",
      },
    ],
    executionSteps: [
      "Evaluate the inner condition for each row.",
      "Invert TRUE to FALSE and FALSE to TRUE (keep UNKNOWN as UNKNOWN).",
      "Emit rows where the final value is TRUE.",
    ],
    commonMistakes: [
      {
        title: "Assuming NOT (col = 'X') includes NULL rows",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE NOT (marks >= 85); -- expecting Nora`,
        whyItOccurs:
          "Negating UNKNOWN produces UNKNOWN, not TRUE.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE NOT (marks >= 85) OR marks IS NULL;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find departments NOT located in 'Turing Hall'.",
        hint: "Use NOT (building = 'Turing Hall').",
        solutionSql: `SELECT department_id, department_name, building
FROM DEPARTMENTS
WHERE NOT (building = 'Turing Hall');`,
        solutionExplanation: "Returns departments 2, 3, and 4.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find students NOT in departments 1 or 3 using NOT IN.",
        hint: "Use department_id NOT IN (1, 3).",
        solutionSql: `SELECT student_name, department_id
FROM STUDENTS
WHERE department_id NOT IN (1, 3);`,
        solutionExplanation: "Returns Maya Lin and Elena Cruz from department 2.",
      },
      {
        difficulty: "Challenge",
        prompt: "List students whose marks are either below 80 OR missing (NULL) using NOT.",
        hint: "Use NOT (marks >= 80) OR marks IS NULL.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE NOT (marks >= 80) OR marks IS NULL;`,
        solutionExplanation: "Returns Rohan (76), Kabir (68), and Nora (NULL).",
      },
    ],
    prerequisiteTopicIds: ["ch-05-or"],
    relatedTopicIds: ["ch-05-is-null", "ch-10-not-exists"],
  },
  {
    topicId: "ch-05-in",
    title: "IN",
    simpleDefinition:
      "IN tests whether a column value matches any value inside an explicit list (or subquery result set).",
    analogy:
      "Checking whether a student's hometown is on a list of invited cities: ('Bengaluru', 'Mumbai', 'Delhi').",
    whyItMatters:
      "Replaces long chains of `OR` conditions with concise, readable SQL that also bridges naturally into multi-row subqueries.",
    explanation:
      "`col IN (v1, v2, v3)` is shorthand for `col = v1 OR col = v2 OR col = v3`. Its inverse `NOT IN (v1, v2, v3)` matches values not in the list—with one famous trap: if the `NOT IN` list contains a `NULL`, `NOT IN` returns zero rows because `x <> NULL` is `UNKNOWN`.",
    howItWorks:
      "The DBMS compares the row's column value against the set elements and returns `TRUE` on the first match.",
    whenToUse: [
      "Matching a single column against 2 or more discrete values.",
      "Filtering rows whose key belongs to a set returned by a subquery.",
    ],
    terminology: [
      {
        term: "Set Membership",
        definition: "Testing whether a scalar value belongs to a finite list or subquery column.",
      },
    ],
    relatedConcepts: ["OR", "Multiple-row Subqueries", "EXISTS"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name [NOT] IN (value_1, value_2, ...);`,
    syntaxComponents: [
      {
        token: "IN (...)",
        required: true,
        explanation: "Comma-separated list of values or a single-column SELECT subquery.",
      },
      {
        token: "NOT",
        required: false,
        explanation: "Inverts membership test (beware NULLs inside the list).",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Match students from three specific cities",
        problemStatement: "Find students living in Bengaluru, Mumbai, or Chennai.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, city
FROM STUDENTS
WHERE city IN ('Bengaluru', 'Mumbai', 'Chennai');`,
        queryExplanation: "Cleaner alternative to three chained city = ... OR clauses.",
        expectedOutput: {
          columns: ["student_name", "city"],
          rows: [
            ["Aarav Nair", "Bengaluru"],
            ["Maya Lin", "Mumbai"],
            ["Elena Cruz", "Bengaluru"],
            ["Nora Singh", "Chennai"],
          ],
        },
        outputExplanation: "Returns the 4 students matching those cities.",
      },
      {
        level: "Intermediate",
        title: "Use IN with a subquery",
        problemStatement: "Find names of students who are enrolled in course 'CS101'.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id
  FROM ENROLLMENTS
  WHERE course_id = 'CS101'
);`,
        queryExplanation: "The inner query produces (101, 103, 104); outer query matches those IDs.",
        expectedOutput: {
          columns: ["student_id", "student_name"],
          rows: [
            [101, "Aarav Nair"],
            [103, "Rohan Patel"],
            [104, "Elena Cruz"],
          ],
        },
        outputExplanation: "Returns Aarav, Rohan, and Elena.",
      },
    ],
    executionSteps: [
      "Evaluate the list or inner subquery once (if non-correlated).",
      "Test each outer row's attribute for equality with any set element.",
      "Keep rows that match at least one element.",
    ],
    commonMistakes: [
      {
        title: "Using NOT IN when the list or subquery can produce NULL",
        incorrectSql: `SELECT faculty_name FROM FACULTY WHERE faculty_id NOT IN (SELECT mentor_id FROM FACULTY);`,
        whyItOccurs:
          "Because mentor_id contains NULL (Dr. Meera Rao), NOT IN evaluates x <> NULL -> UNKNOWN and returns 0 rows!",
        correctedSql: `SELECT faculty_name FROM FACULTY
WHERE faculty_id NOT IN (
  SELECT mentor_id FROM FACULTY WHERE mentor_id IS NOT NULL
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select courses whose course_id is in ('CS101', 'DS105').",
        hint: "Use WHERE course_id IN ('CS101', 'DS105').",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE course_id IN ('CS101', 'DS105');`,
        solutionExplanation: "Returns Database Systems and Data Warehousing.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find students aged 20 or 22 using IN.",
        hint: "Use age IN (20, 22).",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
WHERE age IN (20, 22);`,
        solutionExplanation: "Returns Aarav (20), Rohan (22), and Elena (20).",
      },
      {
        difficulty: "Challenge",
        prompt: "List departments that offer at least one course using IN and a subquery on COURSES.",
        hint: "Filter DEPARTMENTS with department_id IN (SELECT department_id FROM COURSES).",
        solutionSql: `SELECT department_id, department_name
FROM DEPARTMENTS
WHERE department_id IN (
  SELECT DISTINCT department_id FROM COURSES
);`,
        solutionExplanation: "Returns all 4 departments since each owns at least one course.",
      },
    ],
    prerequisiteTopicIds: ["ch-05-or"],
    relatedTopicIds: ["ch-10-multiple-row", "ch-10-exists"],
  },
  {
    topicId: "ch-05-between",
    title: "BETWEEN",
    simpleDefinition:
      "BETWEEN tests whether a value falls inside an inclusive range from low_value through high_value.",
    analogy:
      "Checking whether a student's score falls anywhere from 75 through 90, including both endpoints 75 and 90.",
    whyItMatters:
      "Makes numeric, alphabetical, and date-window queries concise and self-documenting.",
    explanation:
      "`col BETWEEN a AND b` is strictly equivalent to `col >= a AND col <= b`—meaning BOTH endpoints `a` and `b` are included! Always write the smaller value first (`low AND high`), because `BETWEEN 90 AND 75` matches nothing (`col >= 90 AND col <= 75` is impossible).",
    howItWorks:
      "The DBMS rewrites `BETWEEN low AND high` as `col >= low AND col <= high` and evaluates both bounds per row.",
    whenToUse: [
      "Inclusive numeric intervals like scores 75..90 or ages 20..22.",
      "Date ranges when comparing pure DATE columns (for timestamps, prefer `>= start AND < next_day`).",
    ],
    terminology: [
      {
        term: "Inclusive Bounds",
        definition: "Both the lower bound and upper bound satisfy the condition.",
      },
    ],
    relatedConcepts: ["Comparison Operators", "AND"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name [NOT] BETWEEN low_value AND high_value;`,
    syntaxComponents: [
      {
        token: "low_value AND high_value",
        required: true,
        explanation: "Lower bound followed by upper bound; both values are inclusive.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students scoring between 75 and 90",
        problemStatement: "Find students with marks from 75 through 90 inclusive.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks BETWEEN 75 AND 90;`,
        queryExplanation: "Equivalent to marks >= 75 AND marks <= 90.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Maya Lin", 88],
            ["Rohan Patel", 76],
          ],
        },
        outputExplanation:
          "Maya (88) and Rohan (76) fall inside [75, 90]; Aarav (92) and Elena (95) are above 90.",
      },
      {
        level: "Intermediate",
        title: "Filter ages outside 21..22 using NOT BETWEEN",
        problemStatement: "Find students whose age is outside the 21–22 range.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, age
FROM STUDENTS
WHERE age NOT BETWEEN 21 AND 22;`,
        queryExplanation: "Keeps ages < 21 or > 22.",
        expectedOutput: {
          columns: ["student_name", "age"],
          rows: [
            ["Aarav Nair", 20],
            ["Elena Cruz", 20],
            ["Nora Singh", 23],
          ],
        },
        outputExplanation: "Excludes Maya (21), Rohan (22), and Kabir (21).",
      },
    ],
    executionSteps: [
      "Read each row from table.",
      "Check value >= low_value AND value <= high_value (or invert for NOT BETWEEN).",
      "Keep matching rows.",
    ],
    commonMistakes: [
      {
        title: "Putting the larger value first",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE marks BETWEEN 90 AND 75;`,
        whyItOccurs:
          "SQL does not swap bounds automatically; marks >= 90 AND marks <= 75 is always FALSE.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE marks BETWEEN 75 AND 90;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find students aged between 20 and 21 inclusive.",
        hint: "Use WHERE age BETWEEN 20 AND 21.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS
WHERE age BETWEEN 20 AND 21;`,
        solutionExplanation: "Returns Aarav (20), Maya (21), Elena (20), and Kabir (21).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find students with student_id between 102 and 105 inclusive.",
        hint: "Use student_id BETWEEN 102 AND 105.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id BETWEEN 102 AND 105;`,
        solutionExplanation: "Returns Maya, Rohan, Elena, and Kabir.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students scoring between 80 and 95 who are NOT from Computer Science (department_id <> 1).",
        hint: "Combine BETWEEN 80 AND 95 with AND department_id <> 1.",
        solutionSql: `SELECT student_name, department_id, marks
FROM STUDENTS
WHERE marks BETWEEN 80 AND 95
  AND department_id <> 1;`,
        solutionExplanation: "Returns Maya Lin (88, dept 2) and Elena Cruz (95, dept 2).",
      },
    ],
    prerequisiteTopicIds: ["ch-05-and"],
    relatedTopicIds: ["ch-05-comparison-operators"],
  },
  {
    topicId: "ch-05-like",
    title: "LIKE",
    simpleDefinition:
      "LIKE performs text pattern matching in WHERE using wildcards `%` (zero or more characters) and `_` (exactly one character).",
    analogy:
      "Searching a phonebook for every surname starting with 'N' or every course code shaped like 'CS' followed by three digits.",
    whyItMatters:
      "Exact equality `=` cannot match prefixes, suffixes, or substrings inside text fields.",
    explanation:
      "`LIKE` matches string values against a pattern. `%` matches any sequence of 0 or more characters (`'Data%'` starts with Data, `'%Hall'` ends with Hall, `'%er%'` contains er). `_` matches exactly one single character (`'CS___'` matches five-character CS codes like `'CS101'`). Note: case sensitivity varies by engine (SQLite LIKE is case-insensitive for ASCII by default; PostgreSQL LIKE is case-sensitive and offers `ILIKE`).",
    howItWorks:
      "For each row, the engine matches the text column against the wildcard pattern (and can use a standard B-tree index when the pattern has no leading `%`, such as `'CS%'`).",
    whenToUse: [
      "Prefix/suffix/substring text searches in names, course codes, or buildings.",
      "Fixed-length code pattern checks using `_`.",
    ],
    terminology: [
      {
        term: "% Wildcard",
        definition: "Matches zero, one, or many arbitrary characters.",
      },
      {
        term: "_ Wildcard",
        definition: "Matches exactly one single character.",
      },
    ],
    relatedConcepts: ["WHERE", "Data Types", "Indexes"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE text_column [NOT] LIKE 'pattern';`,
    syntaxComponents: [
      {
        token: "LIKE 'pattern'",
        required: true,
        explanation: "Pattern string containing % or _ wildcards.",
      },
    ],
    universityTableIds: ["COURSES", "STUDENTS", "DEPARTMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Find courses starting with 'CS'",
        problemStatement: "List all Computer Science course codes and names beginning with 'CS'.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_id, course_name
FROM COURSES
WHERE course_id LIKE 'CS%';`,
        queryExplanation: "Matches any course_id starting with CS followed by anything.",
        expectedOutput: {
          columns: ["course_id", "course_name"],
          rows: [
            ["CS101", "Database Systems"],
            ["CS204", "Query Optimization"],
          ],
        },
        outputExplanation: "Returns CS101 and CS204.",
      },
      {
        level: "Intermediate",
        title: "Match exact character count with _",
        problemStatement:
          "Find students whose first/full name has 'a' as the second character (e.g., Maya, Kabir).",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name
FROM STUDENTS
WHERE student_name LIKE '_a%';`,
        queryExplanation:
          "_ matches the first character (any letter), followed by 'a', followed by %.",
        expectedOutput: {
          columns: ["student_name"],
          rows: [
            ["Aarav Nair"],
            ["Maya Lin"],
            ["Kabir Verma"],
          ],
        },
        outputExplanation:
          "Aarav (A-a), Maya (M-a), and Kabir (K-a) all have 'a' in position 2.",
      },
    ],
    executionSteps: [
      "Read text attribute from each row.",
      "Match characters left-to-right against pattern wildcards (% and _).",
      "Retain rows whose value matches the full pattern.",
    ],
    commonMistakes: [
      {
        title: "Using = instead of LIKE with wildcards",
        incorrectSql: `SELECT course_id FROM COURSES WHERE course_id = 'CS%';`,
        whyItOccurs:
          "= looks literally for the three characters 'CS%', matching nothing.",
        correctedSql: `SELECT course_id FROM COURSES WHERE course_id LIKE 'CS%';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find departments whose building ends with 'Hall'.",
        hint: "Use LIKE '%Hall'.",
        solutionSql: `SELECT department_name, building
FROM DEPARTMENTS
WHERE building LIKE '%Hall';`,
        solutionExplanation: "Matches Computer Science (Turing Hall).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find courses whose course_name contains the word 'Data'.",
        hint: "Use LIKE '%Data%'.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE course_name LIKE '%Data%';`,
        solutionExplanation: "Matches Database Systems (CS101) and Data Warehousing (DS105).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find faculty names that do NOT contain 'Dr.'.",
        hint: "Use NOT LIKE 'Dr.%'.",
        solutionSql: `SELECT faculty_id, faculty_name
FROM FACULTY
WHERE faculty_name NOT LIKE 'Dr.%';`,
        solutionExplanation: "Returns Prof. Arjun Sen and Prof. Vikram Das.",
      },
    ],
    prerequisiteTopicIds: ["ch-05-where"],
    relatedTopicIds: ["ch-13-indexes"],
  },
  {
    topicId: "ch-05-is-null",
    title: "IS NULL",
    simpleDefinition:
      "IS NULL checks whether a column holds no value (unknown or missing), because standard `= NULL` never returns TRUE in SQL.",
    analogy:
      "Checking whether a score box on an exam paper was left completely blank, rather than comparing it to zero.",
    whyItMatters:
      "NULL represents 'unknown or missing', not zero or empty string—finding missing marks, unassigned mentors, or unmatched LEFT JOIN rows requires IS NULL.",
    explanation:
      "In SQL three-valued logic, `NULL = NULL` evaluates to `UNKNOWN`, not `TRUE`, because two unknown values cannot be proven equal. Therefore `WHERE marks = NULL` always returns zero rows! To test for missing data reliably, SQL provides the dedicated `IS NULL` operator.",
    howItWorks:
      "The DBMS inspects the row's null-bitmap / null marker directly and returns `TRUE` when the cell is `NULL`.",
    whenToUse: [
      "Finding incomplete records (students without marks, faculty without mentors).",
      "Finding unmatched parent rows in a `LEFT JOIN ... WHERE child.id IS NULL` anti-join.",
    ],
    terminology: [
      {
        term: "NULL",
        definition: "Marker indicating a missing, unknown, or inapplicable value—distinct from 0 or ''.",
      },
    ],
    relatedConcepts: ["IS NOT NULL", "LEFT JOIN", "NOT NULL"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name IS NULL;`,
    syntaxComponents: [
      {
        token: "IS NULL",
        required: true,
        explanation: "Tests directly for the absence of a value.",
      },
    ],
    universityTableIds: ["STUDENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Find students with missing marks",
        problemStatement: "Identify any student whose marks have not been recorded yet.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE marks IS NULL;`,
        queryExplanation: "Checks the NULL marker on marks.",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks"],
          rows: [[106, "Nora Singh", null]],
        },
        outputExplanation: "Returns Nora Singh (106).",
      },
      {
        level: "Intermediate",
        title: "Find top-level faculty with no mentor",
        problemStatement: "Identify faculty members who report to no mentor_id.",
        inputTables: ["FACULTY"],
        sqlQuery: `SELECT faculty_id, faculty_name
FROM FACULTY
WHERE mentor_id IS NULL;`,
        queryExplanation: "Finds the root of the faculty mentorship tree.",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name"],
          rows: [[201, "Dr. Meera Rao"]],
        },
        outputExplanation: "Dr. Meera Rao has mentor_id = NULL.",
      },
    ],
    executionSteps: [
      "Scan candidate rows from the source table.",
      "Inspect the NULL flag on the target column.",
      "Keep rows where the NULL flag is set.",
    ],
    commonMistakes: [
      {
        title: "Writing WHERE marks = NULL",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE marks = NULL;`,
        whyItOccurs:
          "NULL = NULL evaluates to UNKNOWN, so SQL discards every row and returns an empty set.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE marks IS NULL;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a query to find students whose marks are NULL.",
        hint: "Use WHERE marks IS NULL.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE marks IS NULL;`,
        solutionExplanation: "Returns Nora Singh (106).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find departments with no assigned students using LEFT JOIN and IS NULL.",
        hint: "Join DEPARTMENTS LEFT JOIN STUDENTS and filter WHERE s.student_id IS NULL.",
        solutionSql: `SELECT d.department_id, d.department_name
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s
  ON d.department_id = s.department_id
WHERE s.student_id IS NULL;`,
        solutionExplanation: "Returns Mathematics (department 4).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find courses that currently have zero enrollments using LEFT JOIN and IS NULL.",
        hint: "LEFT JOIN COURSES to ENROLLMENTS and check e.enrollment_id IS NULL.",
        solutionSql: `SELECT c.course_id, c.course_name
FROM COURSES AS c
LEFT JOIN ENROLLMENTS AS e
  ON c.course_id = e.course_id
WHERE e.enrollment_id IS NULL;`,
        solutionExplanation: "Returns EC110 and MA102.",
      },
    ],
    prerequisiteTopicIds: ["ch-05-where"],
    relatedTopicIds: ["ch-05-is-not-null", "ch-09-left-join"],
  },
  {
    topicId: "ch-05-is-not-null",
    title: "IS NOT NULL",
    simpleDefinition:
      "IS NOT NULL filters rows to keep only those where a specified column contains an actual non-missing value.",
    analogy:
      "Filtering an attendance sheet to include only students whose exam paper was actually graded.",
    whyItMatters:
      "Prevents NULLs from propagating into calculations, rankings, or NOT IN subqueries.",
    explanation:
      "`IS NOT NULL` is the exact inverse of `IS NULL`. Just as `= NULL` fails, `<> NULL` also yields `UNKNOWN` and returns zero rows! Always use `IS NOT NULL` whenever you want to verify a value is present.",
    howItWorks:
      "Tests each row's null marker for the specified column and retains rows where a concrete value exists.",
    whenToUse: [
      "Filtering out ungraded/incomplete records before ranking or displaying scores.",
      "Guarding subqueries used inside `NOT IN` against `NULL` values.",
    ],
    terminology: [
      {
        term: "Non-Null Guard",
        definition: "Using IS NOT NULL to guarantee downstream expressions or NOT IN lists contain no NULLs.",
      },
    ],
    relatedConcepts: ["IS NULL", "NOT NULL", "IN"],
    generalSyntax: `SELECT column_list
FROM table_name
WHERE column_name IS NOT NULL;`,
    syntaxComponents: [
      {
        token: "IS NOT NULL",
        required: true,
        explanation: "Evaluates to TRUE when the cell contains any non-null value.",
      },
    ],
    universityTableIds: ["STUDENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "List only students who have recorded marks",
        problemStatement: "Display all students with non-null marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        queryExplanation: "Excludes Nora Singh (NULL marks) cleanly.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Aarav Nair", 92],
            ["Maya Lin", 88],
            ["Rohan Patel", 76],
            ["Elena Cruz", 95],
            ["Kabir Verma", 68],
          ],
        },
        outputExplanation: "Returns the 5 graded students.",
      },
      {
        level: "Intermediate",
        title: "List faculty members who have an assigned mentor",
        problemStatement: "Find junior/mentored instructors in FACULTY.",
        inputTables: ["FACULTY"],
        sqlQuery: `SELECT faculty_name, mentor_id
FROM FACULTY
WHERE mentor_id IS NOT NULL;`,
        queryExplanation: "Excludes Dr. Meera Rao (mentor_id IS NULL).",
        expectedOutput: {
          columns: ["faculty_name", "mentor_id"],
          rows: [
            ["Prof. Arjun Sen", 201],
            ["Dr. Clara Kim", 201],
            ["Prof. Vikram Das", 202],
          ],
        },
        outputExplanation: "Returns the 3 mentored faculty rows.",
      },
    ],
    executionSteps: [
      "Inspect each row in the source table.",
      "Check whether the column's NULL flag is false.",
      "Keep rows holding concrete values.",
    ],
    commonMistakes: [
      {
        title: "Writing WHERE marks <> NULL or != NULL",
        incorrectSql: `SELECT student_name FROM STUDENTS WHERE marks != NULL;`,
        whyItOccurs:
          "Any comparison operator (=, !=, <>) against NULL produces UNKNOWN and returns 0 rows.",
        correctedSql: `SELECT student_name FROM STUDENTS WHERE marks IS NOT NULL;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select student_id and marks for all graded students (non-null marks).",
        hint: "Use WHERE marks IS NOT NULL.",
        solutionSql: `SELECT student_id, marks
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Returns students 101 through 105.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Select Computer Science students (department_id = 1) who have recorded marks.",
        hint: "Combine department_id = 1 AND marks IS NOT NULL.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE department_id = 1 AND marks IS NOT NULL;`,
        solutionExplanation: "Returns Aarav (92) and Rohan (76), omitting Nora (NULL).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find faculty members who are NOT mentors to anyone else (safely handling NULL mentor_id).",
        hint: "Use NOT IN with WHERE mentor_id IS NOT NULL inside the subquery.",
        solutionSql: `SELECT faculty_id, faculty_name
FROM FACULTY
WHERE faculty_id NOT IN (
  SELECT mentor_id FROM FACULTY WHERE mentor_id IS NOT NULL
);`,
        solutionExplanation: "Returns Dr. Clara Kim (203) and Prof. Vikram Das (204).",
      },
    ],
    prerequisiteTopicIds: ["ch-05-is-null"],
    relatedTopicIds: ["ch-11-not-null", "ch-05-in"],
  },
];

import type { LessonContent } from "@/types/lesson";

export const CHAPTER_12_LESSONS: LessonContent[] = [
  {
    topicId: "ch-12-union",
    title: "UNION",
    simpleDefinition:
      "UNION stacks the result sets of two or more SELECT queries vertically into one combined result set and automatically removes duplicate rows.",
    analogy:
      "Combining the guest list of Students and the guest list of Faculty into one master invite list without printing anyone twice.",
    whyItMatters:
      "Whereas JOINs combine columns horizontally, set operations combine rows vertically from compatible queries.",
    explanation:
      "To use `UNION` (and any set operator), all participating `SELECT` queries must be **union-compatible**: they must return the exact same number of columns with compatible data types in matching positions. Column headers are taken from the first `SELECT`, and `ORDER BY` goes only at the very end of the combined query.",
    howItWorks:
      "The DBMS executes both `SELECT` queries, concatenates their output rows, and sorts/hashes the combined set to eliminate duplicate rows.",
    whenToUse: [
      "Merging names or IDs from two different tables (e.g., all campus members from STUDENTS and FACULTY).",
      "Combining results from separate conditions when duplicates must be removed.",
    ],
    terminology: [
      {
        term: "Union Compatibility",
        definition: "Requirement that all queries in a set operation return equal column counts and compatible column types.",
      },
    ],
    relatedConcepts: ["UNION ALL", "INTERSECT", "EXCEPT"],
    generalSyntax: `SELECT col_1, col_2 FROM table_a
UNION
SELECT col_1, col_2 FROM table_b
ORDER BY col_1;`,
    syntaxComponents: [
      {
        token: "UNION",
        required: true,
        explanation: "Vertical set union that deduplicates identical rows.",
      },
      {
        token: "ORDER BY",
        required: false,
        explanation: "Must appear once at the very end to sort the combined result.",
      },
    ],
    universityTableIds: ["STUDENTS", "FACULTY", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Combine all campus people (Students and Faculty)",
        problemStatement:
          "Produce one combined alphabetical directory of all student names and faculty names.",
        inputTables: ["STUDENTS", "FACULTY"],
        sqlQuery: `SELECT student_name AS person_name, 'Student' AS role
FROM STUDENTS
UNION
SELECT faculty_name AS person_name, 'Faculty' AS role
FROM FACULTY
ORDER BY person_name ASC;`,
        queryExplanation:
          "Both queries project 2 compatible text columns; ORDER BY sorts all 10 combined rows.",
        expectedOutput: {
          columns: ["person_name", "role"],
          rows: [
            ["Aarav Nair", "Student"],
            ["Dr. Clara Kim", "Faculty"],
            ["Dr. Meera Rao", "Faculty"],
            ["Elena Cruz", "Student"],
            ["Kabir Verma", "Student"],
            ["Maya Lin", "Student"],
            ["Nora Singh", "Student"],
            ["Prof. Arjun Sen", "Faculty"],
            ["Prof. Vikram Das", "Faculty"],
            ["Rohan Patel", "Student"],
          ],
        },
        outputExplanation: "Merges 6 students + 4 faculty into 10 sorted directory rows.",
      },
      {
        level: "Intermediate",
        title: "Deduplicate department IDs across STUDENTS and FACULTY",
        problemStatement:
          "Find all distinct department_ids that have either a student OR a faculty member.",
        inputTables: ["STUDENTS", "FACULTY"],
        sqlQuery: `SELECT department_id FROM STUDENTS
UNION
SELECT department_id FROM FACULTY
ORDER BY department_id;`,
        queryExplanation:
          "UNION removes duplicates across both tables, yielding 1, 2, 3 once each.",
        expectedOutput: {
          columns: ["department_id"],
          rows: [[1], [2], [3]],
        },
        outputExplanation: "Department 4 (Mathematics) has neither students nor faculty.",
      },
    ],
    executionSteps: [
      "Verify both SELECTs have equal column counts and compatible types.",
      "Execute first SELECT and second SELECT.",
      "Merge rows and deduplicate identical tuples.",
      "Apply final ORDER BY if present.",
    ],
    commonMistakes: [
      {
        title: "Mismatched column counts between queries",
        incorrectSql: `SELECT student_name, city FROM STUDENTS UNION SELECT faculty_name FROM FACULTY;`,
        whyItOccurs:
          "First query has 2 columns and second has 1 column, violating union compatibility.",
        correctedSql: `SELECT student_name FROM STUDENTS UNION SELECT faculty_name FROM FACULTY;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Combine all department_ids from STUDENTS and COURSES using UNION.",
        hint: "Select department_id from each table separated by UNION.",
        solutionSql: `SELECT department_id FROM STUDENTS
UNION
SELECT department_id FROM COURSES
ORDER BY department_id;`,
        solutionExplanation: "Returns 1, 2, 3, and 4 (since COURSES includes department 4).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Create a combined list of high-scoring students (marks >= 90) and senior faculty (mentor_id IS NULL) labeled 'Honors' and 'Lead'.",
        hint: "Use constant string labels in the second column.",
        solutionSql: `SELECT student_name AS name, 'Honors' AS category
FROM STUDENTS WHERE marks >= 90
UNION
SELECT faculty_name AS name, 'Lead' AS category
FROM FACULTY WHERE mentor_id IS NULL;`,
        solutionExplanation: "Returns Aarav Nair, Elena Cruz, and Dr. Meera Rao.",
      },
      {
        difficulty: "Challenge",
        prompt: "List all course_ids that either carry 4 credits OR have at least one enrollment using UNION.",
        hint: "Combine COURSES WHERE credits = 4 with ENROLLMENTS course_id.",
        solutionSql: `SELECT course_id FROM COURSES WHERE credits = 4
UNION
SELECT course_id FROM ENROLLMENTS
ORDER BY course_id;`,
        solutionExplanation: "Returns CS101, CS204, DS105, MA102 (omitting EC110).",
      },
    ],
    prerequisiteTopicIds: ["ch-04-distinct"],
    relatedTopicIds: ["ch-12-union-all", "ch-12-intersect", "ch-12-except"],
  },
  {
    topicId: "ch-12-union-all",
    title: "UNION ALL",
    simpleDefinition:
      "UNION ALL stacks the results of two or more compatible SELECT queries vertically while keeping ALL rows, including duplicates.",
    analogy:
      "Appending January's sales log and February's sales log together without deleting rows that happen to have the same amount.",
    whyItMatters:
      "Because UNION ALL skips the expensive deduplication sort/hash step, it is significantly faster than UNION whenever duplicates are impossible or desired.",
    explanation:
      "`UNION ALL` follows the exact same union-compatibility rules as `UNION` (equal column count, matching types, `ORDER BY` at the end), except it performs pure concatenation. If you already know two tables cannot overlap (e.g., Students tagged `'Student'` vs Faculty tagged `'Faculty'`), prefer `UNION ALL` for better performance.",
    howItWorks:
      "Streams all rows from the first `SELECT` directly followed by all rows from the second `SELECT` without checking for duplicates.",
    whenToUse: [
      "Merging disjoint tagged sets (`'Student'` vs `'Faculty'`).",
      "Counting total occurrences across multiple tables where duplicates must be preserved.",
    ],
    terminology: [
      {
        term: "Bag Union",
        definition: "Multiset union keeping all duplicate occurrences rather than collapsing them.",
      },
    ],
    relatedConcepts: ["UNION", "INTERSECT", "EXCEPT"],
    generalSyntax: `SELECT col_1, col_2 FROM table_a
UNION ALL
SELECT col_1, col_2 FROM table_b;`,
    syntaxComponents: [
      {
        token: "UNION ALL",
        required: true,
        explanation: "Appends results directly without deduplication overhead.",
      },
    ],
    universityTableIds: ["STUDENTS", "FACULTY", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Keep duplicate department references across STUDENTS and FACULTY",
        problemStatement:
          "List every department_id occurrence across both STUDENTS (6 rows) and FACULTY (4 rows).",
        inputTables: ["STUDENTS", "FACULTY"],
        sqlQuery: `SELECT department_id FROM STUDENTS
UNION ALL
SELECT department_id FROM FACULTY
ORDER BY department_id;`,
        queryExplanation: "Retains all 10 department_id values (five 1s, three 2s, two 3s).",
        expectedOutput: {
          columns: ["department_id"],
          rows: [[1], [1], [1], [1], [1], [2], [2], [2], [3], [3]],
        },
        outputExplanation:
          "Unlike UNION (3 rows), UNION ALL preserves all 10 entries.",
      },
      {
        level: "Intermediate",
        title: "Fast tagged campus directory with UNION ALL",
        problemStatement:
          "Combine student and faculty names with role labels without paying a duplicate-removal sort cost.",
        inputTables: ["STUDENTS", "FACULTY"],
        sqlQuery: `SELECT student_name AS name, 'Student' AS role FROM STUDENTS
UNION ALL
SELECT faculty_name AS name, 'Faculty' AS role FROM FACULTY;`,
        queryExplanation:
          "Since 'Student' != 'Faculty', rows cannot collide, making UNION ALL strictly better than UNION.",
        expectedOutput: {
          columns: ["name", "role"],
          rows: [
            ["Aarav Nair", "Student"],
            ["Maya Lin", "Student"],
            ["Rohan Patel", "Student"],
            ["Elena Cruz", "Student"],
            ["Kabir Verma", "Student"],
            ["Nora Singh", "Student"],
            ["Dr. Meera Rao", "Faculty"],
            ["Prof. Arjun Sen", "Faculty"],
            ["Dr. Clara Kim", "Faculty"],
            ["Prof. Vikram Das", "Faculty"],
          ],
        },
        outputExplanation: "Returns all 10 rows with zero deduplication overhead.",
      },
    ],
    executionSteps: [
      "Verify column counts and types match across SELECTs.",
      "Stream all rows from query 1, then stream all rows from query 2.",
      "Sort at the end only if ORDER BY is specified.",
    ],
    commonMistakes: [
      {
        title: "Using UNION everywhere out of habit when duplicates cannot occur",
        incorrectSql: `SELECT student_name, 'Student' FROM STUDENTS UNION SELECT faculty_name, 'Faculty' FROM FACULTY;`,
        whyItOccurs:
          "Forces an unnecessary sort/hash deduplication pass across large tables.",
        correctedSql: `SELECT student_name, 'Student' FROM STUDENTS UNION ALL SELECT faculty_name, 'Faculty' FROM FACULTY;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Combine all department_ids from STUDENTS and COURSES using UNION ALL.",
        hint: "Use UNION ALL between the two queries.",
        solutionSql: `SELECT department_id FROM STUDENTS
UNION ALL
SELECT department_id FROM COURSES;`,
        solutionExplanation: "Returns 6 + 5 = 11 department_id values.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Wrap a UNION ALL query inside a derived table to count total headcount across STUDENTS and FACULTY.",
        hint: "SELECT COUNT(*) FROM (SELECT student_id FROM STUDENTS UNION ALL SELECT faculty_id FROM FACULTY) AS people;",
        solutionSql: `SELECT COUNT(*) AS campus_headcount
FROM (
  SELECT student_id AS id FROM STUDENTS
  UNION ALL
  SELECT faculty_id AS id FROM FACULTY
) AS campus_people;`,
        solutionExplanation: "Returns 6 + 4 = 10.",
      },
      {
        difficulty: "Challenge",
        prompt: "Count how many total references each department_id has across STUDENTS, FACULTY, and COURSES combined.",
        hint: "Stack department_id from all three tables with UNION ALL, then GROUP BY department_id.",
        solutionSql: `SELECT department_id, COUNT(*) AS total_references
FROM (
  SELECT department_id FROM STUDENTS
  UNION ALL
  SELECT department_id FROM FACULTY
  UNION ALL
  SELECT department_id FROM COURSES
) AS refs
GROUP BY department_id
ORDER BY department_id;`,
        solutionExplanation: "Dept 1: 3+2+2=7; Dept 2: 2+1+1=4; Dept 3: 1+1+1=3; Dept 4: 0+0+1=1.",
      },
    ],
    prerequisiteTopicIds: ["ch-12-union"],
    relatedTopicIds: ["ch-12-intersect", "ch-13-recursive-ctes"],
  },
  {
    topicId: "ch-12-intersect",
    title: "INTERSECT",
    simpleDefinition:
      "INTERSECT returns only the distinct rows that appear in BOTH the first query result and the second query result.",
    analogy:
      "The overlapping middle area of a Venn diagram—departments that have BOTH students AND faculty.",
    whyItMatters:
      "Expresses 'belongs to both sets' concisely without complex multi-table joins or nested IN subqueries.",
    explanation:
      "`INTERSECT` compares every complete output row from query 1 against query 2 and keeps only exact matches (deduplicated). Like `UNION`, both queries must share identical column counts and compatible types.",
    howItWorks:
      "Executes both queries, computes the set intersection of their distinct tuples, and emits matching rows.",
    whenToUse: [
      "Finding overlapping IDs across two tables or two independent conditions.",
      "Validating shared membership (e.g., students enrolled in BOTH CS101 and CS204).",
    ],
    terminology: [
      {
        term: "Set Intersection",
        definition: "Elements present simultaneously in both set A and set B.",
      },
    ],
    relatedConcepts: ["UNION", "EXCEPT", "INNER JOIN"],
    generalSyntax: `SELECT col_1 FROM table_a
INTERSECT
SELECT col_1 FROM table_b;`,
    syntaxComponents: [
      {
        token: "INTERSECT",
        required: true,
        explanation: "Retains only rows present in both SELECT outputs.",
      },
    ],
    universityTableIds: ["ENROLLMENTS", "STUDENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Students enrolled in BOTH CS101 and DS105",
        problemStatement:
          "Find student_ids appearing in ENROLLMENTS for CS101 AND for DS105.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS101'
INTERSECT
SELECT student_id FROM ENROLLMENTS WHERE course_id = 'DS105';`,
        queryExplanation:
          "CS101 has (101, 103, 104); DS105 has (102, 104). Only 104 appears in both.",
        expectedOutput: {
          columns: ["student_id"],
          rows: [[104]],
        },
        outputExplanation: "Elena Cruz (104) is taking both CS101 and DS105.",
      },
      {
        level: "Intermediate",
        title: "Departments having both students and faculty",
        problemStatement:
          "Find department_ids represented in both STUDENTS and FACULTY.",
        inputTables: ["STUDENTS", "FACULTY"],
        sqlQuery: `SELECT department_id FROM STUDENTS
INTERSECT
SELECT department_id FROM FACULTY
ORDER BY department_id;`,
        queryExplanation: "Returns departments 1, 2, and 3.",
        expectedOutput: {
          columns: ["department_id"],
          rows: [[1], [2], [3]],
        },
        outputExplanation: "All three populated departments appear in both tables.",
      },
    ],
    executionSteps: [
      "Evaluate query 1 and query 2.",
      "Hash or sort both distinct result sets.",
      "Emit only tuples present in both sets.",
    ],
    commonMistakes: [
      {
        title: "Expecting INTERSECT to return extra columns from only one side",
        incorrectSql: `SELECT student_id, grade FROM ENROLLMENTS WHERE course_id='CS101' INTERSECT SELECT student_id, grade FROM ENROLLMENTS WHERE course_id='DS105';`,
        whyItOccurs:
          "Elena got 'A' in CS101 and 'B' in DS105, so including grade causes ('104, A') != ('104, B') and drops her!",
        correctedSql: `SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS101'
INTERSECT
SELECT student_id FROM ENROLLMENTS WHERE course_id = 'DS105';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find student_ids who took BOTH 'CS101' and 'CS204' using INTERSECT.",
        hint: "Intersect student_id for CS101 and CS204.",
        solutionSql: `SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS101'
INTERSECT
SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS204';`,
        solutionExplanation: "Returns 101 (Aarav Nair).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find course_ids that both carry 4 credits AND have at least one enrollment.",
        hint: "Intersect COURSES WHERE credits = 4 with ENROLLMENTS course_id.",
        solutionSql: `SELECT course_id FROM COURSES WHERE credits = 4
INTERSECT
SELECT course_id FROM ENROLLMENTS;`,
        solutionExplanation: "Returns CS101 and DS105 (MA102 is 4 credits but has 0 enrollments).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find student_names of students enrolled in both CS101 and DS105 using INTERSECT inside a subquery.",
        hint: "Filter STUDENTS WHERE student_id IN ( ... INTERSECT ... ).",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS101'
  INTERSECT
  SELECT student_id FROM ENROLLMENTS WHERE course_id = 'DS105'
);`,
        solutionExplanation: "Returns (104, 'Elena Cruz').",
      },
    ],
    prerequisiteTopicIds: ["ch-12-union"],
    relatedTopicIds: ["ch-12-except", "ch-10-exists"],
  },
  {
    topicId: "ch-12-except",
    title: "EXCEPT",
    simpleDefinition:
      "EXCEPT returns distinct rows from the first SELECT query that do NOT appear in the second SELECT query (set difference A − B).",
    analogy:
      "Taking the complete student roster and crossing off everyone who already registered for a course—leaving only unregistered students.",
    whyItMatters:
      "Expresses 'all items in A missing from B' cleanly without left-join null checks or NOT IN NULL traps.",
    explanation:
      "Order matters with `EXCEPT`! `A EXCEPT B` gives rows in `A` absent from `B`, whereas `B EXCEPT A` gives rows in `B` absent from `A`. (Note: Oracle uses the keyword `MINUS` for the exact same operation; PostgreSQL and SQLite use `EXCEPT`.)",
    howItWorks:
      "Evaluates both union-compatible queries, removes duplicates, and subtracts every tuple present in the second result from the first.",
    whenToUse: [
      "Finding students not yet enrolled, courses with zero registrations, or departments without students.",
      "Comparing two dataset snapshots to find missing rows.",
    ],
    terminology: [
      {
        term: "Set Difference (A − B)",
        definition: "Elements present in the first set and absent from the second set.",
      },
    ],
    relatedConcepts: ["INTERSECT", "NOT EXISTS", "LEFT JOIN"],
    generalSyntax: `SELECT col_1 FROM table_a
EXCEPT
SELECT col_1 FROM table_b;`,
    syntaxComponents: [
      {
        token: "EXCEPT",
        required: true,
        explanation: "Subtracts rows of the second query from the first query.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS", "DEPARTMENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Find students not enrolled in any course",
        problemStatement:
          "Subtract enrolled student_ids from all student_ids in STUDENTS.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT student_id FROM STUDENTS
EXCEPT
SELECT student_id FROM ENROLLMENTS
ORDER BY student_id;`,
        queryExplanation: "All IDs {101..106} minus enrolled {101..104} leaves {105, 106}.",
        expectedOutput: {
          columns: ["student_id"],
          rows: [[105], [106]],
        },
        outputExplanation: "Returns Kabir Verma (105) and Nora Singh (106).",
      },
      {
        level: "Intermediate",
        title: "Find courses with zero enrollments",
        problemStatement: "Subtract enrolled course_ids from COURSES.",
        inputTables: ["COURSES", "ENROLLMENTS"],
        sqlQuery: `SELECT course_id FROM COURSES
EXCEPT
SELECT course_id FROM ENROLLMENTS
ORDER BY course_id;`,
        queryExplanation: "{CS101, CS204, DS105, EC110, MA102} minus {CS101, CS204, DS105}.",
        expectedOutput: {
          columns: ["course_id"],
          rows: [["EC110"], ["MA102"]],
        },
        outputExplanation: "Identifies EC110 and MA102.",
      },
    ],
    executionSteps: [
      "Evaluate query 1 and query 2.",
      "Subtract every row found in query 2 from query 1's distinct rows.",
      "Emit surviving rows from query 1.",
    ],
    commonMistakes: [
      {
        title: "Reversing the order of queries around EXCEPT",
        incorrectSql: `SELECT student_id FROM ENROLLMENTS EXCEPT SELECT student_id FROM STUDENTS;`,
        whyItOccurs:
          "Because every enrolled student exists in STUDENTS, ENROLLMENTS EXCEPT STUDENTS returns 0 rows!",
        correctedSql: `SELECT student_id FROM STUDENTS EXCEPT SELECT student_id FROM ENROLLMENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find department_ids in DEPARTMENTS that have zero students using EXCEPT.",
        hint: "DEPARTMENTS EXCEPT STUDENTS.",
        solutionSql: `SELECT department_id FROM DEPARTMENTS
EXCEPT
SELECT department_id FROM STUDENTS;`,
        solutionExplanation: "Returns department_id 4 (Mathematics).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find student_ids enrolled in CS101 who are NOT enrolled in CS204.",
        hint: "Subtract CS204 enrollments from CS101 enrollments.",
        solutionSql: `SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS101'
EXCEPT
SELECT student_id FROM ENROLLMENTS WHERE course_id = 'CS204';`,
        solutionExplanation: "Returns 103 (Rohan) and 104 (Elena); 101 (Aarav) took both so he is excluded.",
      },
      {
        difficulty: "Challenge",
        prompt: "Retrieve the full names of unenrolled students using EXCEPT inside a subquery.",
        hint: "Wrap STUDENTS EXCEPT ENROLLMENTS inside WHERE student_id IN (...).",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE student_id IN (
  SELECT student_id FROM STUDENTS
  EXCEPT
  SELECT student_id FROM ENROLLMENTS
);`,
        solutionExplanation: "Returns (105, 'Kabir Verma') and (106, 'Nora Singh').",
      },
    ],
    prerequisiteTopicIds: ["ch-12-intersect"],
    relatedTopicIds: ["ch-10-not-exists", "ch-09-left-join"],
  },
];

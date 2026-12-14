import type { LessonContent } from "@/types/lesson";

export const CHAPTER_11_LESSONS: LessonContent[] = [
  {
    topicId: "ch-11-primary-key",
    title: "PRIMARY KEY",
    simpleDefinition:
      "The PRIMARY KEY constraint guarantees that a column (or composite column group) uniquely identifies each row and never contains NULL.",
    analogy:
      "A passport number printed on every citizenship record—mandatory and strictly unique.",
    whyItMatters:
      "Enforces Entity Integrity at the database level so duplicate or anonymous rows can never slip in.",
    explanation:
      "A table may have at most ONE `PRIMARY KEY` constraint. You can declare it inline on a single column (`student_id INT PRIMARY KEY`) or as a table-level constraint (`PRIMARY KEY (student_id, course_id)`) for composite keys. Internally, the RDBMS builds a unique index so lookups on the primary key are rapid.",
    howItWorks:
      "Before committing any `INSERT` or `UPDATE`, the engine checks that the primary key value is non-null and absent from the key index.",
    whenToUse: [
      "On every single table in a relational schema.",
      "Composite `PRIMARY KEY (a, b)` on junction tables when duplicate pairs must be impossible.",
    ],
    terminology: [
      {
        term: "Entity Integrity",
        definition: "Relational rule stating no primary key attribute may be NULL or duplicated.",
      },
    ],
    relatedConcepts: ["Primary Keys", "UNIQUE", "FOREIGN KEY"],
    generalSyntax: `CREATE TABLE table_name (
  id_col INT PRIMARY KEY,
  name_col VARCHAR(60) NOT NULL
);`,
    syntaxComponents: [
      {
        token: "PRIMARY KEY",
        required: true,
        explanation: "Combines UNIQUE and NOT NULL to enforce unique row identity.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Single-column PRIMARY KEY on STUDENTS",
        problemStatement: "Ensure no two students ever share the same student_id.",
        inputTables: ["STUDENTS"],
        sqlQuery: `CREATE TABLE STUDENTS (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL
);`,
        queryExplanation: "Rejects any insert with NULL student_id or duplicate ID like 101.",
        expectedOutput: {
          columns: ["constraint_check"],
          rows: [["INSERT (101, 'Dup') -> ERROR: UNIQUE constraint failed: STUDENTS.student_id"]],
        },
        outputExplanation: "Entity integrity prevents duplicate student IDs.",
      },
      {
        level: "Intermediate",
        title: "Composite PRIMARY KEY preventing duplicate course registrations",
        problemStatement:
          "Ensure a student cannot enroll in the exact same course twice in a registration table.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `CREATE TABLE COURSE_REGISTRATIONS (
  student_id INT NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  grade VARCHAR(2),
  PRIMARY KEY (student_id, course_id)
);`,
        queryExplanation:
          "(101, 'CS101') and (101, 'CS204') are allowed, while a second (101, 'CS101') is blocked.",
        expectedOutput: {
          columns: ["pair_1", "pair_2", "duplicate_pair"],
          rows: [["(101, CS101) OK", "(101, CS204) OK", "(101, CS101) REJECTED"]],
        },
        outputExplanation: "Composite key uniqueness applies to the pair together.",
      },
    ],
    executionSteps: [
      "Check incoming key column(s) for NULL.",
      "Probe the primary key unique index.",
      "Commit write if absent; reject with constraint violation if present.",
    ],
    commonMistakes: [
      {
        title: "Trying to declare two separate PRIMARY KEYs on one table",
        incorrectSql: `CREATE TABLE USERS (user_id INT PRIMARY KEY, email VARCHAR(100) PRIMARY KEY);`,
        whyItOccurs:
          "A table can have only one PRIMARY KEY; additional unique identifiers must use UNIQUE NOT NULL.",
        correctedSql: `CREATE TABLE USERS (
  user_id INT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Declare a DEPARTMENTS table with department_id INT as its PRIMARY KEY.",
        hint: "Place PRIMARY KEY next to department_id INT.",
        solutionSql: `CREATE TABLE DEPARTMENTS (
  department_id INT PRIMARY KEY,
  department_name VARCHAR(50) NOT NULL
);`,
        solutionExplanation: "Guarantees unique, non-null department IDs.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Create a SEMESTER_GRADES table using a composite PRIMARY KEY of (student_id, course_id, term).",
        hint: "Use table-level PRIMARY KEY (student_id, course_id, term).",
        solutionSql: `CREATE TABLE SEMESTER_GRADES (
  student_id INT NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  term VARCHAR(12) NOT NULL,
  grade VARCHAR(2),
  PRIMARY KEY (student_id, course_id, term)
);`,
        solutionExplanation: "Allows retaking a course in a different term while blocking duplicates in the same term.",
      },
      {
        difficulty: "Challenge",
        prompt: "Query STUDENTS to verify whether any primary key constraint violations could exist on student_id.",
        hint: "Check COUNT(*) vs COUNT(DISTINCT student_id) and COUNT(*) - COUNT(student_id).",
        solutionSql: `SELECT COUNT(*) AS rows_total,
       COUNT(DISTINCT student_id) AS distinct_pks,
       COUNT(*) - COUNT(student_id) AS null_pks
FROM STUDENTS;`,
        solutionExplanation: "Returns 6, 6, 0—verifying entity integrity.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-primary-keys", "ch-02-create-table"],
    relatedTopicIds: ["ch-11-unique", "ch-11-foreign-key"],
  },
  {
    topicId: "ch-11-foreign-key",
    title: "FOREIGN KEY",
    simpleDefinition:
      "The FOREIGN KEY constraint links a child column to a parent primary/unique key and enforces referential integrity across inserts, updates, and deletes.",
    analogy:
      "A train ticket listing a Train ID that must exist on the railway schedule—you cannot board a nonexistent train.",
    whyItMatters:
      "Prevents broken links and orphaned records across tables even when multiple applications write to the database.",
    explanation:
      "Declared with `FOREIGN KEY (child_col) REFERENCES parent_table(parent_col)`, this constraint lets you specify what happens when a parent row is deleted or its key changes: `ON DELETE RESTRICT` / `NO ACTION` (default: block deletion if children exist), `ON DELETE CASCADE` (automatically delete child rows too), or `ON DELETE SET NULL` (set child FK to `NULL`).",
    howItWorks:
      "Every insert/update on the child table validates the referenced key in the parent index; parent deletes/updates trigger the configured referential action.",
    whenToUse: [
      "Linking `STUDENTS.department_id` -> `DEPARTMENTS.department_id`.",
      "Using `ON DELETE CASCADE` for tightly owned child rows (like order items when an order is deleted).",
    ],
    terminology: [
      {
        term: "ON DELETE CASCADE",
        definition: "Action automatically deleting child rows when their parent row is deleted.",
      },
      {
        term: "ON DELETE SET NULL",
        definition: "Action setting the child foreign key to NULL when its parent row is removed.",
      },
    ],
    relatedConcepts: ["Foreign Keys", "PRIMARY KEY", "SQL Joins"],
    generalSyntax: `CREATE TABLE child_table (
  id INT PRIMARY KEY,
  parent_id INT,
  CONSTRAINT fk_parent
    FOREIGN KEY (parent_id) REFERENCES parent_table(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
);`,
    syntaxComponents: [
      {
        token: "FOREIGN KEY (parent_id) REFERENCES parent_table(id)",
        required: true,
        explanation: "Binds child column to parent key.",
      },
      {
        token: "ON DELETE / ON UPDATE",
        required: false,
        explanation: "Defines CASCADE, SET NULL, or RESTRICT behavior on parent modifications.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "COURSES", "ENROLLMENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Enforce valid student and course links in ENROLLMENTS",
        problemStatement:
          "Define ENROLLMENTS so every row must point to an existing student and existing course.",
        inputTables: ["STUDENTS", "COURSES", "ENROLLMENTS"],
        sqlQuery: `CREATE TABLE ENROLLMENTS (
  enrollment_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  grade VARCHAR(2) NOT NULL,
  FOREIGN KEY (student_id) REFERENCES STUDENTS(student_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES COURSES(course_id) ON DELETE RESTRICT
);`,
        queryExplanation:
          "Deleting a student automatically cleans up their enrollments; deleting a course with students enrolled is blocked.",
        expectedOutput: {
          columns: ["action", "outcome"],
          rows: [
            ["INSERT (7, 999, 'CS101', 'A')", "BLOCKED: student 999 missing"],
            ["DELETE FROM COURSES WHERE course_id='CS101'", "BLOCKED: ON DELETE RESTRICT"],
            ["DELETE FROM STUDENTS WHERE student_id=103", "ALLOWED: cascades to enrollment 4"],
          ],
        },
        outputExplanation: "Demonstrates fine-grained referential rules per relationship.",
      },
      {
        level: "Intermediate",
        title: "Self-referencing FK with ON DELETE SET NULL",
        problemStatement:
          "Configure FACULTY.mentor_id so removing a mentor clears mentor_id rather than deleting mentees.",
        inputTables: ["FACULTY"],
        sqlQuery: `CREATE TABLE FACULTY (
  faculty_id INT PRIMARY KEY,
  faculty_name VARCHAR(60) NOT NULL,
  department_id INT NOT NULL REFERENCES DEPARTMENTS(department_id),
  mentor_id INT REFERENCES FACULTY(faculty_id) ON DELETE SET NULL
);`,
        queryExplanation:
          "If Dr. Meera Rao (201) retires and is deleted, Arjun (202) and Clara (203) remain in FACULTY with mentor_id = NULL.",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name", "mentor_id_after_delete_201"],
          rows: [
            [202, "Prof. Arjun Sen", null],
            [203, "Dr. Clara Kim", null],
          ],
        },
        outputExplanation: "Preserves junior faculty rows safely via SET NULL.",
      },
    ],
    executionSteps: [
      "Validate foreign key value exists in parent table on child INSERT/UPDATE.",
      "Inspect child references when a parent row is updated or deleted.",
      "Apply RESTRICT, CASCADE, or SET NULL referential actions consistently.",
    ],
    commonMistakes: [
      {
        title: "Mismatched data types between FK and referenced PK",
        incorrectSql: `CREATE TABLE ENROLLMENTS (
  course_id INT REFERENCES COURSES(course_id) -- COURSES.course_id is VARCHAR(10)!
);`,
        whyItOccurs:
          "Foreign key and referenced primary key must share compatible data types.",
        correctedSql: `CREATE TABLE ENROLLMENTS (
  course_id VARCHAR(10) REFERENCES COURSES(course_id)
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Add a FOREIGN KEY on STUDENTS(department_id) referencing DEPARTMENTS(department_id).",
        hint: "Declare FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id).",
        solutionSql: `FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id)`,
        solutionExplanation: "Links every student to an existing department.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a query to verify whether any orphan student_id exists in ENROLLMENTS that is missing from STUDENTS.",
        hint: "Use LEFT JOIN ENROLLMENTS -> STUDENTS WHERE s.student_id IS NULL.",
        solutionSql: `SELECT e.enrollment_id, e.student_id
FROM ENROLLMENTS AS e
LEFT JOIN STUDENTS AS s ON e.student_id = s.student_id
WHERE s.student_id IS NULL;`,
        solutionExplanation: "Returns 0 rows, proving all enrollments obey referential integrity.",
      },
      {
        difficulty: "Challenge",
        prompt: "Write a CREATE TABLE for LAB_ASSIGNMENTS referencing COURSES with ON DELETE CASCADE and STUDENTS with ON DELETE CASCADE.",
        hint: "Include two FOREIGN KEY constraints.",
        solutionSql: `CREATE TABLE LAB_ASSIGNMENTS (
  assignment_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  submitted_on DATE,
  FOREIGN KEY (student_id) REFERENCES STUDENTS(student_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES COURSES(course_id) ON DELETE CASCADE
);`,
        solutionExplanation: "Automatically removes lab submissions if either the student or course is deleted.",
      },
    ],
    prerequisiteTopicIds: ["ch-11-primary-key"],
    relatedTopicIds: ["ch-01-foreign-keys", "ch-02-drop-table"],
  },
  {
    topicId: "ch-11-unique",
    title: "UNIQUE",
    simpleDefinition:
      "The UNIQUE constraint ensures every non-null value (or column combination) in a column is distinct across all rows in the table.",
    analogy:
      "A university email address: every student has a unique student_id (Primary Key) AND must also have a unique university email (UNIQUE).",
    whyItMatters:
      "Tables often have secondary identifiers besides the Primary Key—emails, course codes, or department names—that must never duplicate.",
    explanation:
      "Unlike `PRIMARY KEY` (only one per table, never allows `NULL`), a table can have multiple `UNIQUE` constraints, and standard SQL allows multiple `NULL`s in a `UNIQUE` column because two `NULL`s are not considered equal! Combining `UNIQUE` with `NOT NULL` enforces strict uniqueness for mandatory alternate keys.",
    howItWorks:
      "The DBMS maintains a unique index on the constrained column(s) and rejects inserts or updates that duplicate an existing non-null value.",
    whenToUse: [
      "Unique user emails, national IDs, or unique `department_name` values.",
      "Composite uniqueness such as `UNIQUE (student_id, course_id)`.",
    ],
    terminology: [
      {
        term: "Alternate Key",
        definition: "A candidate key not chosen as the Primary Key, protected instead via UNIQUE.",
      },
    ],
    relatedConcepts: ["PRIMARY KEY", "NOT NULL", "Indexes"],
    generalSyntax: `CREATE TABLE table_name (
  id INT PRIMARY KEY,
  email VARCHAR(120) UNIQUE,
  code VARCHAR(20) NOT NULL UNIQUE
);`,
    syntaxComponents: [
      {
        token: "UNIQUE",
        required: true,
        explanation: "Prevents duplicate non-null values in the column or column group.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Prevent duplicate department names",
        problemStatement:
          "Ensure two departments cannot both be named 'Computer Science' even with different IDs.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `CREATE TABLE DEPARTMENTS (
  department_id INT PRIMARY KEY,
  department_name VARCHAR(50) NOT NULL UNIQUE,
  building VARCHAR(30) NOT NULL
);`,
        queryExplanation:
          "Blocks inserting (5, 'Computer Science', 'New Hall') even though ID 5 is unused.",
        expectedOutput: {
          columns: ["test_insert", "result"],
          rows: [["(5, 'Computer Science', 'New Hall')", "ERROR: UNIQUE constraint failed: department_name"]],
        },
        outputExplanation: "Protects business uniqueness beyond the surrogate ID.",
      },
      {
        level: "Intermediate",
        title: "Composite UNIQUE constraint on student_id and course_id",
        problemStatement:
          "Keep surrogate enrollment_id as PRIMARY KEY while preventing duplicate (student_id, course_id) pairs.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `CREATE TABLE ENROLLMENTS (
  enrollment_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  grade VARCHAR(2) NOT NULL,
  UNIQUE (student_id, course_id)
);`,
        queryExplanation:
          "Surrogate enrollment_id remains easy to reference, while UNIQUE (student_id, course_id) stops double enrollment.",
        expectedOutput: {
          columns: ["rule", "behavior"],
          rows: [["UNIQUE (student_id, course_id)", "Blocks second (101, 'CS101') row"]],
        },
        outputExplanation: "Combines surrogate-key simplicity with composite uniqueness.",
      },
    ],
    executionSteps: [
      "Check incoming non-null value(s) against the unique index.",
      "Allow NULL unless NOT NULL is also declared.",
      "Reject duplicates with a UNIQUE constraint violation.",
    ],
    commonMistakes: [
      {
        title: "Assuming UNIQUE forbids NULL values automatically",
        incorrectSql: `CREATE TABLE ACCOUNTS (id INT PRIMARY KEY, email VARCHAR(100) UNIQUE);
INSERT INTO ACCOUNTS VALUES (1, NULL), (2, NULL); -- Both succeed!`,
        whyItOccurs:
          "UNIQUE allows NULLs in SQL; you must add NOT NULL if the value is required.",
        correctedSql: `CREATE TABLE ACCOUNTS (id INT PRIMARY KEY, email VARCHAR(100) NOT NULL UNIQUE);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Define a COURSES table where course_id is PRIMARY KEY and course_name is NOT NULL UNIQUE.",
        hint: "Add NOT NULL UNIQUE to course_name.",
        solutionSql: `CREATE TABLE COURSES (
  course_id VARCHAR(10) PRIMARY KEY,
  course_name VARCHAR(80) NOT NULL UNIQUE,
  credits INT NOT NULL
);`,
        solutionExplanation: "Prevents duplicate course names under different course codes.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a query to check whether city values in STUDENTS are unique.",
        hint: "Compare COUNT(*) and COUNT(DISTINCT city).",
        solutionSql: `SELECT COUNT(*) AS total_rows, COUNT(DISTINCT city) AS unique_cities
FROM STUDENTS;`,
        solutionExplanation: "6 vs 5 proves city is NOT unique (Bengaluru repeats), so UNIQUE should not be placed on city.",
      },
      {
        difficulty: "Challenge",
        prompt: "Create a ROOM_SCHEDULE table with schedule_id PK and a composite UNIQUE constraint on (room, time_slot).",
        hint: "Use UNIQUE (room, time_slot) at table level.",
        solutionSql: `CREATE TABLE ROOM_SCHEDULE (
  schedule_id INT PRIMARY KEY,
  room VARCHAR(20) NOT NULL,
  time_slot VARCHAR(20) NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  UNIQUE (room, time_slot)
);`,
        solutionExplanation: "Prevents double-booking the same room at the same time slot.",
      },
    ],
    prerequisiteTopicIds: ["ch-11-primary-key"],
    relatedTopicIds: ["ch-11-not-null", "ch-13-indexes"],
  },
  {
    topicId: "ch-11-not-null",
    title: "NOT NULL",
    simpleDefinition:
      "NOT NULL forces a column to always hold a concrete value—rejecting any INSERT or UPDATE that attempts to leave it NULL.",
    analogy:
      "Marking 'Student Name *Required' on an online admissions form so it cannot be submitted blank.",
    whyItMatters:
      "Prevents unexpected NULL propagation in queries, joins, and arithmetic where missing required fields would break application logic.",
    explanation:
      "In SQL, columns allow `NULL` by default unless marked `NOT NULL`. Look at `STUDENTS`: `student_name`, `department_id`, `age`, and `city` are `NOT NULL` because every student must have them, whereas `marks` is nullable (`NULL` allowed) because a newly admitted student might not have taken an exam yet!",
    howItWorks:
      "During `INSERT` or `UPDATE`, the DBMS verifies the column receives a non-null value (or a non-null `DEFAULT`) before saving.",
    whenToUse: [
      "Every mandatory domain attribute (`student_name`, `course_name`, `department_id`).",
      "Paired with `UNIQUE` on alternate keys.",
    ],
    terminology: [
      {
        term: "Nullability",
        definition: "Column property controlling whether missing/NULL entries are permitted.",
      },
    ],
    relatedConcepts: ["IS NULL", "DEFAULT", "PRIMARY KEY"],
    generalSyntax: `CREATE TABLE table_name (
  id INT PRIMARY KEY,
  required_col VARCHAR(60) NOT NULL,
  optional_col INT NULL
);`,
    syntaxComponents: [
      {
        token: "NOT NULL",
        required: true,
        explanation: "Inline column constraint disallowing NULL values.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Distinguishing required vs optional columns in STUDENTS",
        problemStatement:
          "Attempt to insert a student with NULL student_name vs NULL marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `-- Fails because student_name is NOT NULL:
INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)
VALUES (107, NULL, 1, 20, 80, 'Pune');`,
        queryExplanation: "NOT NULL blocks anonymous student rows immediately.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: NOT NULL constraint failed: STUDENTS.student_name"]],
        },
        outputExplanation: "Marks can be NULL (like Nora Singh 106), but student_name cannot.",
      },
      {
        level: "Intermediate",
        title: "Update attempt setting a NOT NULL column to NULL",
        problemStatement: "See how NOT NULL also protects UPDATE statements.",
        inputTables: ["STUDENTS"],
        sqlQuery: `UPDATE STUDENTS
SET city = NULL
WHERE student_id = 101;`,
        queryExplanation: "city is NOT NULL, so clearing Aarav's city to NULL is rejected.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: NOT NULL constraint failed: STUDENTS.city"]],
        },
        outputExplanation: "NOT NULL guards both inserts and updates.",
      },
    ],
    executionSteps: [
      "Evaluate incoming value (or DEFAULT) for the column on INSERT/UPDATE.",
      "Check whether the resulting value is NULL against NOT NULL metadata.",
      "Abort with a constraint error if NULL, otherwise persist the row.",
    ],
    commonMistakes: [
      {
        title: "Inserting empty string '' thinking it satisfies or fails NOT NULL consistently",
        incorrectSql: `INSERT INTO STUDENTS (student_id, student_name, department_id, age, city) VALUES (107, '', 1, 20, 'Pune');`,
        whyItOccurs:
          "In standard SQL (SQLite, Postgres, MySQL), '' is a 0-length string—NOT NULL! Pair NOT NULL with CHECK (LENGTH(TRIM(student_name)) > 0) to block blank names.",
        correctedSql: `student_name VARCHAR(60) NOT NULL CHECK (LENGTH(TRIM(student_name)) > 0)`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Create a CLUBS table where club_id is PRIMARY KEY and club_name is NOT NULL.",
        hint: "Add NOT NULL after VARCHAR(50).",
        solutionSql: `CREATE TABLE CLUBS (
  club_id INT PRIMARY KEY,
  club_name VARCHAR(50) NOT NULL
);`,
        solutionExplanation: "Prevents clubs without names.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Query STUDENTS to inspect which column actually contains a NULL value right now.",
        hint: "Check WHERE marks IS NULL.",
        solutionSql: `SELECT student_id, student_name, marks
FROM STUDENTS
WHERE marks IS NULL;`,
        solutionExplanation: "Confirms marks is nullable and Nora Singh currently has NULL marks.",
      },
      {
        difficulty: "Challenge",
        prompt: "Define a STUDENT_CONTACTS table requiring non-empty student_id and email using NOT NULL and CHECK.",
        hint: "Combine NOT NULL with CHECK (email LIKE '%@%').",
        solutionSql: `CREATE TABLE STUDENT_CONTACTS (
  student_id INT PRIMARY KEY REFERENCES STUDENTS(student_id),
  email VARCHAR(120) NOT NULL UNIQUE CHECK (email LIKE '%@%.%')
);`,
        solutionExplanation: "Prevents both NULLs and clearly invalid email strings.",
      },
    ],
    prerequisiteTopicIds: ["ch-05-is-null"],
    relatedTopicIds: ["ch-11-check", "ch-11-default"],
  },
  {
    topicId: "ch-11-check",
    title: "CHECK",
    simpleDefinition:
      "CHECK enforces a custom boolean rule on column values so only rows satisfying the condition (or NULL) can be saved.",
    analogy:
      "A turnstile rule stating 'Exam marks must be between 0 and 100'—anyone trying to enter -5 or 150 gets stopped at the door.",
    whyItMatters:
      "Data types alone allow negative ages (`-3`) or invalid percentages (`250`); CHECK encodes domain invariants directly inside the table.",
    explanation:
      "`CHECK (condition)` tests any row-level boolean predicate using the row's own columns (never subqueries or other tables). Note a crucial subtlety with three-valued logic: a `CHECK` constraint fails ONLY when the expression evaluates to `FALSE`—so `NULL` values pass `CHECK (marks BETWEEN 0 AND 100)` unless `NOT NULL` is also specified!",
    howItWorks:
      "On `INSERT` or `UPDATE`, the DBMS evaluates the `CHECK` expression against the new row values and rejects the write if it returns `FALSE`.",
    whenToUse: [
      "Bounding numeric ranges (`marks BETWEEN 0 AND 100`, `credits IN (1, 2, 3, 4)`).",
      "Restricting allowed status strings (`grade IN ('A', 'B', 'C', 'D', 'F')`).",
    ],
    terminology: [
      {
        term: "Domain Constraint",
        definition: "Rule restricting the permissible values an attribute may hold.",
      },
    ],
    relatedConcepts: ["NOT NULL", "BETWEEN", "Data Types"],
    generalSyntax: `CREATE TABLE table_name (
  id INT PRIMARY KEY,
  marks INT CHECK (marks BETWEEN 0 AND 100),
  age INT NOT NULL CHECK (age >= 16)
);`,
    syntaxComponents: [
      {
        token: "CHECK (condition)",
        required: true,
        explanation: "Boolean rule evaluated against each inserted/updated row.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Enforce valid exam marks (0..100) and age (>= 16)",
        problemStatement:
          "Guard STUDENTS against negative ages or out-of-range exam marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `CREATE TABLE STUDENTS (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL,
  department_id INT NOT NULL,
  age INT NOT NULL CHECK (age >= 16),
  marks INT CHECK (marks BETWEEN 0 AND 100),
  city VARCHAR(40) NOT NULL
);`,
        queryExplanation:
          "Allows Nora's NULL marks (UNKNOWN passes CHECK) while blocking -10 or 105.",
        expectedOutput: {
          columns: ["test_marks", "outcome"],
          rows: [
            [92, "ACCEPTED"],
            [null, "ACCEPTED (NULL passes CHECK unless NOT NULL is set)"],
            [110, "ERROR: CHECK constraint failed"],
          ],
        },
        outputExplanation: "Domain boundaries are enforced automatically on every write.",
      },
      {
        level: "Intermediate",
        title: "Multi-column table-level CHECK constraint",
        problemStatement:
          "Ensure a course schedule's end_time is strictly after its start_time.",
        inputTables: ["COURSES"],
        sqlQuery: `CREATE TABLE CLASS_SLOTS (
  slot_id INT PRIMARY KEY,
  start_hour INT NOT NULL,
  end_hour INT NOT NULL,
  CHECK (end_hour > start_hour)
);`,
        queryExplanation:
          "Table-level CHECK can compare two columns within the same row.",
        expectedOutput: {
          columns: ["test_slot", "outcome"],
          rows: [
            ["start=9, end=11", "ACCEPTED"],
            ["start=14, end=13", "ERROR: CHECK constraint failed"],
          ],
        },
        outputExplanation: "Prevents inverted time intervals from entering the database.",
      },
    ],
    executionSteps: [
      "Evaluate CHECK expression on the new row values.",
      "If expression returns FALSE, abort INSERT/UPDATE.",
      "If TRUE or UNKNOWN (NULL), allow write to proceed.",
    ],
    commonMistakes: [
      {
        title: "Writing a subquery inside a CHECK constraint",
        incorrectSql: `CHECK (department_id IN (SELECT department_id FROM DEPARTMENTS))`,
        whyItOccurs:
          "SQL forbids subqueries in CHECK; cross-table validation must use FOREIGN KEY.",
        correctedSql: `FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id)`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Add a CHECK constraint to COURSES ensuring credits is between 1 and 6.",
        hint: "Use CHECK (credits BETWEEN 1 AND 6).",
        solutionSql: `credits INT NOT NULL CHECK (credits BETWEEN 1 AND 6)`,
        solutionExplanation: "Blocks 0-credit or negative-credit courses.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Define ENROLLMENTS so grade must be one of ('A', 'B', 'C', 'D', 'F').",
        hint: "Combine NOT NULL with CHECK (grade IN (...)).",
        solutionSql: `grade VARCHAR(2) NOT NULL CHECK (grade IN ('A', 'B', 'C', 'D', 'F'))`,
        solutionExplanation: "Prevents typos like 'Z' or 'Pass' in the grade column.",
      },
      {
        difficulty: "Challenge",
        prompt: "Write a CHECK constraint for a SCHOLARSHIP table ensuring grant_amount > 0 and min_marks BETWEEN 50 AND 100.",
        hint: "Attach CHECK constraints to both columns.",
        solutionSql: `CREATE TABLE SCHOLARSHIPS (
  scholarship_id INT PRIMARY KEY,
  grant_amount INT NOT NULL CHECK (grant_amount > 0),
  min_marks INT NOT NULL CHECK (min_marks BETWEEN 50 AND 100)
);`,
        solutionExplanation: "Enforces sensible positive amounts and valid mark thresholds.",
      },
    ],
    prerequisiteTopicIds: ["ch-11-not-null"],
    relatedTopicIds: ["ch-05-between", "ch-11-default"],
  },
  {
    topicId: "ch-11-default",
    title: "DEFAULT",
    simpleDefinition:
      "DEFAULT provides an automatic fallback value for a column whenever an INSERT omits that column.",
    analogy:
      "An admissions form where 'Country' comes pre-filled as 'India' unless the student writes something else.",
    whyItMatters:
      "Reduces boilerplate in INSERT statements and ensures status flags, timestamps, and starter credits always initialize cleanly.",
    explanation:
      "When a column has `DEFAULT value`, omitting it from an `INSERT INTO tbl (col1) VALUES (...)` list inserts `value` instead of `NULL`. Note that if you explicitly pass `NULL` (`VALUES (..., NULL)`), SQL inserts `NULL` (if nullable) or fails (if `NOT NULL`)—`DEFAULT` only triggers when the column is omitted or `DEFAULT` keyword is passed.",
    howItWorks:
      "During `INSERT`, any omitted column with a `DEFAULT` definition receives its configured constant or expression (such as `CURRENT_TIMESTAMP`).",
    whenToUse: [
      "Default course credits (`DEFAULT 3`), default status (`DEFAULT 'Active'`), or `CURRENT_TIMESTAMP`.",
      "Allowing `ALTER TABLE ... ADD COLUMN ... NOT NULL DEFAULT ...` on populated tables.",
    ],
    terminology: [
      {
        term: "Fallback Value",
        definition: "Automatic column value substituted when an INSERT leaves the column unspecified.",
      },
    ],
    relatedConcepts: ["INSERT", "ALTER TABLE", "NOT NULL"],
    generalSyntax: `CREATE TABLE table_name (
  id INT PRIMARY KEY,
  credits INT NOT NULL DEFAULT 3,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
    syntaxComponents: [
      {
        token: "DEFAULT value",
        required: true,
        explanation: "Literal constant or deterministic expression (like CURRENT_TIMESTAMP).",
      },
    ],
    universityTableIds: ["COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Default course credits to 3 when omitted",
        problemStatement:
          "Create COURSES with DEFAULT 3 on credits and insert a course omitting credits.",
        inputTables: ["COURSES"],
        sqlQuery: `CREATE TABLE COURSES (
  course_id VARCHAR(10) PRIMARY KEY,
  course_name VARCHAR(80) NOT NULL,
  credits INT NOT NULL DEFAULT 3,
  department_id INT NOT NULL
);

INSERT INTO COURSES (course_id, course_name, department_id)
VALUES ('CS215', 'Database Security', 1);`,
        queryExplanation:
          "Because credits is omitted in INSERT, SQL automatically populates 3.",
        expectedOutput: {
          columns: ["course_id", "course_name", "credits", "department_id"],
          rows: [["CS215", "Database Security", 3, 1]],
        },
        outputExplanation: "The inserted row receives credits = 3 automatically.",
      },
      {
        level: "Intermediate",
        title: "Passing explicit NULL vs omitting a DEFAULT column",
        problemStatement:
          "Observe the difference when grade has DEFAULT 'P' and NULL is passed explicitly.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `-- Omitting grade uses DEFAULT 'P'; passing NULL inserts NULL (or fails if NOT NULL):
INSERT INTO ENROLLMENTS_LOG (enrollment_id, student_id) VALUES (1, 101);`,
        queryExplanation: "Omitting the column triggers DEFAULT; passing NULL does not.",
        expectedOutput: {
          columns: ["enrollment_id", "student_id", "grade"],
          rows: [[1, 101, "P"]],
        },
        outputExplanation: "Omitting grade produces 'P'.",
      },
    ],
    executionSteps: [
      "Inspect omitted columns in the INSERT column list.",
      "Substitute each omitted column's DEFAULT expression.",
      "Validate CHECK / NOT NULL and write the row.",
    ],
    commonMistakes: [
      {
        title: "Expecting DEFAULT to replace an explicit NULL",
        incorrectSql: `INSERT INTO COURSES (course_id, course_name, credits, department_id) VALUES ('CS215', 'Security', NULL, 1);`,
        whyItOccurs:
          "Explicitly passing NULL asks SQL to store NULL (failing NOT NULL) rather than using DEFAULT.",
        correctedSql: `INSERT INTO COURSES (course_id, course_name, department_id) VALUES ('CS215', 'Security', 1);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Create a STUDENTS_EXT table with city defaulting to 'Bengaluru'.",
        hint: "Write city VARCHAR(40) NOT NULL DEFAULT 'Bengaluru'.",
        solutionSql: `CREATE TABLE STUDENTS_EXT (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL,
  city VARCHAR(40) NOT NULL DEFAULT 'Bengaluru'
);`,
        solutionExplanation: "Any student inserted without city receives 'Bengaluru'.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Insert a new course ('DS201', 'Applied ML', department 2) relying on DEFAULT 4 for credits.",
        hint: "Omit credits from the INSERT column list.",
        solutionSql: `INSERT INTO COURSES (course_id, course_name, department_id)
VALUES ('DS201', 'Applied ML', 2);`,
        solutionExplanation: "Stores DS201 with the table's default credit value.",
      },
      {
        difficulty: "Challenge",
        prompt: "Alter STUDENTS to add enrolled_year INT NOT NULL with DEFAULT 2026.",
        hint: "Use ALTER TABLE STUDENTS ADD COLUMN ...;",
        solutionSql: `ALTER TABLE STUDENTS
ADD COLUMN enrolled_year INT NOT NULL DEFAULT 2026;`,
        solutionExplanation: "Safely backfills 2026 for all 6 existing student rows.",
      },
    ],
    prerequisiteTopicIds: ["ch-11-not-null"],
    relatedTopicIds: ["ch-02-alter-table", "ch-03-insert"],
  },
];

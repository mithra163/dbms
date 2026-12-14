import type { LessonContent } from "@/types/lesson";

export const CHAPTER_01_LESSONS: LessonContent[] = [
  {
    topicId: "ch-01-data-and-information",
    title: "Data and Information",
    simpleDefinition:
      "Data consists of raw, unprocessed facts such as numbers or names, while information is data organized and interpreted so it answers a question or supports a decision.",
    analogy:
      "A scattered pile of exam score slips is data; a sorted grade report showing class averages and top performers is information.",
    whyItMatters:
      "Understanding the difference explains why databases exist: they store raw data reliably so queries can turn it into accurate information on demand.",
    explanation:
      "In computing, raw facts like `92`, `Aarav Nair`, or `Bengaluru` carry little meaning on their own. When we attach structure (column labels such as `marks`, `student_name`, and `city`) and apply filtering, grouping, or sorting, those facts answer concrete questions like 'Which Computer Science students scored above 85?'. Databases preserve clean raw data so multiple reports and applications can derive different kinds of information from the same single source of truth.",
    howItWorks:
      "Applications record raw events and facts into structured table columns. Later, queries combine, filter, and aggregate those stored facts into summaries, charts, and operational lists.",
    whenToUse: [
      "When deciding which raw facts must be stored permanently versus computed dynamically at query time.",
      "When designing schemas so derived values (like age totals or averages) are calculated from clean base facts.",
    ],
    terminology: [
      {
        term: "Raw Data",
        definition: "Unprocessed symbols, measurements, or text values before context is applied.",
      },
      {
        term: "Information",
        definition: "Processed, contextualized data that reduces uncertainty or answers a specific question.",
      },
      {
        term: "Metadata",
        definition: "Data describing data, such as column names, data types, and table constraints.",
      },
    ],
    relatedConcepts: ["Database", "Metadata", "DQL Queries"],
    generalSyntax: `-- Storing raw data vs deriving information via SQL
SELECT column_list
FROM table_name
WHERE filter_condition;`,
    syntaxComponents: [
      {
        token: "table_name",
        required: true,
        explanation: "Holds the stored raw facts structured into rows and columns.",
      },
      {
        token: "SELECT column_list",
        required: true,
        explanation: "Picks or computes the meaningful output fields to present as information.",
      },
      {
        token: "WHERE filter_condition",
        required: false,
        explanation: "Narrows raw facts down to the exact subset needed for a decision.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Turn raw student rows into an honors shortlist",
        problemStatement:
          "Identify students who scored 90 or above so the department can send merit letters.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, marks
FROM STUDENTS
WHERE marks >= 90;`,
        queryExplanation:
          "Reads the stored student records and filters for marks at least 90, transforming six raw rows into an actionable merit list.",
        expectedOutput: {
          columns: ["student_name", "marks"],
          rows: [
            ["Aarav Nair", 92],
            ["Elena Cruz", 95],
          ],
        },
        outputExplanation:
          "Only Aarav Nair (92) and Elena Cruz (95) satisfy marks >= 90; Nora Singh has NULL marks and is excluded.",
      },
      {
        level: "Intermediate",
        title: "Summarize raw marks into class-level information",
        problemStatement:
          "Compute how many students have recorded marks and their overall average score.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT COUNT(marks) AS graded_students, AVG(marks) AS avg_marks
FROM STUDENTS;`,
        queryExplanation:
          "Aggregates individual mark values into two summary metrics rather than storing a separate hardcoded average.",
        expectedOutput: {
          columns: ["graded_students", "avg_marks"],
          rows: [[5, 83.8]],
        },
        outputExplanation:
          "Five students have non-null marks summing to 419, giving an exact average of 83.8.",
      },
    ],
    executionSteps: [
      "Read raw rows from the stored STUDENTS table.",
      "Apply metadata (column names and types) so numbers like 92 are interpreted as marks.",
      "Evaluate predicates or aggregate functions over the raw values.",
      "Return a structured result table representing actionable information.",
    ],
    commonMistakes: [
      {
        title: "Storing calculated summaries instead of raw facts",
        incorrectSql: `-- Anti-pattern: storing static average_marks inside every department row`,
        whyItOccurs:
          "Beginners often store derived totals manually, which go stale whenever a student's marks change.",
        correctedSql: `SELECT department_id, AVG(marks) AS average_marks
FROM STUDENTS
GROUP BY department_id;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List each student's name and city from STUDENTS to form a student directory.",
        hint: "Select student_name and city from STUDENTS.",
        solutionSql: `SELECT student_name, city
FROM STUDENTS;`,
        solutionExplanation:
          "Projects two columns from raw student records to produce a readable city directory.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Find all students located in Bengaluru to plan a local alumni meetup.",
        hint: "Filter city = 'Bengaluru'.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE city = 'Bengaluru';`,
        solutionExplanation:
          "Turns city attributes into a targeted attendee list (Aarav Nair and Elena Cruz).",
      },
      {
        difficulty: "Challenge",
        prompt: "Identify students whose exam marks are not yet recorded so coordinators can follow up.",
        hint: "Use IS NULL on the marks column.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE marks IS NULL;`,
        solutionExplanation:
          "Finds Nora Singh (106), converting missing data into an operational follow-up task.",
      },
    ],
    prerequisiteTopicIds: [],
    relatedTopicIds: ["ch-01-database", "ch-04-select"],
  },
  {
    topicId: "ch-01-database",
    title: "Database",
    simpleDefinition:
      "A database is an organized, persistent collection of related data structured so it can be stored, updated, and queried efficiently.",
    analogy:
      "A university filing room where student files, course catalogs, and grade sheets sit in labeled, cross-referenced cabinets instead of random cardboard boxes.",
    whyItMatters:
      "Flat text files or disconnected spreadsheets duplicate data and corrupt easily when multiple users edit them; databases centralize and protect shared records.",
    explanation:
      "A database groups related tables under one coherent schema. In our University database, DEPARTMENTS, STUDENTS, COURSES, ENROLLMENTS, and FACULTY live together because they describe parts of the same domain. Separating students from courses into distinct tables prevents repeating department buildings or course credits on every enrollment line.",
    howItWorks:
      "Data is stored on durable disk pages managed by storage structures, indexed for fast lookup, and organized by schema definitions that enforce structure across every record.",
    whenToUse: [
      "Whenever data must persist reliably beyond a single program run.",
      "Whenever multiple entities relate to each other and must remain consistent.",
    ],
    terminology: [
      {
        term: "Schema",
        definition: "The blueprint defining tables, columns, data types, and relationships inside a database.",
      },
      {
        term: "Persistence",
        definition: "The guarantee that stored records survive application restarts and power loss.",
      },
      {
        term: "Data Redundancy",
        definition: "Unnecessary duplication of the same fact in multiple places.",
      },
    ],
    relatedConcepts: ["DBMS", "RDBMS", "Schema Design"],
    generalSyntax: `-- Conceptual lifecycle of a relational database
CREATE DATABASE university_db;
-- Followed by tables such as STUDENTS, COURSES, DEPARTMENTS`,
    syntaxComponents: [
      {
        token: "university_db",
        required: true,
        explanation: "Logical container holding related tables, views, and indexes.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Inspect all departments registered in the university database",
        problemStatement: "View the master list of academic departments stored in the database.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `SELECT department_id, department_name, building
FROM DEPARTMENTS;`,
        queryExplanation: "Reads every row in DEPARTMENTS without duplicating student data.",
        expectedOutput: {
          columns: ["department_id", "department_name", "building"],
          rows: [
            [1, "Computer Science", "Turing Hall"],
            [2, "Data Science", "Lovelace Wing"],
            [3, "Electronics", "Maxwell Block"],
            [4, "Mathematics", "Euler Center"],
          ],
        },
        outputExplanation:
          "Returns all four department records stored once in a single authoritative table.",
      },
      {
        level: "Intermediate",
        title: "Combine related tables from the same database",
        problemStatement:
          "Display each course along with the building of the department that offers it.",
        inputTables: ["COURSES", "DEPARTMENTS"],
        sqlQuery: `SELECT c.course_id, c.course_name, d.building
FROM COURSES AS c
INNER JOIN DEPARTMENTS AS d
  ON c.department_id = d.department_id;`,
        queryExplanation:
          "Connects COURSES and DEPARTMENTS using department_id so building names are never repeated inside COURSES.",
        expectedOutput: {
          columns: ["course_id", "course_name", "building"],
          rows: [
            ["CS101", "Database Systems", "Turing Hall"],
            ["CS204", "Query Optimization", "Turing Hall"],
            ["DS105", "Data Warehousing", "Lovelace Wing"],
            ["EC110", "Embedded Storage", "Maxwell Block"],
            ["MA102", "Discrete Math", "Euler Center"],
          ],
        },
        outputExplanation:
          "Each course resolves to its department's building dynamically from the shared database.",
      },
    ],
    executionSteps: [
      "Locate the target database catalog and verify table definitions exist.",
      "Open the requested table storage structures (COURSES, DEPARTMENTS).",
      "Resolve references between tables via matching key identifiers.",
      "Return the combined tabular output.",
    ],
    commonMistakes: [
      {
        title: "Confusing a database with a database management system",
        incorrectSql: `-- Saying "PostgreSQL is a database" when referring to the engine itself`,
        whyItOccurs:
          "In casual speech people say 'database' for both the stored data and the software managing it.",
        correctedSql: `-- PostgreSQL / SQLite is the DBMS software; university_db is the database.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all course IDs and course names stored in the COURSES table.",
        hint: "Query course_id and course_name from COURSES.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES;`,
        solutionExplanation: "Reads the course catalog table directly.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Display all student names alongside their department name.",
        hint: "Join STUDENTS with DEPARTMENTS on department_id.",
        solutionSql: `SELECT s.student_name, d.department_name
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;`,
        solutionExplanation: "Demonstrates how related tables in one database combine cleanly.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find all departments that offer 4-credit courses without repeating department names.",
        hint: "Use DISTINCT and join DEPARTMENTS with COURSES where credits = 4.",
        solutionSql: `SELECT DISTINCT d.department_name
FROM DEPARTMENTS AS d
INNER JOIN COURSES AS c
  ON d.department_id = c.department_id
WHERE c.credits = 4;`,
        solutionExplanation:
          "Returns Computer Science, Data Science, and Mathematics—each listed once.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-data-and-information"],
    relatedTopicIds: ["ch-01-dbms", "ch-02-create-database"],
  },
  {
    topicId: "ch-01-dbms",
    title: "DBMS",
    simpleDefinition:
      "A Database Management System (DBMS) is the software layer that sits between users/applications and raw storage to create, query, protect, and maintain databases.",
    analogy:
      "A university registrar's office: students and professors submit requests, and the office enforces rules, resolves simultaneous updates, keeps backups, and prevents unauthorized edits.",
    whyItMatters:
      "Without a DBMS, every application would have to write its own file-locking, crash-recovery, indexing, and permission logic from scratch.",
    explanation:
      "A DBMS such as SQLite, PostgreSQL, or MySQL provides four essential capabilities: Data Definition (defining schemas), Data Manipulation (inserting/updating/querying), Concurrency & Transaction Control (allowing safe simultaneous access without corrupting state), and Integrity/Security (enforcing constraints, types, and access rights).",
    howItWorks:
      "When you submit a SQL statement, the DBMS parses it, validates permissions and schema metadata, optimizes an execution plan, coordinates locks/transactions, reads or writes disk buffers, and returns results.",
    whenToUse: [
      "Whenever concurrent users or services read and write shared records.",
      "Whenever crash safety, constraint enforcement, and fast indexed queries matter.",
    ],
    terminology: [
      {
        term: "Query Engine",
        definition: "DBMS subsystem that parses, optimizes, and executes SQL statements.",
      },
      {
        term: "Storage Manager",
        definition: "Component responsible for disk pages, buffer cache, and durable writes.",
      },
      {
        term: "Concurrency Control",
        definition: "Mechanisms ensuring simultaneous transactions do not corrupt shared data.",
      },
    ],
    relatedConcepts: ["RDBMS", "Transactions", "Constraints"],
    generalSyntax: `-- A DBMS processes DDL, DML, DQL, and Transaction commands
CREATE TABLE ...;
INSERT INTO ...;
SELECT ...;
COMMIT;`,
    syntaxComponents: [
      {
        token: "DDL / DML / DQL / TCL",
        required: true,
        explanation: "Sub-languages interpreted by the DBMS to manage structure, data, queries, and transactions.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Verify DBMS constraint enforcement during an invalid insert",
        problemStatement:
          "Attempt to enroll a non-existent student (student_id = 999) into CS101.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES (7, 999, 'CS101', 'A');`,
        queryExplanation:
          "The DBMS checks the foreign key constraint linking ENROLLMENTS.student_id to STUDENTS.student_id before saving.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: FOREIGN KEY constraint failed (student_id 999 does not exist)"]],
          note: "The DBMS rejects the write so orphan enrollment records never enter the database.",
        },
        outputExplanation:
          "Because student_id 999 is absent from STUDENTS, the DBMS blocks the insert automatically.",
      },
      {
        level: "Intermediate",
        title: "Query verified enrollment records managed by the DBMS",
        problemStatement: "Retrieve all valid enrollments for student 101.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `SELECT enrollment_id, course_id, grade
FROM ENROLLMENTS
WHERE student_id = 101;`,
        queryExplanation: "Reads only committed, constraint-verified rows for Aarav Nair.",
        expectedOutput: {
          columns: ["enrollment_id", "course_id", "grade"],
          rows: [
            [1, "CS101", "A"],
            [2, "CS204", "A"],
          ],
        },
        outputExplanation: "Returns enrollments 1 and 2 belonging to student 101.",
      },
    ],
    executionSteps: [
      "Receive SQL text from the client application.",
      "Parse syntax and verify referenced tables/columns against catalog metadata.",
      "Enforce integrity constraints on writes or build an execution plan on reads.",
      "Return either verified result rows or a structured error message.",
    ],
    commonMistakes: [
      {
        title: "Expecting raw file edits to behave like a DBMS",
        incorrectSql: `-- Editing a CSV manually without type or key checks`,
        whyItOccurs:
          "Flat files accept duplicate IDs or letters in numeric fields silently.",
        correctedSql: `-- Let the DBMS enforce column types, PRIMARY KEY, and FOREIGN KEY checks.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Query all rows in ENROLLMENTS where the grade is 'A'.",
        hint: "Use SELECT * FROM ENROLLMENTS WHERE grade = 'A';.",
        solutionSql: `SELECT enrollment_id, student_id, course_id, grade
FROM ENROLLMENTS
WHERE grade = 'A';`,
        solutionExplanation: "Returns the four 'A' grade enrollment records (ids 1, 2, 3, 5).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Count how many enrollments exist per course_id using the DBMS query engine.",
        hint: "Group ENROLLMENTS by course_id and use COUNT(*).",
        solutionSql: `SELECT course_id, COUNT(*) AS total_enrolled
FROM ENROLLMENTS
GROUP BY course_id;`,
        solutionExplanation: "Aggregates CS101 (3), CS204 (1), and DS105 (2).",
      },
      {
        difficulty: "Challenge",
        prompt: "Explain why inserting an enrollment for course_id 'XX999' would be blocked by the DBMS.",
        hint: "Inspect the foreign key on ENROLLMENTS(course_id).",
        solutionSql: `-- Blocked by FOREIGN KEY (course_id) REFERENCES COURSES(course_id)
SELECT course_id FROM COURSES WHERE course_id = 'XX999';`,
        solutionExplanation:
          "The query returns 0 rows, proving 'XX999' is absent from COURSES so the DBMS rejects the insert.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-database"],
    relatedTopicIds: ["ch-01-rdbms", "ch-11-foreign-key"],
  },
  {
    topicId: "ch-01-rdbms",
    title: "RDBMS",
    simpleDefinition:
      "A Relational Database Management System (RDBMS) is a DBMS based on E. F. Codd's relational model, storing data in two-dimensional tables linked by keys.",
    analogy:
      "Interconnected spreadsheets where each sheet represents one clean entity (Students, Courses, Departments) and ID codes link sheets together instead of copying names everywhere.",
    whyItMatters:
      "Most production business, banking, and academic systems run on RDBMS engines (PostgreSQL, MySQL, SQLite, SQL Server, Oracle) because relational integrity and SQL are standardized and reliable.",
    explanation:
      "In an RDBMS, every piece of data is stored in relations (tables) made of rows (tuples) and columns (attributes). Relationships between tables are not stored as fragile memory pointers—they are represented purely through matching values (primary keys and foreign keys) and queried declaratively using SQL.",
    howItWorks:
      "You declare what result you want in SQL (e.g., join STUDENTS and DEPARTMENTS where department_id matches), and the RDBMS optimizer chooses the fastest physical way to evaluate those set operations.",
    whenToUse: [
      "Structured domain data with clear entities, relationships, and consistency rules.",
      "Financial, academic, inventory, and transactional applications requiring ACID guarantees.",
    ],
    terminology: [
      {
        term: "Relational Model",
        definition: "Mathematical model representing data as relations (sets of tuples) manipulated with relational algebra.",
      },
      {
        term: "Referential Integrity",
        definition: "Rule ensuring every foreign key value corresponds to an existing primary key in the parent table.",
      },
    ],
    relatedConcepts: ["Tables, Rows and Columns", "Primary Keys", "SQL Joins"],
    generalSyntax: `-- Relational query linking two tables by shared key values
SELECT parent.col, child.col
FROM parent_table AS parent
INNER JOIN child_table AS child
  ON parent.id = child.parent_id;`,
    syntaxComponents: [
      {
        token: "parent_table / child_table",
        required: true,
        explanation: "Independent relations connected logically by key attributes.",
      },
      {
        token: "ON parent.id = child.parent_id",
        required: true,
        explanation: "Value-based link uniting related tuples at query time.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Link faculty members to their department names",
        problemStatement:
          "Show each instructor's name alongside their academic department name.",
        inputTables: ["FACULTY", "DEPARTMENTS"],
        sqlQuery: `SELECT f.faculty_name, d.department_name
FROM FACULTY AS f
INNER JOIN DEPARTMENTS AS d
  ON f.department_id = d.department_id;`,
        queryExplanation:
          "Uses value-based matching on department_id to resolve numeric IDs into department names.",
        expectedOutput: {
          columns: ["faculty_name", "department_name"],
          rows: [
            ["Dr. Meera Rao", "Computer Science"],
            ["Prof. Arjun Sen", "Computer Science"],
            ["Dr. Clara Kim", "Data Science"],
            ["Prof. Vikram Das", "Electronics"],
          ],
        },
        outputExplanation:
          "Each of the 4 faculty rows matches its corresponding department in DEPARTMENTS.",
      },
      {
        level: "Intermediate",
        title: "Keep departments even if no faculty is assigned yet",
        problemStatement:
          "List every department and any faculty assigned to it, including departments with zero faculty.",
        inputTables: ["DEPARTMENTS", "FACULTY"],
        sqlQuery: `SELECT d.department_name, f.faculty_name
FROM DEPARTMENTS AS d
LEFT JOIN FACULTY AS f
  ON d.department_id = f.department_id;`,
        queryExplanation:
          "A relational LEFT JOIN keeps Mathematics even though no row in FACULTY has department_id = 4.",
        expectedOutput: {
          columns: ["department_name", "faculty_name"],
          rows: [
            ["Computer Science", "Dr. Meera Rao"],
            ["Computer Science", "Prof. Arjun Sen"],
            ["Data Science", "Dr. Clara Kim"],
            ["Electronics", "Prof. Vikram Das"],
            ["Mathematics", null],
          ],
        },
        outputExplanation:
          "Mathematics appears with NULL for faculty_name, preserving complete relational coverage.",
      },
    ],
    executionSteps: [
      "Read tuples from the specified relations.",
      "Match tuples using primary-key/foreign-key equality.",
      "Preserve unmatched rows if an outer join is requested.",
      "Project the requested attributes into a new result relation.",
    ],
    commonMistakes: [
      {
        title: "Duplicating parent attributes inside child tables",
        incorrectSql: `-- Storing department_name and building directly inside every FACULTY row`,
        whyItOccurs:
          "Feels simpler initially, but renaming 'Turing Hall' requires updating many rows.",
        correctedSql: `-- Store department_id FK in FACULTY and join with DEPARTMENTS when needed.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all faculty names in department_id = 1.",
        hint: "Filter FACULTY using WHERE department_id = 1.",
        solutionSql: `SELECT faculty_name
FROM FACULTY
WHERE department_id = 1;`,
        solutionExplanation: "Returns Dr. Meera Rao and Prof. Arjun Sen.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Show each student's name and the building where their department is located.",
        hint: "Join STUDENTS and DEPARTMENTS on department_id.",
        solutionSql: `SELECT s.student_name, d.building
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;`,
        solutionExplanation: "Links student rows to department buildings without storing buildings in STUDENTS.",
      },
      {
        difficulty: "Challenge",
        prompt: "Show each department and the count of faculty members assigned to it (including 0 for Mathematics).",
        hint: "Use LEFT JOIN and COUNT(f.faculty_id) with GROUP BY.",
        solutionSql: `SELECT d.department_name, COUNT(f.faculty_id) AS faculty_count
FROM DEPARTMENTS AS d
LEFT JOIN FACULTY AS f
  ON d.department_id = f.department_id
GROUP BY d.department_id, d.department_name;`,
        solutionExplanation:
          "COUNT(f.faculty_id) ignores NULLs, returning 0 for Mathematics and 2, 1, 1 for the others.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-dbms"],
    relatedTopicIds: ["ch-01-tables-rows-columns", "ch-09-inner-join"],
  },
  {
    topicId: "ch-01-tables-rows-columns",
    title: "Tables, Rows and Columns",
    simpleDefinition:
      "A table stores data about one kind of entity using vertical columns (attributes) and horizontal rows (individual records).",
    analogy:
      "A class attendance register: the header line across the top defines the columns (ID, Name, Age), and each student line written underneath is one row.",
    whyItMatters:
      "Every SQL query operates on tables and produces a table-shaped output; understanding rows vs. columns is essential for reading schemas and writing queries.",
    explanation:
      "In relational terminology, a table is called a relation, a row is a tuple (or record), and a column is an attribute (or field). Every row in a table follows the exact same column blueprint, and each cell holds a single atomic value matching that column's data type.",
    howItWorks:
      "Columns define the fixed structure (schema) of the table, while rows grow or shrink over time as records are inserted, updated, or deleted.",
    whenToUse: [
      "Whenever modeling a new entity such as Students, Courses, or Enrollments.",
      "When translating real-world objects into structured relational storage.",
    ],
    terminology: [
      {
        term: "Table (Relation)",
        definition: "Named two-dimensional structure of rows and columns representing an entity.",
      },
      {
        term: "Row (Tuple / Record)",
        definition: "A single horizontal entry representing one specific instance of the entity.",
      },
      {
        term: "Column (Attribute / Field)",
        definition: "A vertical slot storing one specific property across all rows.",
      },
    ],
    relatedConcepts: ["Data Types", "Primary Keys", "CREATE TABLE"],
    generalSyntax: `CREATE TABLE table_name (
  column_1 data_type,
  column_2 data_type
);`,
    syntaxComponents: [
      {
        token: "table_name",
        required: true,
        explanation: "Unique name of the relation inside the database.",
      },
      {
        token: "column_1, column_2",
        required: true,
        explanation: "Vertical attributes shared by every row inserted into the table.",
      },
    ],
    universityTableIds: ["COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Inspect all columns and rows of COURSES",
        problemStatement: "View the complete structure and records of the COURSES table.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_id, course_name, credits, department_id
FROM COURSES;`,
        queryExplanation:
          "Displays all 4 columns and 5 rows of COURSES.",
        expectedOutput: {
          columns: ["course_id", "course_name", "credits", "department_id"],
          rows: [
            ["CS101", "Database Systems", 4, 1],
            ["CS204", "Query Optimization", 3, 1],
            ["DS105", "Data Warehousing", 4, 2],
            ["EC110", "Embedded Storage", 3, 3],
            ["MA102", "Discrete Math", 4, 4],
          ],
        },
        outputExplanation:
          "COURSES has degree 4 (4 columns) and cardinality 5 (5 rows).",
      },
      {
        level: "Intermediate",
        title: "Slice specific columns and rows",
        problemStatement: "Display only course names for 3-credit courses.",
        inputTables: ["COURSES"],
        sqlQuery: `SELECT course_name
FROM COURSES
WHERE credits = 3;`,
        queryExplanation:
          "Narrows columns (projection) and rows (selection) simultaneously.",
        expectedOutput: {
          columns: ["course_name"],
          rows: [["Query Optimization"], ["Embedded Storage"]],
        },
        outputExplanation: "Returns 1 column and 2 matching rows.",
      },
    ],
    executionSteps: [
      "Read the table's column schema to identify valid attribute names.",
      "Iterate over stored rows (tuples).",
      "Keep rows matching WHERE and project only the selected columns.",
    ],
    commonMistakes: [
      {
        title: "Putting multiple unrelated values into one cell",
        incorrectSql: `-- Storing 'CS101, CS204' inside a single course_id cell`,
        whyItOccurs:
          "Mimics free-form notes, making filtering and joins nearly impossible.",
        correctedSql: `-- Create one row per (student_id, course_id) in ENROLLMENTS.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select all columns from DEPARTMENTS.",
        hint: "Use SELECT department_id, department_name, building FROM DEPARTMENTS;.",
        solutionSql: `SELECT department_id, department_name, building
FROM DEPARTMENTS;`,
        solutionExplanation: "Displays all 3 columns across 4 department rows.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Show only student_name and age from STUDENTS.",
        hint: "List just those two columns in SELECT.",
        solutionSql: `SELECT student_name, age
FROM STUDENTS;`,
        solutionExplanation: "Projects 2 columns across all 6 student tuples.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find courses with 4 credits belonging to department_id = 1.",
        hint: "Combine credits = 4 AND department_id = 1.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE credits = 4 AND department_id = 1;`,
        solutionExplanation: "Selects only row ('CS101', 'Database Systems').",
      },
    ],
    prerequisiteTopicIds: ["ch-01-rdbms"],
    relatedTopicIds: ["ch-01-data-types", "ch-02-create-table"],
  },
  {
    topicId: "ch-01-data-types",
    title: "Data Types",
    simpleDefinition:
      "A data type specifies the kind of values a column can store—such as integers, variable-length text, decimals, booleans, or dates.",
    analogy:
      "Physical mailboxes labeled 'Letters Only', 'Parcels Only', or 'Coins Only' so the wrong item cannot be forced into the wrong slot.",
    whyItMatters:
      "Data types prevent corrupt entries (like storing 'abc' in an age column), save disk space, and control how comparisons and sorting behave (`10 > 2` numerically vs `'10' < '2'` alphabetically).",
    explanation:
      "Every column in a relational table is declared with a data type. Common SQL types include `INT` / `INTEGER` for whole numbers, `DECIMAL(p, s)` or `NUMERIC` for exact decimals, `VARCHAR(n)` / `TEXT` for strings, `DATE` / `TIMESTAMP` for calendar dates and times, and `BOOLEAN` for true/false flags.",
    howItWorks:
      "When rows are inserted or updated, the DBMS checks each value against its column's declared type and stores it using an encoding suited for indexing and arithmetic.",
    whenToUse: [
      "Always during CREATE TABLE and ALTER TABLE column definitions.",
      "Whenever converting or comparing values so numeric, date, and text semantics stay accurate.",
    ],
    terminology: [
      {
        term: "INT / INTEGER",
        definition: "Whole-number numeric type suitable for counts, IDs, ages, and integer marks.",
      },
      {
        term: "VARCHAR(n) / TEXT",
        definition: "Variable-length character string type for names, cities, and codes.",
      },
      {
        term: "DECIMAL(p, s)",
        definition: "Exact fixed-point number with p total digits and s digits after the decimal point.",
      },
    ],
    relatedConcepts: ["CREATE TABLE", "Constraints", "Comparison Operators"],
    generalSyntax: `CREATE TABLE table_name (
  id_col INT,
  name_col VARCHAR(60),
  score_col DECIMAL(5, 2),
  created_on DATE
);`,
    syntaxComponents: [
      {
        token: "INT",
        required: true,
        explanation: "Stores exact whole numbers without fractional parts.",
      },
      {
        token: "VARCHAR(60)",
        required: true,
        explanation: "Stores text strings up to 60 characters.",
      },
      {
        token: "DECIMAL(5, 2)",
        required: false,
        explanation: "Stores exact decimals such as 99.50 without floating-point rounding.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Numeric comparison on INT columns",
        problemStatement:
          "Find students whose integer age is greater than 21.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, age
FROM STUDENTS
WHERE age > 21;`,
        queryExplanation:
          "Because age is an INT column, > compares numerically (22 > 21, 23 > 21).",
        expectedOutput: {
          columns: ["student_name", "age"],
          rows: [
            ["Rohan Patel", 22],
            ["Nora Singh", 23],
          ],
        },
        outputExplanation:
          "Returns Rohan Patel (22) and Nora Singh (23).",
      },
      {
        level: "Intermediate",
        title: "String pattern matching on VARCHAR columns",
        problemStatement:
          "Find students whose VARCHAR city name starts with 'B'.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name, city
FROM STUDENTS
WHERE city LIKE 'B%';`,
        queryExplanation:
          "Text types support string operators such as LIKE with wildcards.",
        expectedOutput: {
          columns: ["student_name", "city"],
          rows: [
            ["Aarav Nair", "Bengaluru"],
            ["Elena Cruz", "Bengaluru"],
          ],
        },
        outputExplanation:
          "Matches both students residing in Bengaluru.",
      },
    ],
    executionSteps: [
      "Check column metadata in the catalog to verify each attribute's type.",
      "Reject incompatible literals or apply type-appropriate comparison rules.",
      "Evaluate numeric or string predicates and emit matching rows.",
    ],
    commonMistakes: [
      {
        title: "Storing numbers as text (VARCHAR)",
        incorrectSql: `CREATE TABLE scores (marks VARCHAR(10));
-- Text comparison thinks '9' > '85' alphabetically!`,
        whyItOccurs:
          "Treating numeric attributes as text breaks sorting, SUM, AVG, and numeric range filters.",
        correctedSql: `CREATE TABLE scores (marks INT);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Select student_name and marks for students with marks >= 88.",
        hint: "Use numeric comparison >= 88 without quotes around 88.",
        solutionSql: `SELECT student_name, marks
FROM STUDENTS
WHERE marks >= 88;`,
        solutionExplanation: "Returns Aarav (92), Maya (88), and Elena (95).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a CREATE TABLE statement for a LIBRARY_BOOKS table with book_id (INT), title (VARCHAR(100)), and price (DECIMAL(6,2)).",
        hint: "Include appropriate data types for each column.",
        solutionSql: `CREATE TABLE LIBRARY_BOOKS (
  book_id INT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  price DECIMAL(6, 2) NOT NULL
);`,
        solutionExplanation: "Uses exact DECIMAL(6,2) for currency rather than floating-point numbers.",
      },
      {
        difficulty: "Challenge",
        prompt: "Calculate each graded student's marks as a percentage out of 100.0 using decimal division.",
        hint: "Multiply or divide with 1.0 so SQL performs decimal rather than integer arithmetic.",
        solutionSql: `SELECT student_name, ROUND(marks * 1.0, 1) AS score_pct
FROM STUDENTS
WHERE marks IS NOT NULL;`,
        solutionExplanation: "Ensures numeric precision is preserved when formatting marks.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-tables-rows-columns"],
    relatedTopicIds: ["ch-02-create-table", "ch-11-check"],
  },
  {
    topicId: "ch-01-primary-keys",
    title: "Primary Keys",
    simpleDefinition:
      "A Primary Key is a column (or combination of columns) that uniquely identifies every single row in a table and can never contain NULL.",
    analogy:
      "A university student ID number: two students might share the exact same name, but their student_id is guaranteed to be unique and never blank.",
    whyItMatters:
      "Without a primary key, you cannot reliably target a single row for updates, deletions, or foreign-key references from other tables.",
    explanation:
      "Every well-designed relational table has a Primary Key (PK). It enforces two strict rules simultaneously: Uniqueness (no two rows may share the same key value) and Not-Null (every row must have a valid key value). A key made of two or more columns is called a Composite Primary Key.",
    howItWorks:
      "The DBMS typically creates a unique index behind the scenes on the primary key column(s), making row lookups by key near-instant and rejecting duplicate or NULL inserts.",
    whenToUse: [
      "On every relational table so each row has an unambiguous identity.",
      "Whenever another table needs to reference rows in this table via a foreign key.",
    ],
    terminology: [
      {
        term: "Candidate Key",
        definition: "Any minimal column set capable of uniquely identifying rows.",
      },
      {
        term: "Composite Primary Key",
        definition: "A primary key formed by combining two or more columns together.",
      },
      {
        term: "Surrogate Key",
        definition: "An artificial ID (like student_id 101) created solely as a stable primary key.",
      },
    ],
    relatedConcepts: ["Foreign Keys", "UNIQUE Constraint", "NOT NULL"],
    generalSyntax: `CREATE TABLE table_name (
  id_col INT PRIMARY KEY,
  name_col VARCHAR(60) NOT NULL
);`,
    syntaxComponents: [
      {
        token: "PRIMARY KEY",
        required: true,
        explanation: "Enforces both UNIQUE and NOT NULL on the designated column(s).",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES"],
    workedExamples: [
      {
        level: "Simple",
        title: "Look up a single student unambiguously by Primary Key",
        problemStatement: "Retrieve the record for student_id 104.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name, city
FROM STUDENTS
WHERE student_id = 104;`,
        queryExplanation:
          "Filtering on the primary key guarantees at most one row can ever match.",
        expectedOutput: {
          columns: ["student_id", "student_name", "city"],
          rows: [[104, "Elena Cruz", "Bengaluru"]],
        },
        outputExplanation: "Returns uniquely identified student 104 (Elena Cruz).",
      },
      {
        level: "Intermediate",
        title: "What happens if a duplicate Primary Key is inserted",
        problemStatement:
          "Attempt to insert a new student using existing student_id 101.",
        inputTables: ["STUDENTS"],
        sqlQuery: `INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city)
VALUES (101, 'Test Student', 1, 19, 80, 'Pune');`,
        queryExplanation:
          "Because student_id 101 already belongs to Aarav Nair, the primary key index blocks the insert.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: UNIQUE constraint failed: STUDENTS.student_id"]],
        },
        outputExplanation: "The DBMS preserves entity integrity by rejecting duplicate primary keys.",
      },
    ],
    executionSteps: [
      "Inspect the unique index on the primary key column.",
      "Verify the incoming key is non-null and not already present on writes.",
      "Allow fast single-row lookup when filtering by `WHERE pk = value`.",
    ],
    commonMistakes: [
      {
        title: "Using a person's name or email as an immutable primary key",
        incorrectSql: `CREATE TABLE students (student_name VARCHAR(60) PRIMARY KEY);`,
        whyItOccurs:
          "Two students can have the same name, and names or emails change over time.",
        correctedSql: `CREATE TABLE students (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Retrieve the course name for primary key course_id = 'CS101'.",
        hint: "Filter COURSES with WHERE course_id = 'CS101'.",
        solutionSql: `SELECT course_id, course_name
FROM COURSES
WHERE course_id = 'CS101';`,
        solutionExplanation: "Finds the unique row ('CS101', 'Database Systems').",
      },
      {
        difficulty: "Intermediate",
        prompt: "Check whether every student_id in STUDENTS is unique by comparing COUNT(*) and COUNT(DISTINCT student_id).",
        hint: "Select both counts from STUDENTS.",
        solutionSql: `SELECT COUNT(*) AS total_rows, COUNT(DISTINCT student_id) AS unique_ids
FROM STUDENTS;`,
        solutionExplanation: "Both counts equal 6, confirming primary key uniqueness.",
      },
      {
        difficulty: "Challenge",
        prompt: "Design a composite primary key for a CLASS_SCHEDULE table keyed by (course_id, semester) so a course can run once per semester.",
        hint: "Use table-level PRIMARY KEY (course_id, semester).",
        solutionSql: `CREATE TABLE CLASS_SCHEDULE (
  course_id VARCHAR(10) NOT NULL,
  semester VARCHAR(12) NOT NULL,
  room VARCHAR(20),
  PRIMARY KEY (course_id, semester)
);`,
        solutionExplanation: "Combines two columns so the pair (course_id, semester) cannot repeat.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-tables-rows-columns"],
    relatedTopicIds: ["ch-01-foreign-keys", "ch-11-primary-key"],
  },
  {
    topicId: "ch-01-foreign-keys",
    title: "Foreign Keys",
    simpleDefinition:
      "A Foreign Key is a column in one table that references the Primary Key of another table to link related records and enforce referential integrity.",
    analogy:
      "A library checkout slip writing down a valid Member Card ID: you cannot check out a book under a card ID that was never issued.",
    whyItMatters:
      "Foreign keys connect split tables cleanly without repeating parent details and prevent dangling or orphaned references.",
    explanation:
      "In our University database, `STUDENTS.department_id` is a Foreign Key referencing `DEPARTMENTS.department_id`. Instead of storing `'Computer Science'` and `'Turing Hall'` inside every Computer Science student row, `STUDENTS` stores `1`. The DBMS verifies that every `department_id` value in `STUDENTS` exists in `DEPARTMENTS` (unless the foreign key is explicitly `NULL`).",
    howItWorks:
      "On inserts/updates to the child table, the DBMS checks the parent table's key index. On deletes/updates to the parent table, it enforces configured rules (reject, CASCADE, or SET NULL).",
    whenToUse: [
      "Whenever linking a child table (ENROLLMENTS, STUDENTS) to a parent table (COURSES, DEPARTMENTS).",
      "To enforce valid relationships automatically inside the database rather than only in application code.",
    ],
    terminology: [
      {
        term: "Parent (Referenced) Table",
        definition: "The table holding the Primary Key being pointed to (e.g., DEPARTMENTS).",
      },
      {
        term: "Child (Referencing) Table",
        definition: "The table containing the Foreign Key column (e.g., STUDENTS).",
      },
      {
        term: "Orphan Record",
        definition: "A child row pointing to a non-existent parent key—prevented by Foreign Keys.",
      },
    ],
    relatedConcepts: ["Primary Keys", "Relationships", "SQL Joins"],
    generalSyntax: `CREATE TABLE child_table (
  id INT PRIMARY KEY,
  parent_id INT,
  FOREIGN KEY (parent_id) REFERENCES parent_table(id)
);`,
    syntaxComponents: [
      {
        token: "FOREIGN KEY (parent_id)",
        required: true,
        explanation: "Identifies the referencing column in the child table.",
      },
      {
        token: "REFERENCES parent_table(id)",
        required: true,
        explanation: "Specifies the parent table and its unique/primary key column.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "FACULTY"],
    workedExamples: [
      {
        level: "Simple",
        title: "Resolve a Foreign Key to its parent record",
        problemStatement:
          "Show each student's name and the department_name referenced by their department_id.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `SELECT s.student_name, d.department_name
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d
  ON s.department_id = d.department_id;`,
        queryExplanation:
          "Follows the foreign key STUDENTS.department_id to DEPARTMENTS.department_id.",
        expectedOutput: {
          columns: ["student_name", "department_name"],
          rows: [
            ["Aarav Nair", "Computer Science"],
            ["Maya Lin", "Data Science"],
            ["Rohan Patel", "Computer Science"],
            ["Elena Cruz", "Data Science"],
            ["Kabir Verma", "Electronics"],
            ["Nora Singh", "Computer Science"],
          ],
        },
        outputExplanation:
          "Every student resolves to one of departments 1, 2, or 3.",
      },
      {
        level: "Intermediate",
        title: "Detect a self-referencing Foreign Key in FACULTY",
        problemStatement:
          "Inspect how mentor_id in FACULTY points back to faculty_id in the same table.",
        inputTables: ["FACULTY"],
        sqlQuery: `SELECT faculty_id, faculty_name, mentor_id
FROM FACULTY
WHERE mentor_id IS NOT NULL;`,
        queryExplanation:
          "Shows faculty members who have a valid mentor_id referencing another faculty_id.",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name", "mentor_id"],
          rows: [
            [202, "Prof. Arjun Sen", 201],
            [203, "Dr. Clara Kim", 201],
            [204, "Prof. Vikram Das", 202],
          ],
        },
        outputExplanation:
          "Foreign keys can be NULL (Dr. Meera Rao has mentor_id = NULL) or reference existing rows.",
      },
    ],
    executionSteps: [
      "Verify the child foreign key matches a parent primary/unique key on writes.",
      "Follow foreign-key equality conditions during JOIN queries.",
      "Emit joined attributes or protect against invalid deletions.",
    ],
    commonMistakes: [
      {
        title: "Inserting child rows before the parent row exists",
        incorrectSql: `INSERT INTO STUDENTS VALUES (107, 'Leo', 99, 20, 85, 'Pune');`,
        whyItOccurs:
          "Department 99 does not exist in DEPARTMENTS yet, violating referential integrity.",
        correctedSql: `-- First ensure department 99 exists in DEPARTMENTS, or use an existing department_id (1-4).`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all students whose foreign key department_id equals 2.",
        hint: "Filter STUDENTS by department_id = 2.",
        solutionSql: `SELECT student_id, student_name
FROM STUDENTS
WHERE department_id = 2;`,
        solutionExplanation: "Returns Maya Lin (102) and Elena Cruz (104).",
      },
      {
        difficulty: "Intermediate",
        prompt: "Join ENROLLMENTS and COURSES using the course_id foreign key to show enrollment_id, course_name, and grade.",
        hint: "Match e.course_id = c.course_id.",
        solutionSql: `SELECT e.enrollment_id, c.course_name, e.grade
FROM ENROLLMENTS AS e
INNER JOIN COURSES AS c
  ON e.course_id = c.course_id;`,
        solutionExplanation: "Resolves course codes into full course titles via the foreign key.",
      },
      {
        difficulty: "Challenge",
        prompt: "Find which department in DEPARTMENTS currently has zero students referencing it.",
        hint: "Use LEFT JOIN DEPARTMENTS -> STUDENTS and check WHERE s.student_id IS NULL.",
        solutionSql: `SELECT d.department_id, d.department_name
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s
  ON d.department_id = s.department_id
WHERE s.student_id IS NULL;`,
        solutionExplanation: "Identifies department 4 (Mathematics) which has 0 student rows.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-primary-keys"],
    relatedTopicIds: ["ch-01-relationships", "ch-11-foreign-key"],
  },
  {
    topicId: "ch-01-relationships",
    title: "Relationships",
    simpleDefinition:
      "Relationships describe how records in one table associate with records in another: One-to-One (1:1), One-to-Many (1:N), or Many-to-Many (M:N).",
    analogy:
      "One department advises many students (1:N), while many students can enroll in many courses through an enrollment roster (M:N).",
    whyItMatters:
      "Choosing the right relationship determines where foreign keys go and whether you need a junction table like ENROLLMENTS.",
    explanation:
      "Relational databases model three cardinalities: (1) One-to-One (1:1) where one row matches at most one row in another table (implemented via a UNIQUE foreign key); (2) One-to-Many (1:N) where one parent row links to many child rows (foreign key placed on the 'many' side, such as `STUDENTS.department_id`); (3) Many-to-Many (M:N) where rows on both sides link multiple times, requiring a junction/bridge table such as `ENROLLMENTS` holding foreign keys to both `STUDENTS` and `COURSES`.",
    howItWorks:
      "Foreign keys encode 1:1 and 1:N directly, while a bridge table breaks an M:N link into two clean 1:N relationships.",
    whenToUse: [
      "During schema design before writing CREATE TABLE statements.",
      "When deciding whether to place a foreign key directly or introduce a junction table.",
    ],
    terminology: [
      {
        term: "One-to-Many (1:N)",
        definition: "One parent record (Department) relates to multiple child records (Students).",
      },
      {
        term: "Many-to-Many (M:N)",
        definition: "Students take many courses, and each course has many students—modeled with a junction table.",
      },
      {
        term: "Junction Table",
        definition: "Bridge table (like ENROLLMENTS) storing foreign keys from both participating tables.",
      },
    ],
    relatedConcepts: ["ER Diagrams", "Foreign Keys", "Normalization"],
    generalSyntax: `-- 1:N: Foreign key sits on the "many" table
-- M:N: Junction table holds two foreign keys
CREATE TABLE ENROLLMENTS (
  enrollment_id INT PRIMARY KEY,
  student_id INT REFERENCES STUDENTS(student_id),
  course_id VARCHAR(10) REFERENCES COURSES(course_id)
);`,
    syntaxComponents: [
      {
        token: "student_id / course_id",
        required: true,
        explanation: "Pair of foreign keys decomposing an M:N relationship into two 1:N links.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Explore 1:N relationship between DEPARTMENTS and STUDENTS",
        problemStatement: "Count how many students belong to each department.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `SELECT d.department_name, COUNT(s.student_id) AS student_count
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s
  ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name;`,
        queryExplanation: "Summarizes the 1:N link from one department to many students.",
        expectedOutput: {
          columns: ["department_name", "student_count"],
          rows: [
            ["Computer Science", 3],
            ["Data Science", 2],
            ["Electronics", 1],
            ["Mathematics", 0],
          ],
        },
        outputExplanation: "Computer Science has 3 students, Data Science 2, Electronics 1, Mathematics 0.",
      },
      {
        level: "Intermediate",
        title: "Traverse M:N relationship through ENROLLMENTS",
        problemStatement:
          "List every student name paired with the names of the courses they are enrolled in.",
        inputTables: ["STUDENTS", "ENROLLMENTS", "COURSES"],
        sqlQuery: `SELECT s.student_name, c.course_name, e.grade
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id;`,
        queryExplanation:
          "Bridges STUDENTS to COURSES via the ENROLLMENTS junction table.",
        expectedOutput: {
          columns: ["student_name", "course_name", "grade"],
          rows: [
            ["Aarav Nair", "Database Systems", "A"],
            ["Aarav Nair", "Query Optimization", "A"],
            ["Maya Lin", "Data Warehousing", "A"],
            ["Rohan Patel", "Database Systems", "B"],
            ["Elena Cruz", "Database Systems", "A"],
            ["Elena Cruz", "Data Warehousing", "B"],
          ],
        },
        outputExplanation:
          "Shows Aarav and Elena enrolled in two courses each, while CS101 has three students.",
      },
    ],
    executionSteps: [
      "Identify cardinality (1:1, 1:N, or M:N) between entities.",
      "Follow foreign keys directly for 1:N or step through the junction table for M:N.",
      "Produce the joined relationship rows.",
    ],
    commonMistakes: [
      {
        title: "Creating repeating columns like course1, course2, course3 inside STUDENTS",
        incorrectSql: `ALTER TABLE STUDENTS ADD course1 VARCHAR(10), course2 VARCHAR(10);`,
        whyItOccurs:
          "Tries to force an M:N relationship into one table, capping how many courses a student can take.",
        correctedSql: `-- Use the ENROLLMENTS junction table so students can take any number of courses.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Find all enrollments for course_id = 'CS101' in ENROLLMENTS.",
        hint: "Filter ENROLLMENTS with WHERE course_id = 'CS101'.",
        solutionSql: `SELECT enrollment_id, student_id, grade
FROM ENROLLMENTS
WHERE course_id = 'CS101';`,
        solutionExplanation: "Shows three students (101, 103, 104) enrolled in CS101.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Count how many courses each enrolled student is taking.",
        hint: "Join STUDENTS and ENROLLMENTS and group by student_id, student_name.",
        solutionSql: `SELECT s.student_name, COUNT(e.enrollment_id) AS courses_taken
FROM STUDENTS AS s
INNER JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id
GROUP BY s.student_id, s.student_name;`,
        solutionExplanation: "Returns Aarav (2), Maya (1), Rohan (1), Elena (2).",
      },
      {
        difficulty: "Challenge",
        prompt: "Find students who are not enrolled in any course yet.",
        hint: "LEFT JOIN STUDENTS to ENROLLMENTS and filter WHERE e.enrollment_id IS NULL.",
        solutionSql: `SELECT s.student_id, s.student_name
FROM STUDENTS AS s
LEFT JOIN ENROLLMENTS AS e
  ON s.student_id = e.student_id
WHERE e.enrollment_id IS NULL;`,
        solutionExplanation: "Finds Kabir Verma (105) and Nora Singh (106).",
      },
    ],
    prerequisiteTopicIds: ["ch-01-foreign-keys"],
    relatedTopicIds: ["ch-15-er-diagrams", "ch-15-relationships"],
  },
];

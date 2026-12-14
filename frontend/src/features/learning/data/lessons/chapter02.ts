import type { LessonContent } from "@/types/lesson";

export const CHAPTER_02_LESSONS: LessonContent[] = [
  {
    topicId: "ch-02-create-database",
    title: "CREATE DATABASE",
    simpleDefinition:
      "CREATE DATABASE is a DDL command that initializes a brand-new, empty logical database container inside a database server.",
    analogy:
      "Buying a dedicated binder labeled 'University_DB' before inserting individual divider tabs (tables) inside it.",
    whyItMatters:
      "Keeping each project or environment in its own database prevents table-name collisions and isolates permissions, backups, and schemas.",
    explanation:
      "Data Definition Language (DDL) statements define structural containers rather than individual data rows. In multi-database RDBMS servers such as PostgreSQL and MySQL, `CREATE DATABASE` allocates a fresh catalog namespace and storage directory. (Note: file-based engines like SQLite create a database automatically when opening a `.db` file.)",
    howItWorks:
      "The DBMS verifies the user has creation privileges, ensures no database with the same name exists (unless `IF NOT EXISTS` is specified), registers metadata in the system catalog, and prepares default schema namespaces.",
    whenToUse: [
      "At project initialization when provisioning a fresh logical environment (development, testing, production).",
      "When separating independent applications on the same database server.",
    ],
    terminology: [
      {
        term: "DDL",
        definition: "Data Definition Language—SQL commands that create, alter, or remove structural objects.",
      },
      {
        term: "IF NOT EXISTS",
        definition: "Optional guard preventing an error if the database already exists.",
      },
    ],
    relatedConcepts: ["CREATE TABLE", "Database", "Schemas"],
    generalSyntax: `CREATE DATABASE [IF NOT EXISTS] database_name;`,
    syntaxComponents: [
      {
        token: "CREATE DATABASE",
        required: true,
        explanation: "DDL keywords instructing the server to initialize a new database.",
      },
      {
        token: "IF NOT EXISTS",
        required: false,
        explanation: "Optional clause supported by MySQL/SQL dialects to avoid failure on existing names.",
      },
      {
        token: "database_name",
        required: true,
        explanation: "Unique identifier for the new database (use lowercase snake_case).",
      },
    ],
    universityTableIds: ["DEPARTMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Create the university database",
        problemStatement: "Provision a clean database named university_db for academic records.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `CREATE DATABASE university_db;`,
        queryExplanation:
          "Registers university_db as a new database namespace on the server.",
        expectedOutput: {
          columns: ["ddl_status"],
          rows: [["Database 'university_db' created successfully (0 rows affected)."]],
          note: "DDL commands modify schema catalog metadata rather than returning table rows.",
        },
        outputExplanation:
          "An empty database container now exists, ready for CREATE TABLE statements.",
      },
      {
        level: "Intermediate",
        title: "Idempotent setup script check",
        problemStatement: "Write a repeatable script that creates analytics_db only if missing.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `CREATE DATABASE IF NOT EXISTS analytics_db;`,
        queryExplanation:
          "Safely skips creation if analytics_db was already provisioned in an earlier deployment.",
        expectedOutput: {
          columns: ["ddl_status"],
          rows: [["Database 'analytics_db' ensured without error."]],
        },
        outputExplanation:
          "Prevents migration scripts from crashing on re-runs.",
      },
    ],
    executionSteps: [
      "Parse the database identifier and validate naming rules.",
      "Check the server catalog to see whether database_name already exists.",
      "Allocate catalog metadata and storage space for the new database.",
      "Confirm creation with a structural status response.",
    ],
    commonMistakes: [
      {
        title: "Using spaces or hyphens in unquoted database names",
        incorrectSql: `CREATE DATABASE university-db;`,
        whyItOccurs:
          "Unquoted hyphens are parsed as a subtraction operator.",
        correctedSql: `CREATE DATABASE university_db;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a SQL statement to create a database named library_db.",
        hint: "Use CREATE DATABASE followed by the name and semicolon.",
        solutionSql: `CREATE DATABASE library_db;`,
        solutionExplanation: "Initializes the library_db namespace.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a safe DDL statement to create exam_portal_db without failing if it already exists.",
        hint: "Add IF NOT EXISTS (standard in MySQL/MariaDB setups).",
        solutionSql: `CREATE DATABASE IF NOT EXISTS exam_portal_db;`,
        solutionExplanation: "Idempotent creation statement for setup scripts.",
      },
      {
        difficulty: "Challenge",
        prompt: "Combine database creation and the first table creation (DEPARTMENTS) in proper order.",
        hint: "Create the database first, then switch into it or run CREATE TABLE.",
        solutionSql: `CREATE DATABASE university_db;
-- After connecting to university_db:
CREATE TABLE DEPARTMENTS (
  department_id INT PRIMARY KEY,
  department_name VARCHAR(50) NOT NULL
);`,
        solutionExplanation: "Tables always live inside an existing database.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-database"],
    relatedTopicIds: ["ch-02-create-table", "ch-01-dbms"],
  },
  {
    topicId: "ch-02-create-table",
    title: "CREATE TABLE",
    simpleDefinition:
      "CREATE TABLE defines a new table inside the database by naming its columns, choosing each column's data type, and declaring constraints.",
    analogy:
      "Drawing the column headers and data-validation rules on a fresh ledger before writing the first entry.",
    whyItMatters:
      "Every piece of relational data lives inside tables; cleanly defined types and keys prevent bad data from ever entering.",
    explanation:
      "The `CREATE TABLE` statement builds a table schema. Inside parentheses, you list comma-separated column definitions (`column_name DATA_TYPE [CONSTRAINTS]`) followed by optional table-level constraints such as composite `PRIMARY KEY` or `FOREIGN KEY` clauses.",
    howItWorks:
      "The DBMS validates column names, verifies referenced foreign-key parent tables exist, stores the schema definition in the system catalog, and allocates an empty table ready for `INSERT`.",
    whenToUse: [
      "When introducing a new entity or junction table into your database schema.",
      "When setting up normalized relational tables with strict keys and types.",
    ],
    terminology: [
      {
        term: "Column Definition",
        definition: "Specification of column name, data type, and optional inline constraints.",
      },
      {
        term: "Table-Level Constraint",
        definition: "Constraint declared at the end of CREATE TABLE, often spanning multiple columns.",
      },
    ],
    relatedConcepts: ["Data Types", "Primary Keys", "ALTER TABLE"],
    generalSyntax: `CREATE TABLE [IF NOT EXISTS] table_name (
  column_1 DATA_TYPE [constraints],
  column_2 DATA_TYPE [constraints],
  [PRIMARY KEY (column_1)],
  [FOREIGN KEY (column_2) REFERENCES parent(id)]
);`,
    syntaxComponents: [
      {
        token: "CREATE TABLE table_name",
        required: true,
        explanation: "Declares the new table identifier.",
      },
      {
        token: "column_1 DATA_TYPE",
        required: true,
        explanation: "Each column requires a name and a valid SQL data type.",
      },
      {
        token: "constraints",
        required: false,
        explanation: "Optional rules like PRIMARY KEY, NOT NULL, UNIQUE, CHECK, or DEFAULT.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Create the DEPARTMENTS parent table",
        problemStatement:
          "Define DEPARTMENTS with an integer primary key, non-null name, and building.",
        inputTables: ["DEPARTMENTS"],
        sqlQuery: `CREATE TABLE DEPARTMENTS (
  department_id INT PRIMARY KEY,
  department_name VARCHAR(50) NOT NULL,
  building VARCHAR(30) NOT NULL
);`,
        queryExplanation:
          "Creates the parent table first so child tables can reference department_id.",
        expectedOutput: {
          columns: ["ddl_status"],
          rows: [["Table 'DEPARTMENTS' created (3 columns, 0 rows)."]],
        },
        outputExplanation:
          "DEPARTMENTS now exists in the catalog with an empty row set.",
      },
      {
        level: "Intermediate",
        title: "Create STUDENTS referencing DEPARTMENTS",
        problemStatement:
          "Create STUDENTS with primary key, foreign key to DEPARTMENTS, nullable marks, and age check.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `CREATE TABLE STUDENTS (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL,
  department_id INT NOT NULL,
  age INT CHECK (age >= 16),
  marks INT,
  city VARCHAR(40) NOT NULL,
  FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id)
);`,
        queryExplanation:
          "Combines PRIMARY KEY, NOT NULL, CHECK, and FOREIGN KEY in one clean schema.",
        expectedOutput: {
          columns: ["ddl_status"],
          rows: [["Table 'STUDENTS' created with foreign key to DEPARTMENTS."]],
        },
        outputExplanation:
          "Enforces valid ages and ensures every student belongs to an existing department.",
      },
    ],
    executionSteps: [
      "Verify table_name does not already exist in the schema.",
      "Validate all column data types and constraint expressions.",
      "Verify any referenced parent tables/columns in FOREIGN KEY clauses exist.",
      "Register the new table schema in the system catalog.",
    ],
    commonMistakes: [
      {
        title: "Creating a child table before its parent table",
        incorrectSql: `CREATE TABLE STUDENTS (
  student_id INT PRIMARY KEY,
  department_id INT REFERENCES DEPARTMENTS(department_id)
); -- fails if DEPARTMENTS does not exist yet`,
        whyItOccurs:
          "The DBMS cannot validate a REFERENCES target that has not been created yet.",
        correctedSql: `-- Create DEPARTMENTS first, then create STUDENTS.`,
      },
      {
        title: "Trailing comma before the closing parenthesis",
        incorrectSql: `CREATE TABLE COURSES (
  course_id VARCHAR(10) PRIMARY KEY,
  credits INT,
);`,
        whyItOccurs:
          "SQL syntax forbids an extra comma after the final column or constraint.",
        correctedSql: `CREATE TABLE COURSES (
  course_id VARCHAR(10) PRIMARY KEY,
  credits INT
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a CREATE TABLE statement for CLUBS with club_id (INT PK) and club_name (VARCHAR(50) NOT NULL).",
        hint: "Include PRIMARY KEY on club_id and NOT NULL on club_name.",
        solutionSql: `CREATE TABLE CLUBS (
  club_id INT PRIMARY KEY,
  club_name VARCHAR(50) NOT NULL
);`,
        solutionExplanation: "Creates a two-column lookup table.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a CREATE TABLE statement for COURSES with course_id, course_name, credits (default 3), and department_id FK.",
        hint: "Use DEFAULT 3 and FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id).",
        solutionSql: `CREATE TABLE COURSES (
  course_id VARCHAR(10) PRIMARY KEY,
  course_name VARCHAR(80) NOT NULL,
  credits INT NOT NULL DEFAULT 3,
  department_id INT NOT NULL,
  FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id)
);`,
        solutionExplanation: "Defines COURSES with sensible defaults and referential integrity.",
      },
      {
        difficulty: "Challenge",
        prompt: "Create a ROOM_BOOKINGS table ensuring capacity > 0 and unique room_code values.",
        hint: "Combine UNIQUE and CHECK constraints.",
        solutionSql: `CREATE TABLE ROOM_BOOKINGS (
  booking_id INT PRIMARY KEY,
  room_code VARCHAR(20) NOT NULL UNIQUE,
  capacity INT NOT NULL CHECK (capacity > 0)
);`,
        solutionExplanation: "Protects uniqueness on room_code and enforces positive capacity.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-tables-rows-columns", "ch-01-data-types"],
    relatedTopicIds: ["ch-02-alter-table", "ch-11-primary-key"],
  },
  {
    topicId: "ch-02-alter-table",
    title: "ALTER TABLE",
    simpleDefinition:
      "ALTER TABLE modifies the structure of an existing table—such as adding, renaming, or removing columns—without losing existing rows.",
    analogy:
      "Adding a new 'Email' column to an already-filled spreadsheet without erasing the student names and scores already written there.",
    whyItMatters:
      "Real databases evolve as requirements grow; ALTER TABLE lets you evolve schemas safely without dropping and recreating tables from scratch.",
    explanation:
      "Instead of deleting data with `DROP TABLE`, `ALTER TABLE` lets you perform targeted structural migrations: `ADD COLUMN` appends a new attribute (populated with `NULL` or a `DEFAULT` value on existing rows), `RENAME COLUMN` / `RENAME TO` updates identifiers, and `DROP COLUMN` removes obsolete attributes (subject to database engine and constraint rules).",
    howItWorks:
      "The DBMS acquires a schema lock, checks that existing rows satisfy any new constraints (for example, requiring a `DEFAULT` when adding a `NOT NULL` column), updates catalog metadata, and adjusts stored rows.",
    whenToUse: [
      "When adding a newly required column such as email or phone to an active table.",
      "When renaming columns or tables cleanly during schema refactoring.",
    ],
    terminology: [
      {
        term: "Schema Migration",
        definition: "Incremental, versioned change applied to live database structures.",
      },
      {
        term: "DEFAULT Backfill",
        definition: "Initial value assigned automatically to existing rows when adding a non-null column.",
      },
    ],
    relatedConcepts: ["CREATE TABLE", "DEFAULT Constraint", "DROP TABLE"],
    generalSyntax: `ALTER TABLE table_name
ADD COLUMN column_name DATA_TYPE [constraints];`,
    syntaxComponents: [
      {
        token: "ALTER TABLE table_name",
        required: true,
        explanation: "Identifies the existing table whose structure will change.",
      },
      {
        token: "ADD COLUMN / RENAME COLUMN / DROP COLUMN",
        required: true,
        explanation: "Specifies the structural operation to perform.",
      },
    ],
    syntaxVariations: [
      {
        label: "Rename a column",
        syntax: `ALTER TABLE STUDENTS RENAME COLUMN marks TO exam_marks;`,
        note: "Renames an attribute while preserving all stored values.",
      },
      {
        label: "Drop a column",
        syntax: `ALTER TABLE STUDENTS DROP COLUMN city;`,
        note: "Removes the column and its data permanently (avoid if referenced by views/keys).",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Add an optional email column to STUDENTS",
        problemStatement:
          "Extend STUDENTS to store student email addresses for future notifications.",
        inputTables: ["STUDENTS"],
        sqlQuery: `ALTER TABLE STUDENTS
ADD COLUMN email VARCHAR(100);`,
        queryExplanation:
          "Appends an email column; existing 6 rows receive NULL until updated.",
        expectedOutput: {
          columns: ["student_id", "student_name", "email"],
          rows: [
            [101, "Aarav Nair", null],
            [102, "Maya Lin", null],
            [103, "Rohan Patel", null],
            [104, "Elena Cruz", null],
            [105, "Kabir Verma", null],
            [106, "Nora Singh", null],
          ],
          note: "All existing student rows remain intact.",
        },
        outputExplanation:
          "No existing student data is lost; the new column is ready for UPDATEs.",
      },
      {
        level: "Intermediate",
        title: "Add a NOT NULL status column with a DEFAULT value",
        problemStatement:
          "Add an active_status column that defaults to 'Active' for all existing students.",
        inputTables: ["STUDENTS"],
        sqlQuery: `ALTER TABLE STUDENTS
ADD COLUMN active_status VARCHAR(20) NOT NULL DEFAULT 'Active';`,
        queryExplanation:
          "Because a DEFAULT is supplied, the DBMS populates existing rows safely while enforcing NOT NULL.",
        expectedOutput: {
          columns: ["student_id", "student_name", "active_status"],
          rows: [
            [101, "Aarav Nair", "Active"],
            [102, "Maya Lin", "Active"],
            [103, "Rohan Patel", "Active"],
            [104, "Elena Cruz", "Active"],
            [105, "Kabir Verma", "Active"],
            [106, "Nora Singh", "Active"],
          ],
        },
        outputExplanation: "Every existing row receives 'Active' automatically.",
      },
    ],
    executionSteps: [
      "Validate that the target table exists and is not blocked by incompatible locks.",
      "Verify the requested column addition, rename, or removal obeys constraint rules.",
      "Update table metadata in the catalog and apply any DEFAULT values.",
    ],
    commonMistakes: [
      {
        title: "Adding a NOT NULL column without a DEFAULT to a populated table",
        incorrectSql: `ALTER TABLE STUDENTS ADD COLUMN phone VARCHAR(15) NOT NULL;`,
        whyItOccurs:
          "Existing rows have no value for phone, so NOT NULL fails immediately unless a DEFAULT is provided.",
        correctedSql: `ALTER TABLE STUDENTS ADD COLUMN phone VARCHAR(15) NOT NULL DEFAULT 'N/A';`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Add a nullable column room_number (VARCHAR(10)) to DEPARTMENTS.",
        hint: "Use ALTER TABLE DEPARTMENTS ADD COLUMN ...;",
        solutionSql: `ALTER TABLE DEPARTMENTS
ADD COLUMN room_number VARCHAR(10);`,
        solutionExplanation: "Appends room_number with NULL for existing departments.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Add a NOT NULL integer column max_seats with DEFAULT 60 to COURSES.",
        hint: "Combine NOT NULL and DEFAULT 60.",
        solutionSql: `ALTER TABLE COURSES
ADD COLUMN max_seats INT NOT NULL DEFAULT 60;`,
        solutionExplanation: "Safely initializes existing 5 courses with 60 seats.",
      },
      {
        difficulty: "Challenge",
        prompt: "Rename the column building in DEPARTMENTS to hall_name.",
        hint: "Use RENAME COLUMN old_name TO new_name.",
        solutionSql: `ALTER TABLE DEPARTMENTS
RENAME COLUMN building TO hall_name;`,
        solutionExplanation: "Updates the attribute name while keeping Turing Hall, Lovelace Wing, etc. intact.",
      },
    ],
    prerequisiteTopicIds: ["ch-02-create-table"],
    relatedTopicIds: ["ch-11-default", "ch-02-drop-table"],
  },
  {
    topicId: "ch-02-drop-table",
    title: "DROP TABLE",
    simpleDefinition:
      "DROP TABLE permanently deletes an entire table—both its stored rows and its column/constraint definition—from the database.",
    analogy:
      "Shredding an entire ledger book along with its cover and column headers so the book itself no longer exists.",
    whyItMatters:
      "DROP TABLE is irreversible in most engines (auto-committed DDL in MySQL/Oracle) and will break queries or foreign keys referencing that table.",
    explanation:
      "While `DELETE` removes rows and keeps the table structure intact, `DROP TABLE` removes the table completely from the system catalog. Adding `IF EXISTS` prevents errors in cleanup scripts when a table might not exist.",
    howItWorks:
      "The DBMS checks whether any active foreign keys in other tables still reference the target table. If none block it, it frees the table's data pages, drops its indexes, and removes its schema entry.",
    whenToUse: [
      "Removing obsolete temporary or staging tables after a migration finishes.",
      "Resetting a scratch/sandbox schema cleanly.",
    ],
    terminology: [
      {
        term: "IF EXISTS",
        definition: "Optional safety modifier preventing an error if the table is already absent.",
      },
      {
        term: "Dependency Error",
        definition: "Failure raised when dropping a parent table still referenced by a child foreign key.",
      },
    ],
    relatedConcepts: ["TRUNCATE TABLE", "DELETE", "Foreign Keys"],
    generalSyntax: `DROP TABLE [IF EXISTS] table_name;`,
    syntaxComponents: [
      {
        token: "DROP TABLE",
        required: true,
        explanation: "DDL command removing both schema definition and all stored data.",
      },
      {
        token: "IF EXISTS",
        required: false,
        explanation: "Prevents an error if table_name does not exist.",
      },
      {
        token: "table_name",
        required: true,
        explanation: "Name of the table to destroy.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Drop a temporary staging table safely",
        problemStatement: "Clean up a temporary import table named temp_student_imports.",
        inputTables: ["STUDENTS"],
        sqlQuery: `DROP TABLE IF EXISTS temp_student_imports;`,
        queryExplanation:
          "Removes temp_student_imports if present without erroring if already deleted.",
        expectedOutput: {
          columns: ["ddl_status"],
          rows: [["Table 'temp_student_imports' dropped (if it existed)."]],
        },
        outputExplanation: "The schema catalog no longer contains temp_student_imports.",
      },
      {
        level: "Intermediate",
        title: "Dependency protection when dropping a referenced parent table",
        problemStatement:
          "Attempt to drop DEPARTMENTS while STUDENTS still holds a FOREIGN KEY referencing it.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `DROP TABLE DEPARTMENTS;`,
        queryExplanation:
          "Because STUDENTS.department_id references DEPARTMENTS, dropping DEPARTMENTS first would orphan child rows.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: Cannot drop DEPARTMENTS; referenced by FOREIGN KEY in STUDENTS."]],
        },
        outputExplanation:
          "Drop child tables (ENROLLMENTS, STUDENTS, COURSES, FACULTY) before dropping DEPARTMENTS.",
      },
    ],
    executionSteps: [
      "Look up table_name in the catalog (return silently if IF EXISTS and missing).",
      "Check foreign-key dependencies from child tables.",
      "Deallocate data pages and indexes, then remove the table from metadata.",
    ],
    commonMistakes: [
      {
        title: "Using DROP TABLE when you only wanted to clear rows",
        incorrectSql: `DROP TABLE ENROLLMENTS; -- intending only to empty old semester records`,
        whyItOccurs:
          "Beginners confuse emptying a table (DELETE / TRUNCATE) with destroying the table structure (DROP).",
        correctedSql: `DELETE FROM ENROLLMENTS; -- or TRUNCATE TABLE ENROLLMENTS;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a statement to safely drop a table named scratch_notes if it exists.",
        hint: "Use DROP TABLE IF EXISTS ...;",
        solutionSql: `DROP TABLE IF EXISTS scratch_notes;`,
        solutionExplanation: "Removes scratch_notes cleanly without error if absent.",
      },
      {
        difficulty: "Intermediate",
        prompt: "In what order must you drop STUDENTS, ENROLLMENTS, and DEPARTMENTS?",
        hint: "Drop tables with foreign keys pointing inward before their parent tables.",
        solutionSql: `DROP TABLE IF EXISTS ENROLLMENTS;
DROP TABLE IF EXISTS STUDENTS;
DROP TABLE IF EXISTS DEPARTMENTS;`,
        solutionExplanation:
          "ENROLLMENTS references STUDENTS, and STUDENTS references DEPARTMENTS, so drop child-to-parent.",
      },
      {
        difficulty: "Challenge",
        prompt: "Compare DROP TABLE, TRUNCATE TABLE, and DELETE FROM in one comment-annotated SQL block.",
        hint: "Contrast structure retention, WHERE support, and DDL vs DML behavior.",
        solutionSql: `-- DELETE FROM STUDENTS WHERE age < 18; -- DML: removes matching rows, keeps table
-- TRUNCATE TABLE STUDENTS;            -- DDL: removes all rows, keeps table
-- DROP TABLE STUDENTS;                -- DDL: removes all rows AND the table definition`,
        solutionExplanation: "Clarifies the three levels of removal in SQL.",
      },
    ],
    prerequisiteTopicIds: ["ch-02-create-table"],
    relatedTopicIds: ["ch-02-truncate-table", "ch-03-delete"],
  },
  {
    topicId: "ch-02-truncate-table",
    title: "TRUNCATE TABLE",
    simpleDefinition:
      "TRUNCATE TABLE quickly deletes every row from a table while keeping the empty table structure, columns, and constraints intact.",
    analogy:
      "Emptying every page out of a binder so you can reuse the empty labeled binder immediately.",
    whyItMatters:
      "When resetting large test or staging tables, TRUNCATE is dramatically faster than row-by-row DELETE because it deallocates table pages in bulk and resets auto-increment counters.",
    explanation:
      "`TRUNCATE TABLE` is a DDL operation (supported in PostgreSQL, MySQL, and SQL Server; in SQLite `DELETE FROM table_name;` without `WHERE` performs a similar fast table clear). Unlike `DELETE`, `TRUNCATE` cannot filter specific rows with a `WHERE` clause—it always wipes the entire table.",
    howItWorks:
      "The DBMS verifies no active foreign-key references block truncation, deallocates the table's data pages in bulk with minimal transaction logging, and leaves the empty schema ready for fresh inserts.",
    whenToUse: [
      "Wiping a staging or test table completely before loading a fresh batch.",
      "Resetting auto-increment identity counters alongside clearing all rows.",
    ],
    terminology: [
      {
        term: "Bulk Deallocation",
        definition: "Releasing entire storage pages at once instead of logging each deleted row.",
      },
      {
        term: "Identity Reset",
        definition: "Rewinding auto-increment primary key counters back to their starting value.",
      },
    ],
    relatedConcepts: ["DROP TABLE", "DELETE", "CREATE TABLE"],
    generalSyntax: `TRUNCATE TABLE table_name;
-- Note: In SQLite, use: DELETE FROM table_name;`,
    syntaxComponents: [
      {
        token: "TRUNCATE TABLE",
        required: true,
        explanation: "DDL command emptying all rows without dropping the table schema.",
      },
      {
        token: "table_name",
        required: true,
        explanation: "Target table to clear completely.",
      },
    ],
    universityTableIds: ["ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Empty all records from a staging table",
        problemStatement:
          "Clear all rows from a staging_enrollments table while keeping its columns ready for the next semester.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `TRUNCATE TABLE staging_enrollments;`,
        queryExplanation:
          "Removes every row in staging_enrollments instantaneously and preserves its column layout.",
        expectedOutput: {
          columns: ["enrollment_id", "student_id", "course_id", "grade"],
          rows: [],
          note: "0 rows remain, while the 4-column table definition stays intact.",
        },
        outputExplanation:
          "Unlike DROP TABLE, you can immediately INSERT into staging_enrollments again.",
      },
      {
        level: "Intermediate",
        title: "Trying to add a WHERE clause to TRUNCATE",
        problemStatement:
          "Contrast invalid filtered TRUNCATE with valid filtered DELETE.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `-- Valid way to remove only 'B' grades:
DELETE FROM ENROLLMENTS
WHERE grade = 'B';`,
        queryExplanation:
          "TRUNCATE never accepts a WHERE clause; selective deletion requires DELETE.",
        expectedOutput: {
          columns: ["enrollment_id", "student_id", "course_id", "grade"],
          rows: [
            [1, 101, "CS101", "A"],
            [2, 101, "CS204", "A"],
            [3, 102, "DS105", "A"],
            [5, 104, "CS101", "A"],
          ],
          note: "Rows 4 and 6 with grade 'B' are removed; 4 'A' rows remain.",
        },
        outputExplanation:
          "Selective row removal must use DML DELETE rather than DDL TRUNCATE.",
      },
    ],
    executionSteps: [
      "Confirm the table exists and has no blocking foreign-key references.",
      "Deallocate all data pages belonging to the table.",
      "Reset internal row/identity counters while preserving schema metadata.",
    ],
    commonMistakes: [
      {
        title: "Adding a WHERE clause to TRUNCATE TABLE",
        incorrectSql: `TRUNCATE TABLE ENROLLMENTS WHERE student_id = 101;`,
        whyItOccurs:
          "TRUNCATE always operates on the entire table and does not evaluate row conditions.",
        correctedSql: `DELETE FROM ENROLLMENTS WHERE student_id = 101;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write the standard SQL command to remove all rows from a table named audit_logs while keeping its schema.",
        hint: "Use TRUNCATE TABLE.",
        solutionSql: `TRUNCATE TABLE audit_logs;`,
        solutionExplanation: "Clears all rows rapidly while retaining audit_logs' columns.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Which command should you run instead if you are using SQLite or want to undo the wipe inside a transaction?",
        hint: "SQLite uses DELETE FROM without WHERE.",
        solutionSql: `DELETE FROM audit_logs;`,
        solutionExplanation:
          "Standard DML DELETE works in SQLite and is fully rollback-safe inside a transaction.",
      },
      {
        difficulty: "Challenge",
        prompt: "Why does TRUNCATE TABLE DEPARTMENTS fail if ENROLLMENTS/STUDENTS reference it, even if you plan to re-insert departments right after?",
        hint: "Think about referential integrity across foreign keys.",
        solutionSql: `-- Truncate child tables first (or use DELETE):
TRUNCATE TABLE ENROLLMENTS;`,
        solutionExplanation:
          "Bulk-wiping a parent table could leave child foreign keys pointing to missing IDs, so RDBMS engines block it.",
      },
    ],
    prerequisiteTopicIds: ["ch-02-drop-table"],
    relatedTopicIds: ["ch-03-delete", "ch-14-rollback"],
  },
];

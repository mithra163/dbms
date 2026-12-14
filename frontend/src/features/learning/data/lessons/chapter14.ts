import type { LessonContent } from "@/types/lesson";

const FEE_ACCOUNTS_TABLE = {
  name: "FEE_ACCOUNTS",
  description:
    "Student fee wallet balances used to demonstrate atomic multi-step transactions.",
  columns: [
    { name: "account_id", dataType: "INT", key: "PK" as const, nullable: false },
    { name: "student_id", dataType: "INT", key: "FK" as const, references: "STUDENTS(student_id)", nullable: false },
    { name: "balance", dataType: "INT", nullable: false },
  ],
  rows: [
    [1, 101, 5000],
    [2, 102, 3000],
  ],
};

export const CHAPTER_14_LESSONS: LessonContent[] = [
  {
    topicId: "ch-14-begin",
    title: "BEGIN",
    simpleDefinition:
      "BEGIN (or `BEGIN TRANSACTION` / `START TRANSACTION`) opens an explicit transaction boundary so multiple SQL statements succeed or fail together as one atomic unit.",
    analogy:
      "Putting items in an online shopping cart before clicking 'Confirm Order'—changes are staged inside your session and not made permanent until COMMIT.",
    whyItMatters:
      "Without explicit transactions, each statement auto-commits immediately; a crash between debiting Account A and crediting Account B would corrupt balances.",
    explanation:
      "By default, SQL runs in **autocommit mode**, meaning every `INSERT`, `UPDATE`, or `DELETE` becomes permanent instantly. Executing `BEGIN` (or `BEGIN TRANSACTION` in SQLite/SQL Server, `START TRANSACTION` in MySQL) disables autocommit until you issue `COMMIT` or `ROLLBACK`. Other concurrent sessions do not see uncommitted changes (depending on isolation level).",
    howItWorks:
      "The DBMS starts a transaction log context for your connection, records before/after images of modified pages, and holds changes isolated until `COMMIT` or `ROLLBACK`.",
    whenToUse: [
      "Multi-step updates that must all succeed together (transfers, enrolling + updating seat count).",
      "Testing risky `UPDATE` or `DELETE` statements safely before committing.",
    ],
    terminology: [
      {
        term: "Transaction",
        definition: "Logical unit of work grouping one or more SQL statements under all-or-nothing execution.",
      },
      {
        term: "Autocommit",
        definition: "Default mode where every single statement commits immediately upon completion.",
      },
    ],
    relatedConcepts: ["COMMIT", "ROLLBACK", "ACID Properties"],
    generalSyntax: `BEGIN [TRANSACTION];
  -- One or more DML statements
  UPDATE ...;
  INSERT ...;
COMMIT; -- or ROLLBACK;`,
    syntaxComponents: [
      {
        token: "BEGIN [TRANSACTION]",
        required: true,
        explanation: "Starts an explicit transaction block (MySQL also uses START TRANSACTION).",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    supplementaryTables: [FEE_ACCOUNTS_TABLE],
    workedExamples: [
      {
        level: "Simple",
        title: "Open a transaction for a two-step balance transfer",
        problemStatement:
          "Begin a transaction to transfer 1000 fee credits from student 101 to student 102.",
        inputTables: ["FEE_ACCOUNTS"],
        sqlQuery: `BEGIN TRANSACTION;

UPDATE FEE_ACCOUNTS SET balance = balance - 1000 WHERE student_id = 101;
UPDATE FEE_ACCOUNTS SET balance = balance + 1000 WHERE student_id = 102;`,
        queryExplanation:
          "Both updates are staged inside the open transaction—neither is permanently committed yet until COMMIT.",
        expectedOutput: {
          columns: ["account_id", "student_id", "staged_balance"],
          rows: [
            [1, 101, 4000],
            [2, 102, 4000],
          ],
          note: "Visible inside your current transaction; other users still see 5000 and 3000 until COMMIT.",
        },
        outputExplanation: "Total system balance remains 8000 while awaiting COMMIT or ROLLBACK.",
      },
      {
        level: "Intermediate",
        title: "Stage an enrollment update safely",
        problemStatement:
          "Start a transaction before enrolling student 105 so it can be verified prior to committing.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `BEGIN TRANSACTION;
INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES (7, 105, 'EC110', 'A');
SELECT * FROM ENROLLMENTS WHERE student_id = 105;`,
        queryExplanation: "Lets you inspect the inserted row inside the transaction before deciding to COMMIT.",
        expectedOutput: {
          columns: ["enrollment_id", "student_id", "course_id", "grade"],
          rows: [[7, 105, "EC110", "A"]],
        },
        outputExplanation: "Changes remain reversible until COMMIT.",
      },
    ],
    executionSteps: [
      "Execute BEGIN to suspend autocommit for the active session.",
      "Acquire row/table locks as DML statements execute.",
      "Record undo/redo entries in the write-ahead log.",
      "Hold state isolated until COMMIT or ROLLBACK.",
    ],
    commonMistakes: [
      {
        title: "Running DDL statements inside a transaction expecting rollback in MySQL",
        incorrectSql: `BEGIN; DROP TABLE STUDENTS; ROLLBACK; -- MySQL auto-commits DDL!`,
        whyItOccurs:
          "In MySQL/Oracle, DDL (CREATE/DROP/ALTER) triggers an implicit COMMIT! (PostgreSQL and SQLite do support transactional DDL.)",
        correctedSql: `-- Keep DDL migrations separate from DML data transactions.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a transaction block starting with BEGIN that updates Aarav Nair's city to 'Mysuru' and ends with COMMIT.",
        hint: "Wrap UPDATE STUDENTS ... between BEGIN and COMMIT.",
        solutionSql: `BEGIN TRANSACTION;
UPDATE STUDENTS SET city = 'Mysuru' WHERE student_id = 101;
COMMIT;`,
        solutionExplanation: "Explicitly wraps the update inside a committed transaction.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Start a transaction, insert course ('CS310', 'Distributed DB', 4, 1), and preview COURSES inside the transaction.",
        hint: "Use BEGIN, INSERT, then SELECT.",
        solutionSql: `BEGIN TRANSACTION;
INSERT INTO COURSES (course_id, course_name, credits, department_id)
VALUES ('CS310', 'Distributed DB', 4, 1);
SELECT * FROM COURSES WHERE course_id = 'CS310';`,
        solutionExplanation: "Confirms the new course before finalizing with COMMIT.",
      },
      {
        difficulty: "Challenge",
        prompt: "Explain why two separate autocommit UPDATEs for a fee transfer violate atomicity if a power failure occurs between them.",
        hint: "Think about what remains saved if statement 1 commits and statement 2 never runs.",
        solutionSql: `-- Wrap both statements in one transaction:
BEGIN TRANSACTION;
UPDATE FEE_ACCOUNTS SET balance = balance - 500 WHERE student_id = 101;
UPDATE FEE_ACCOUNTS SET balance = balance + 500 WHERE student_id = 102;
COMMIT;`,
        solutionExplanation: "With BEGIN...COMMIT, a crash mid-way rolls back statement 1 automatically on recovery.",
      },
    ],
    prerequisiteTopicIds: ["ch-03-update", "ch-03-delete"],
    relatedTopicIds: ["ch-14-commit", "ch-14-rollback", "ch-14-acid-properties"],
  },
  {
    topicId: "ch-14-commit",
    title: "COMMIT",
    simpleDefinition:
      "COMMIT permanently saves all changes made since the matching BEGIN transaction, making them durable and visible to all other database users.",
    analogy:
      "Clicking 'Publish & Save' after reviewing all edits—once published, everyone sees the updated state and it survives a server reboot.",
    whyItMatters:
      "Ensures Durability (the 'D' in ACID) and releases transaction locks so other sessions are no longer blocked.",
    explanation:
      "When `COMMIT` executes, the DBMS flushes transaction redo records to durable storage (Write-Ahead Log), marks the transaction committed, makes all staged inserts/updates/deletes visible to subsequent queries across all sessions, and releases locks held by the transaction. Once committed, `ROLLBACK` can no longer undo those changes.",
    howItWorks:
      "Flushes log records to non-volatile disk (`fsync`), marks the transaction state as committed, and releases held locks.",
    whenToUse: [
      "At the end of a multi-statement `BEGIN` block once every step succeeded and constraints passed.",
    ],
    terminology: [
      {
        term: "Write-Ahead Log (WAL)",
        definition: "Append-only durable log written before data pages so committed changes survive crashes.",
      },
    ],
    relatedConcepts: ["BEGIN", "ROLLBACK", "ACID Properties"],
    generalSyntax: `BEGIN TRANSACTION;
  -- SQL changes
COMMIT;`,
    syntaxComponents: [
      {
        token: "COMMIT",
        required: true,
        explanation: "Finalizes the active transaction and guarantees durability.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    supplementaryTables: [FEE_ACCOUNTS_TABLE],
    workedExamples: [
      {
        level: "Simple",
        title: "Commit a complete fee transfer",
        problemStatement:
          "Transfer 1000 from student 101 to student 102 and commit permanently.",
        inputTables: ["FEE_ACCOUNTS"],
        sqlQuery: `BEGIN TRANSACTION;
UPDATE FEE_ACCOUNTS SET balance = balance - 1000 WHERE student_id = 101;
UPDATE FEE_ACCOUNTS SET balance = balance + 1000 WHERE student_id = 102;
COMMIT;

SELECT account_id, student_id, balance FROM FEE_ACCOUNTS;`,
        queryExplanation: "COMMIT persists both balance adjustments permanently.",
        expectedOutput: {
          columns: ["account_id", "student_id", "balance"],
          rows: [
            [1, 101, 4000],
            [2, 102, 4000],
          ],
        },
        outputExplanation: "Both accounts reflect 4000 across all connections.",
      },
      {
        level: "Intermediate",
        title: "Commit a student grade entry and course credit update together",
        problemStatement:
          "Record Nora Singh's marks (85) and enroll her in CS101 in one atomic commit.",
        inputTables: ["STUDENTS", "ENROLLMENTS"],
        sqlQuery: `BEGIN TRANSACTION;
UPDATE STUDENTS SET marks = 85 WHERE student_id = 106;
INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES (7, 106, 'CS101', 'A');
COMMIT;`,
        queryExplanation: "Both Nora's grade update and enrollment become durable simultaneously.",
        expectedOutput: {
          columns: ["transaction_status"],
          rows: [["COMMITTED: 1 row updated in STUDENTS, 1 row inserted in ENROLLMENTS."]],
        },
        outputExplanation: "If power is lost right after COMMIT returns, both updates remain intact.",
      },
    ],
    executionSteps: [
      "Write commit record to the durable Write-Ahead Log.",
      "Mark transaction ID as committed.",
      "Release transaction locks and return success to the client.",
    ],
    commonMistakes: [
      {
        title: "Forgetting COMMIT after BEGIN in an interactive session",
        incorrectSql: `BEGIN TRANSACTION; UPDATE STUDENTS SET marks = 99 WHERE student_id = 103; -- session closes without COMMIT`,
        whyItOccurs:
          "Closing a connection or crashing without COMMIT automatically triggers a ROLLBACK, discarding your edits!",
        correctedSql: `BEGIN TRANSACTION; UPDATE STUDENTS SET marks = 99 WHERE student_id = 103; COMMIT;`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a committed transaction that updates Kabir Verma's marks (105) from 68 to 74.",
        hint: "BEGIN TRANSACTION; UPDATE ...; COMMIT;",
        solutionSql: `BEGIN TRANSACTION;
UPDATE STUDENTS SET marks = 74 WHERE student_id = 105;
COMMIT;`,
        solutionExplanation: "Persists Kabir's updated score.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a committed transaction inserting department (5, 'Physics', 'Bohr Hall') and a course ('PH101', 'Mechanics', 4, 5).",
        hint: "Insert parent DEPARTMENTS row first, then child COURSES row, then COMMIT.",
        solutionSql: `BEGIN TRANSACTION;
INSERT INTO DEPARTMENTS (department_id, department_name, building)
VALUES (5, 'Physics', 'Bohr Hall');
INSERT INTO COURSES (course_id, course_name, credits, department_id)
VALUES ('PH101', 'Mechanics', 4, 5);
COMMIT;`,
        solutionExplanation: "Both parent and child records become visible together.",
      },
      {
        difficulty: "Challenge",
        prompt: "Can you run ROLLBACK right after COMMIT to undo the committed changes? Explain.",
        hint: "Think about Durability in ACID.",
        solutionSql: `-- After COMMIT succeeds, ROLLBACK has no active transaction to undo!
-- Reverting requires a new compensating UPDATE/DELETE transaction.`,
        solutionExplanation: "Once committed, changes are durable; only uncommitted transactions can be rolled back.",
      },
    ],
    prerequisiteTopicIds: ["ch-14-begin"],
    relatedTopicIds: ["ch-14-rollback", "ch-14-acid-properties"],
  },
  {
    topicId: "ch-14-rollback",
    title: "ROLLBACK",
    simpleDefinition:
      "ROLLBACK cancels the current uncommitted transaction and restores the database to the exact consistent state it held before `BEGIN`.",
    analogy:
      "Clicking 'Discard Changes' or pressing Ctrl+Z before saving—all tentative edits vanish cleanly as if they never happened.",
    whyItMatters:
      "Guarantees Atomicity: if step 2 of a 3-step operation fails or you accidentally run a bad `DELETE`, ROLLBACK undoes step 1 completely.",
    explanation:
      "`ROLLBACK` reverses every uncommitted `INSERT`, `UPDATE`, and `DELETE` since `BEGIN` using the undo records stored in the transaction log, releases locks, and closes the transaction. You can also roll back partially to a named checkpoint using `ROLLBACK TO SAVEPOINT sp_name`.",
    howItWorks:
      "Reads undo log entries backward for the current transaction, restores prior row versions, releases locks, and marks the transaction aborted.",
    whenToUse: [
      "When an error, failed business validation, or unexpected row count occurs mid-transaction.",
      "When testing destructive queries interactively (`BEGIN; DELETE ...; SELECT ...; ROLLBACK;`).",
    ],
    terminology: [
      {
        term: "Abort / Undo",
        definition: "Restoring pre-transaction row images when a transaction cannot complete safely.",
      },
    ],
    relatedConcepts: ["BEGIN", "COMMIT", "SAVEPOINT"],
    generalSyntax: `BEGIN TRANSACTION;
  -- Tentative DML statements
ROLLBACK;`,
    syntaxComponents: [
      {
        token: "ROLLBACK",
        required: true,
        explanation: "Discards all uncommitted changes in the current transaction.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    supplementaryTables: [FEE_ACCOUNTS_TABLE],
    workedExamples: [
      {
        level: "Simple",
        title: "Recover from an accidental DELETE without WHERE",
        problemStatement:
          "Accidentally delete all rows in STUDENTS inside a transaction, inspect, then undo completely with ROLLBACK.",
        inputTables: ["STUDENTS"],
        sqlQuery: `BEGIN TRANSACTION;
DELETE FROM STUDENTS;
-- Oops! Deleted all 6 rows instead of 1!
ROLLBACK;

SELECT COUNT(*) AS remaining_students FROM STUDENTS;`,
        queryExplanation:
          "Because the DELETE happened inside BEGIN and was not committed, ROLLBACK restores all 6 rows.",
        expectedOutput: {
          columns: ["remaining_students"],
          rows: [[6]],
        },
        outputExplanation: "All 6 student records are completely intact.",
      },
      {
        level: "Intermediate",
        title: "Abort a fee transfer when insufficient funds occur",
        problemStatement:
          "Subtract 6000 from student 101 (who only has 5000, leaving -1000) and roll back to preserve consistency.",
        inputTables: ["FEE_ACCOUNTS"],
        sqlQuery: `BEGIN TRANSACTION;
UPDATE FEE_ACCOUNTS SET balance = balance - 6000 WHERE student_id = 101;
-- Application detects balance (-1000) < 0 and aborts:
ROLLBACK;

SELECT account_id, student_id, balance FROM FEE_ACCOUNTS;`,
        queryExplanation: "ROLLBACK prevents overdraft corruption.",
        expectedOutput: {
          columns: ["account_id", "student_id", "balance"],
          rows: [
            [1, 101, 5000],
            [2, 102, 3000],
          ],
        },
        outputExplanation: "Balances stay at 5000 and 3000.",
      },
    ],
    executionSteps: [
      "Walk transaction undo log records in reverse chronological order.",
      "Restore every modified row to its pre-BEGIN state.",
      "Release held locks and close the transaction as aborted.",
    ],
    commonMistakes: [
      {
        title: "Calling ROLLBACK when autocommit was active (forgot BEGIN)",
        incorrectSql: `DELETE FROM ENROLLMENTS;
ROLLBACK; -- Too late! Autocommit already persisted DELETE!`,
        whyItOccurs:
          "Without BEGIN, each statement commits automatically and ROLLBACK has nothing to undo.",
        correctedSql: `BEGIN TRANSACTION;
DELETE FROM ENROLLMENTS WHERE enrollment_id = 4;
-- Verify, then COMMIT or ROLLBACK.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a dry-run transaction that updates all STUDENTS marks to 0 and then rolls back safely.",
        hint: "BEGIN -> UPDATE -> ROLLBACK.",
        solutionSql: `BEGIN TRANSACTION;
UPDATE STUDENTS SET marks = 0;
ROLLBACK;`,
        solutionExplanation: "Restores all original marks immediately.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Test deleting course 'EC110' inside a transaction, verify it vanished via SELECT, then ROLLBACK so COURSES retains 5 rows.",
        hint: "Place SELECT between DELETE and ROLLBACK.",
        solutionSql: `BEGIN TRANSACTION;
DELETE FROM COURSES WHERE course_id = 'EC110';
SELECT COUNT(*) FROM COURSES; -- 4 inside transaction
ROLLBACK;
SELECT COUNT(*) FROM COURSES; -- 5 after rollback`,
        solutionExplanation: "Demonstrates how uncommitted deletes stay isolated and reversible.",
      },
      {
        difficulty: "Challenge",
        prompt: "Demonstrate why a partial transfer without ROLLBACK corrupts data, and show the corrected ROLLBACK pattern.",
        hint: "Debit student 101, fail on student 999, then issue ROLLBACK.",
        solutionSql: `BEGIN TRANSACTION;
UPDATE FEE_ACCOUNTS SET balance = balance - 1000 WHERE student_id = 101;
-- Suppose credit to invalid student 999 affects 0 rows -> abort!
ROLLBACK;`,
        solutionExplanation: "Prevents student 101 from losing 1000 into thin air.",
      },
    ],
    prerequisiteTopicIds: ["ch-14-commit"],
    relatedTopicIds: ["ch-14-savepoint", "ch-14-acid-properties"],
  },
  {
    topicId: "ch-14-savepoint",
    title: "SAVEPOINT",
    simpleDefinition:
      "SAVEPOINT creates a named checkpoint inside an active transaction so you can roll back PARTIAL work (`ROLLBACK TO SAVEPOINT`) without losing earlier valid steps.",
    analogy:
      "Saving your progress at Checkpoint 2 in a video game—if you fail Level 3, you restart from Checkpoint 2 instead of losing Level 1 and Level 2.",
    whyItMatters:
      "Long multi-step transactions (batch imports, multi-course registration) can recover from a single failed optional step without throwing away valid earlier work.",
    explanation:
      "Inside `BEGIN ...`, `SAVEPOINT sp_name` marks a point in the transaction log. Later, `ROLLBACK TO [SAVEPOINT] sp_name` undoes only statements executed *after* `sp_name` while keeping earlier statements and keeping the transaction open! `RELEASE SAVEPOINT sp_name` removes the checkpoint once no longer needed.",
    howItWorks:
      "Records a marker offset in the transaction's undo log; `ROLLBACK TO` replays undo entries backward only down to that marker.",
    whenToUse: [
      "Multi-course enrollment batches where one elective might be full while core courses should still commit.",
      "Complex ETL scripts needing fine-grained retry points.",
    ],
    terminology: [
      {
        term: "Partial Rollback",
        definition: "Reverting changes made after a SAVEPOINT while keeping earlier changes in the same transaction.",
      },
    ],
    relatedConcepts: ["ROLLBACK", "BEGIN", "COMMIT"],
    generalSyntax: `BEGIN TRANSACTION;
  -- Step 1
  SAVEPOINT sp_1;
  -- Step 2 (risky)
  ROLLBACK TO SAVEPOINT sp_1; -- undoes Step 2, keeps Step 1
COMMIT;`,
    syntaxComponents: [
      {
        token: "SAVEPOINT sp_name",
        required: true,
        explanation: "Creates a named rollback checkpoint inside the current transaction.",
      },
      {
        token: "ROLLBACK TO [SAVEPOINT] sp_name",
        required: true,
        explanation: "Reverts only operations performed after sp_name.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Keep Step 1 while rolling back Step 2 via SAVEPOINT",
        problemStatement:
          "Update Rohan's marks (103) to 82, set a savepoint, then attempt an unwanted city change and roll back only the city change.",
        inputTables: ["STUDENTS"],
        sqlQuery: `BEGIN TRANSACTION;
UPDATE STUDENTS SET marks = 82 WHERE student_id = 103;
SAVEPOINT after_marks;

UPDATE STUDENTS SET city = 'Unknown' WHERE student_id = 103;
ROLLBACK TO SAVEPOINT after_marks;
COMMIT;

SELECT student_id, student_name, marks, city FROM STUDENTS WHERE student_id = 103;`,
        queryExplanation:
          "ROLLBACK TO SAVEPOINT after_marks undoes the city update while keeping marks = 82 ready for COMMIT.",
        expectedOutput: {
          columns: ["student_id", "student_name", "marks", "city"],
          rows: [[103, "Rohan Patel", 82, "Ahmedabad"]],
        },
        outputExplanation: "Marks committed as 82; city stayed 'Ahmedabad'.",
      },
      {
        level: "Intermediate",
        title: "Batch enrollment with partial rollback",
        problemStatement:
          "Enroll Kabir (105) in EC110, checkpoint, try enrolling him in a second course and roll back only that second elective.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `BEGIN TRANSACTION;
INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES (7, 105, 'EC110', 'A');
SAVEPOINT core_done;

INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES (8, 105, 'MA102', 'B');
ROLLBACK TO SAVEPOINT core_done;
COMMIT;`,
        queryExplanation: "Enrollment 7 commits; enrollment 8 is undone cleanly.",
        expectedOutput: {
          columns: ["enrollment_id", "student_id", "course_id", "grade"],
          rows: [[7, 105, "EC110", "A"]],
          note: "Only enrollment 7 is saved for Kabir.",
        },
        outputExplanation: "Demonstrates fine-grained partial recovery inside one transaction.",
      },
    ],
    executionSteps: [
      "Execute initial DML operations.",
      "Create named marker in transaction undo log via SAVEPOINT.",
      "On ROLLBACK TO SAVEPOINT, undo only log entries newer than the marker.",
      "Continue transaction and finalize with COMMIT.",
    ],
    commonMistakes: [
      {
        title: "Thinking ROLLBACK TO SAVEPOINT automatically commits the earlier steps",
        incorrectSql: `BEGIN; UPDATE STUDENTS SET marks = 82 WHERE student_id = 103; SAVEPOINT s1; DELETE FROM STUDENTS; ROLLBACK TO SAVEPOINT s1; -- missing COMMIT!`,
        whyItOccurs:
          "ROLLBACK TO SAVEPOINT leaves the transaction OPEN; you still must issue COMMIT at the end.",
        correctedSql: `-- Always follow ROLLBACK TO SAVEPOINT with further work and COMMIT (or full ROLLBACK).`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Write a transaction updating Maya Lin's marks to 90, creating SAVEPOINT sp1, updating city to 'Test', rolling back to sp1, and committing.",
        hint: "Follow the exact pattern from Example 1.",
        solutionSql: `BEGIN TRANSACTION;
UPDATE STUDENTS SET marks = 90 WHERE student_id = 102;
SAVEPOINT sp1;
UPDATE STUDENTS SET city = 'Test' WHERE student_id = 102;
ROLLBACK TO SAVEPOINT sp1;
COMMIT;`,
        solutionExplanation: "Commits marks = 90 while keeping Maya's city as Mumbai.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Explain the difference between `ROLLBACK;` and `ROLLBACK TO SAVEPOINT sp1;`.",
        hint: "Compare transaction termination vs keeping the transaction open.",
        solutionSql: `-- ROLLBACK;                 -> aborts entire transaction and closes it.
-- ROLLBACK TO SAVEPOINT sp1; -> undoes only work after sp1; transaction stays open.`,
        solutionExplanation: "Full ROLLBACK ends the transaction; SAVEPOINT rollback rewinds partially.",
      },
      {
        difficulty: "Challenge",
        prompt: "Create two savepoints (`sp1`, `sp2`) in one transaction, roll back to `sp1`, and explain what happens to `sp2`.",
        hint: "Rolling back past a newer savepoint destroys that newer savepoint.",
        solutionSql: `BEGIN TRANSACTION;
INSERT INTO DEPARTMENTS VALUES (5, 'Physics', 'Bohr Hall');
SAVEPOINT sp1;
INSERT INTO DEPARTMENTS VALUES (6, 'Chem', 'Curie Hall');
SAVEPOINT sp2;
INSERT INTO DEPARTMENTS VALUES (7, 'Bio', 'Darwin Hall');
ROLLBACK TO SAVEPOINT sp1; -- undoes 6 and 7, and invalidates sp2!
COMMIT;`,
        solutionExplanation: "Department 5 commits; rolling back to sp1 removes both 6 and 7 and destroys sp2.",
      },
    ],
    prerequisiteTopicIds: ["ch-14-rollback"],
    relatedTopicIds: ["ch-14-acid-properties"],
  },
  {
    topicId: "ch-14-acid-properties",
    title: "ACID Properties",
    simpleDefinition:
      "ACID stands for Atomicity, Consistency, Isolation, and Durability—the four guarantees that keep relational transactions reliable even during crashes and concurrent users.",
    analogy:
      "Bank ATM transfers: money either leaves A and arrives at B together (Atomicity), total balance rules stay valid (Consistency), two people withdrawing at once don't overwrite each other (Isolation), and once confirmed the balance survives power loss (Durability).",
    whyItMatters:
      "ACID is the defining engineering guarantee that separates trustworthy transactional RDBMS engines from naive file storage.",
    explanation:
      "Each letter of **ACID** protects against a specific failure mode:\n- **Atomicity (All-or-Nothing)**: Every statement inside a transaction commits together, or all are rolled back on failure.\n- **Consistency (Valid State -> Valid State)**: Every committed transaction obeys all schema constraints (`PRIMARY KEY`, `FOREIGN KEY`, `CHECK`, `NOT NULL`) and application invariants.\n- **Isolation (Safe Concurrency)**: Concurrent transactions do not observe each other's half-finished dirty edits (controlled via isolation levels like Read Committed, Repeatable Read, Serializable).\n- **Durability (Crash Persistence)**: Once `COMMIT` succeeds, changes are persisted in non-volatile Write-Ahead Logs and survive crashes or power outages.",
    howItWorks:
      "The DBMS combines undo/redo Write-Ahead Logging (Atomicity + Durability), constraint checks (Consistency), and locks or MVCC snapshots (Isolation).",
    whenToUse: [
      "Designing multi-step financial, inventory, grading, or booking transactions.",
      "Evaluating database isolation levels when concurrent users modify shared rows.",
    ],
    terminology: [
      { term: "Atomicity", definition: "All operations in a transaction succeed together or none take effect." },
      { term: "Consistency", definition: "Transactions move the database from one constraint-valid state to another." },
      { term: "Isolation", definition: "Concurrent transactions execute as if serialized without dirty reads." },
      { term: "Durability", definition: "Committed data survives system crashes and restarts." },
    ],
    relatedConcepts: ["BEGIN", "COMMIT", "ROLLBACK", "Constraints"],
    generalSyntax: `-- ACID in action: transfer + constraint check inside a transaction
BEGIN TRANSACTION;
  UPDATE FEE_ACCOUNTS SET balance = balance - 1000 WHERE student_id = 101;
  UPDATE FEE_ACCOUNTS SET balance = balance + 1000 WHERE student_id = 102;
COMMIT;`,
    syntaxComponents: [
      {
        token: "A / C / I / D",
        required: true,
        explanation: "Four foundational reliability guarantees enforced by the DBMS transaction manager.",
      },
    ],
    universityTableIds: ["STUDENTS", "ENROLLMENTS"],
    supplementaryTables: [FEE_ACCOUNTS_TABLE],
    workedExamples: [
      {
        level: "Simple",
        title: "Mapping each ACID letter to a concrete database scenario",
        problemStatement:
          "See how Atomicity, Consistency, Isolation, and Durability protect FEE_ACCOUNTS.",
        inputTables: ["FEE_ACCOUNTS"],
        sqlQuery: `-- Table protected by CHECK (balance >= 0) for Consistency:
BEGIN TRANSACTION;
UPDATE FEE_ACCOUNTS SET balance = balance - 1000 WHERE student_id = 101;
UPDATE FEE_ACCOUNTS SET balance = balance + 1000 WHERE student_id = 102;
COMMIT;`,
        queryExplanation:
          "Total balance (5000 + 3000 = 8000) stays preserved across both accounts.",
        expectedOutput: {
          columns: ["acid_property", "protection_demonstrated"],
          rows: [
            ["Atomicity", "Debit and credit either both commit or both roll back"],
            ["Consistency", "CHECK (balance >= 0) and sum = 8000 remain valid"],
            ["Isolation", "Concurrent viewer never sees 4000 + 3000 = 7000 mid-transfer"],
            ["Durability", "4000 / 4000 survives power loss after COMMIT"],
          ],
        },
        outputExplanation: "All four properties collaborate to guarantee trustworthy state.",
      },
      {
        level: "Intermediate",
        title: "Consistency check rejecting an invalid transaction",
        problemStatement:
          "Show how CHECK (balance >= 0) blocks an overdraft transaction.",
        inputTables: ["FEE_ACCOUNTS"],
        sqlQuery: `BEGIN TRANSACTION;
UPDATE FEE_ACCOUNTS SET balance = balance - 7000 WHERE student_id = 101;
-- Fails CHECK (balance >= 0): 5000 - 7000 = -2000!
ROLLBACK;`,
        queryExplanation:
          "Consistency rules stop invalid state; Atomicity rolls back cleanly.",
        expectedOutput: {
          columns: ["dbms_response"],
          rows: [["ERROR: CHECK constraint failed: balance >= 0 -> Transaction rolled back."]],
        },
        outputExplanation: "Database remains in a completely valid state (5000, 3000).",
      },
    ],
    executionSteps: [
      "Begin isolated transaction context (Isolation).",
      "Execute writes while validating constraints (Consistency).",
      "Abort all writes on any error (Atomicity).",
      "Flush WAL to disk on COMMIT (Durability).",
    ],
    commonMistakes: [
      {
        title: "Confusing Consistency in ACID with eventual consistency in distributed caches",
        incorrectSql: `-- Assuming ACID 'C' only means replica sync`,
        whyItOccurs:
          "In ACID, Consistency specifically means preserving database invariants (constraints, foreign keys, and valid balances).",
        correctedSql: `-- Combine database constraints (CHECK, FK, PK) with BEGIN...COMMIT transactions.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Which ACID property guarantees that an uncommitted balance debit is undone if the second update crashes?",
        hint: "Think 'All-or-Nothing'.",
        solutionSql: `-- Answer: Atomicity (enforced via undo logs and ROLLBACK).`,
        solutionExplanation: "Atomicity ensures partial transactions never remain half-applied.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Which constraints in our University database enforce the 'C' (Consistency) in ACID?",
        hint: "List key and domain constraints on STUDENTS and ENROLLMENTS.",
        solutionSql: `-- PRIMARY KEY (student_id), FOREIGN KEY (department_id), NOT NULL (student_name), CHECK (marks BETWEEN 0 AND 100).`,
        solutionExplanation: "Every committed transaction must leave all constraints satisfied.",
      },
      {
        difficulty: "Challenge",
        prompt: "Write an atomic transaction that creates a new course ('CS401', 'AI Systems', 4, 1) AND enrolls Aarav (101) into it safely.",
        hint: "Insert into COURSES before ENROLLMENTS inside BEGIN...COMMIT.",
        solutionSql: `BEGIN TRANSACTION;
INSERT INTO COURSES (course_id, course_name, credits, department_id)
VALUES ('CS401', 'AI Systems', 4, 1);
INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade)
VALUES (7, 101, 'CS401', 'A');
COMMIT;`,
        solutionExplanation: "Both rows commit together atomically while satisfying the FK on course_id.",
      },
    ],
    prerequisiteTopicIds: ["ch-14-savepoint"],
    relatedTopicIds: ["ch-11-foreign-key", "ch-11-check"],
  },
];

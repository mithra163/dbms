import type { LessonContent } from "@/types/lesson";

export const CHAPTER_15_LESSONS: LessonContent[] = [
  {
    topicId: "ch-15-er-diagrams",
    title: "ER Diagrams",
    simpleDefinition:
      "An Entity-Relationship (ER) Diagram is a visual blueprint showing the entities (tables), attributes (columns), and relationships (links) of a database before writing SQL.",
    analogy:
      "An architect's floor plan drawn before pouring concrete—fixing a doorway on paper takes seconds, whereas tearing down a brick wall later is expensive.",
    whyItMatters:
      "Designing an ER diagram first catches missing junction tables, redundant attributes, and ambiguous keys before a single table is created.",
    explanation:
      "In Chen / Crow's Foot ER notation: **Entities** (rectangles, e.g. `STUDENTS`, `COURSES`, `DEPARTMENTS`) become tables; **Attributes** (ovals or listed inside entity boxes) become columns with underlined **Primary Keys**; **Relationships** (diamonds or crow's foot lines) show how entities connect with cardinality labels (`1:1`, `1:N`, `M:N`).",
    howItWorks:
      "Analysts identify domain nouns (entities), list their properties (attributes), map verb connections (relationships + cardinalities), and translate the diagram systematically into `CREATE TABLE` DDL.",
    whenToUse: [
      "At the start of any new software project or schema redesign.",
      "Communicating database structure clearly across engineering and product teams.",
    ],
    terminology: [
      {
        term: "Crow's Foot Notation",
        definition: "Popular ER diagram style showing 1-side bars and many-side three-pronged crow's feet.",
      },
      {
        term: "Conceptual Schema",
        definition: "High-level ER model independent of any specific SQL engine.",
      },
    ],
    relatedConcepts: ["Entities and Attributes", "Relationships", "Normalization"],
    generalSyntax: `-- University ER Blueprint translated to SQL:
-- DEPARTMENTS (1) ──< (N) STUDENTS
-- DEPARTMENTS (1) ──< (N) COURSES
-- STUDENTS (M) >──< (N) COURSES  via ENROLLMENTS`,
    syntaxComponents: [
      {
        token: "Entity -> Table",
        required: true,
        explanation: "Each strong entity maps to a relational table with a primary key.",
      },
      {
        token: "Relationship -> FK / Junction",
        required: true,
        explanation: "1:N maps to a foreign key; M:N maps to an associative bridge table.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Translate the University ER Diagram into relational tables",
        problemStatement:
          "Map DEPARTMENTS, STUDENTS, COURSES, and ENROLLMENTS from ER entities/relationships to SQL keys.",
        inputTables: ["DEPARTMENTS", "STUDENTS", "COURSES", "ENROLLMENTS"],
        sqlQuery: `-- Inspection query showing the implemented ER foreign-key links:
SELECT d.department_name, s.student_name, c.course_name, e.grade
FROM DEPARTMENTS AS d
INNER JOIN STUDENTS AS s ON d.department_id = s.department_id
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id
ORDER BY s.student_id;`,
        queryExplanation: "Traverses the exact links drawn in the University ER diagram.",
        expectedOutput: {
          columns: ["department_name", "student_name", "course_name", "grade"],
          rows: [
            ["Computer Science", "Aarav Nair", "Database Systems", "A"],
            ["Computer Science", "Aarav Nair", "Query Optimization", "A"],
            ["Data Science", "Maya Lin", "Data Warehousing", "A"],
            ["Computer Science", "Rohan Patel", "Database Systems", "B"],
            ["Data Science", "Elena Cruz", "Database Systems", "A"],
            ["Data Science", "Elena Cruz", "Data Warehousing", "B"],
          ],
        },
        outputExplanation: "Every join path matches a relationship line in the ER diagram.",
      },
      {
        level: "Intermediate",
        title: "Verify cardinality across the ER model",
        problemStatement: "Check student counts per department (1:N) and enrollments per student (M:N).",
        inputTables: ["DEPARTMENTS", "STUDENTS", "ENROLLMENTS"],
        sqlQuery: `SELECT d.department_name,
       COUNT(DISTINCT s.student_id) AS students_in_dept,
       COUNT(e.enrollment_id) AS total_enrollments
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s ON d.department_id = s.department_id
LEFT JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
GROUP BY d.department_id, d.department_name
ORDER BY d.department_id;`,
        queryExplanation: "Summarizes the 1:N and M:N multiplicities empirically.",
        expectedOutput: {
          columns: ["department_name", "students_in_dept", "total_enrollments"],
          rows: [
            ["Computer Science", 3, 3],
            ["Data Science", 2, 3],
            ["Electronics", 1, 0],
            ["Mathematics", 0, 0],
          ],
        },
        outputExplanation: "Confirming cardinalities validates whether optional (0) participation occurs.",
      },
    ],
    executionSteps: [
      "Identify core entities (DEPARTMENTS, STUDENTS, COURSES, FACULTY).",
      "Assign key and descriptive attributes to each entity.",
      "Connect entities with 1:1, 1:N, or M:N relationships.",
      "Convert entities and relationships into normalized SQL tables.",
    ],
    commonMistakes: [
      {
        title: "Drawing 'Enroll' as a 1:N line directly between STUDENTS and COURSES without a bridge",
        incorrectSql: `-- Putting course_id directly inside STUDENTS restricts each student to 1 course!`,
        whyItOccurs:
          "Many students take many courses, and the grade belongs to the relationship itself—requiring ENROLLMENTS.",
        correctedSql: `-- Create ENROLLMENTS(enrollment_id PK, student_id FK, course_id FK, grade).`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "List all 5 core tables in our University ER design and identify each table's Primary Key.",
        hint: "Check DEPARTMENTS, STUDENTS, COURSES, ENROLLMENTS, FACULTY.",
        solutionSql: `-- DEPARTMENTS(department_id)
-- STUDENTS(student_id)
-- COURSES(course_id)
-- ENROLLMENTS(enrollment_id)
-- FACULTY(faculty_id)`,
        solutionExplanation: "Every strong entity in the ER model maps to a table with a clear PK.",
      },
      {
        difficulty: "Intermediate",
        prompt: "What happens in the ER diagram when a faculty member mentors another faculty member?",
        hint: "Look at mentor_id in FACULTY.",
        solutionSql: `SELECT f.faculty_name, m.faculty_name AS mentor_name
FROM FACULTY AS f
LEFT JOIN FACULTY AS m ON f.mentor_id = m.faculty_id;`,
        solutionExplanation: "A recursive (unary) 1:N relationship on FACULTY maps to a self-referencing FK mentor_id.",
      },
      {
        difficulty: "Challenge",
        prompt: "Extend the University ER model in SQL with a new entity PROJECTS (project_id PK) where one faculty supervises many projects (1:N) and many students work on many projects (M:N).",
        hint: "Place faculty_id FK in PROJECTS, and create a PROJECT_MEMBERS junction table.",
        solutionSql: `CREATE TABLE PROJECTS (
  project_id INT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  lead_faculty_id INT NOT NULL REFERENCES FACULTY(faculty_id)
);

CREATE TABLE PROJECT_MEMBERS (
  project_id INT NOT NULL REFERENCES PROJECTS(project_id),
  student_id INT NOT NULL REFERENCES STUDENTS(student_id),
  role VARCHAR(40),
  PRIMARY KEY (project_id, student_id)
);`,
        solutionExplanation: "Accurately translates both 1:N supervision and M:N student participation.",
      },
    ],
    prerequisiteTopicIds: ["ch-01-relationships"],
    relatedTopicIds: ["ch-15-entities-attributes", "ch-15-relationships"],
  },
  {
    topicId: "ch-15-entities-attributes",
    title: "Entities and Attributes",
    simpleDefinition:
      "An Entity is a distinct real-world object or concept tracked in the database, and Attributes are the specific properties describing that entity.",
    analogy:
      "A Student is an Entity (noun); their ID, name, age, marks, and city are its Attributes (adjectives/properties).",
    whyItMatters:
      "Separating entities from attributes cleanly—and knowing how to handle composite or multi-valued attributes—prevents awkward tables and 1NF violations.",
    explanation:
      "ER modeling distinguishes several entity & attribute kinds:\n- **Strong Entity**: Exists independently with its own Primary Key (`STUDENTS`, `COURSES`).\n- **Weak Entity**: Depends on a parent entity for existence and identity (e.g., `EXAM_ATTEMPT` identified by `(student_id, attempt_no)`).\n- **Simple vs Composite Attribute**: `age` is simple (atomic); `full_address` can split into `street`, `city`, `postal_code`.\n- **Single-valued vs Multi-valued Attribute**: `age` has 1 value; `phone_numbers` can have many (requiring a separate child table in 1NF!).\n- **Stored vs Derived Attribute**: `birth_date` is stored; `age` or `gpa` can be derived.",
    howItWorks:
      "Strong entities become tables; simple attributes become columns; composite attributes flatten into sub-columns; multi-valued attributes become separate 1:N child tables.",
    whenToUse: [
      "Translating user requirements and domain nouns into clean relational schemas.",
    ],
    terminology: [
      { term: "Strong Entity", definition: "Entity with its own independent primary key." },
      { term: "Weak Entity", definition: "Entity whose existence and partial key depend on an identifying owner entity." },
      { term: "Multi-valued Attribute", definition: "Attribute holding multiple values for one entity instance—must move to a separate table." },
    ],
    relatedConcepts: ["ER Diagrams", "1NF", "Primary Keys"],
    generalSyntax: `-- Multi-valued attribute (e.g., student phone numbers) becomes a child table:
CREATE TABLE STUDENT_PHONES (
  student_id INT NOT NULL REFERENCES STUDENTS(student_id),
  phone_number VARCHAR(20) NOT NULL,
  PRIMARY KEY (student_id, phone_number)
);`,
    syntaxComponents: [
      {
        token: "PRIMARY KEY (student_id, phone_number)",
        required: true,
        explanation: "Allows one student to hold multiple phone numbers without repeating columns.",
      },
    ],
    universityTableIds: ["STUDENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Inspect entity attributes in STUDENTS",
        problemStatement:
          "Identify key, stored, and nullable attributes on the STUDENTS entity.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_id, student_name, age, marks, city
FROM STUDENTS
WHERE student_id = 106;`,
        queryExplanation:
          "student_id is the key attribute; student_name, age, city are required simple attributes; marks is optional/nullable.",
        expectedOutput: {
          columns: ["student_id", "student_name", "age", "marks", "city"],
          rows: [[106, "Nora Singh", 23, null, "Chennai"]],
        },
        outputExplanation: "Every attribute holds a single atomic value.",
      },
      {
        level: "Intermediate",
        title: "Compute a derived attribute dynamically instead of storing it",
        problemStatement:
          "Derive letter performance tier ('Distinction', 'Pass', 'Pending') from stored marks.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT student_name,
       marks,
       CASE
         WHEN marks IS NULL THEN 'Pending'
         WHEN marks >= 90 THEN 'Distinction'
         ELSE 'Pass'
       END AS performance_tier
FROM STUDENTS
ORDER BY student_id;`,
        queryExplanation:
          "Deriving performance_tier at query time ensures it can never go out of sync with marks.",
        expectedOutput: {
          columns: ["student_name", "marks", "performance_tier"],
          rows: [
            ["Aarav Nair", 92, "Distinction"],
            ["Maya Lin", 88, "Pass"],
            ["Rohan Patel", 76, "Pass"],
            ["Elena Cruz", 95, "Distinction"],
            ["Kabir Verma", 68, "Pass"],
            ["Nora Singh", null, "Pending"],
          ],
        },
        outputExplanation: "Derived attributes avoid redundant storage and stale updates.",
      },
    ],
    executionSteps: [
      "Classify domain nouns into strong vs weak entities.",
      "Split composite attributes if queried separately and extract multi-valued attributes into child tables.",
      "Compute derived attributes on read rather than duplicating them.",
    ],
    commonMistakes: [
      {
        title: "Storing multi-valued attributes in one comma-separated text column",
        incorrectSql: `INSERT INTO STUDENTS (..., phones) VALUES (..., '98111-1111, 98222-2222');`,
        whyItOccurs:
          "Breaks atomicity (1NF), prevents indexing individual numbers, and complicates updates.",
        correctedSql: `-- Move phones into a STUDENT_PHONES(student_id, phone_number) child table.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Identify which attribute of COURSES is the key attribute and which attributes are non-key attributes.",
        hint: "Check COURSES columns in the schema.",
        solutionSql: `-- Key attribute: course_id
-- Non-key attributes: course_name, credits, department_id (FK)`,
        solutionExplanation: "course_id uniquely identifies each course entity.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Design SQL tables for a WEAK entity COURSE_MODULES (module_no 1, 2, 3...) owned by COURSES.",
        hint: "Use composite PRIMARY KEY (course_id, module_no) with ON DELETE CASCADE.",
        solutionSql: `CREATE TABLE COURSE_MODULES (
  course_id VARCHAR(10) NOT NULL,
  module_no INT NOT NULL,
  module_title VARCHAR(80) NOT NULL,
  PRIMARY KEY (course_id, module_no),
  FOREIGN KEY (course_id) REFERENCES COURSES(course_id) ON DELETE CASCADE
);`,
        solutionExplanation: "module_no alone isn't unique globally, so it combines with owner PK course_id.",
      },
      {
        difficulty: "Challenge",
        prompt: "Write a query deriving each student's bonus-adjusted score (marks + 5 capped at 100) without storing a redundant column.",
        hint: "Use CASE WHEN marks + 5 > 100 THEN 100 ELSE marks + 5 END.",
        solutionSql: `SELECT student_name, marks,
       CASE
         WHEN marks IS NULL THEN NULL
         WHEN marks + 5 > 100 THEN 100
         ELSE marks + 5
       END AS capped_marks
FROM STUDENTS;`,
        solutionExplanation: "Computes Elena's 95 -> 100 cleanly while keeping Nora NULL.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-er-diagrams"],
    relatedTopicIds: ["ch-15-1nf", "ch-15-relationships"],
  },
  {
    topicId: "ch-15-relationships",
    title: "Relationships",
    simpleDefinition:
      "ER Relationships define how entities connect—characterized by Cardinality (1:1, 1:N, M:N) and Participation (Optional vs Mandatory).",
    analogy:
      "Every course MUST belong to 1 department (mandatory), whereas a department MIGHT have 0 or many students (optional participation on the student side).",
    whyItMatters:
      "Cardinality dictates where foreign keys live, while participation dictates whether those foreign keys are `NOT NULL` or nullable!",
    explanation:
      "Mapping ER relationships to SQL follows three exact rules:\n1. **1:1**: Place a `UNIQUE` Foreign Key on one side (the optional or dependent side).\n2. **1:N**: Place the Foreign Key on the `N` (many) side (`STUDENTS.department_id`), marked `NOT NULL` if participation is mandatory.\n3. **M:N**: Create a junction table holding Foreign Keys to both entities (`ENROLLMENTS(student_id, course_id, grade)`)—and notice that relationship attributes like `grade` naturally live on the junction table!",
    howItWorks:
      "Foreign-key placement + `NOT NULL` + `UNIQUE` + bridge tables encode every ER cardinality and participation constraint accurately in SQL DDL.",
    whenToUse: [
      "Converting any conceptual ER diagram into exact SQL `CREATE TABLE` schemas.",
    ],
    terminology: [
      {
        term: "Cardinality Ratio",
        definition: "Maximum number of relationship instances an entity can participate in (1:1, 1:N, M:N).",
      },
      {
        term: "Participation Constraint",
        definition: "Minimum participation: Total/Mandatory (at least 1 -> NOT NULL FK) vs Partial/Optional (0 allowed -> nullable FK).",
      },
    ],
    relatedConcepts: ["ER Diagrams", "Foreign Keys", "SQL Joins"],
    generalSyntax: `-- 1:1 -> FOREIGN KEY + UNIQUE
-- 1:N -> FOREIGN KEY on the N-side
-- M:N -> Junction table with 2 FKs`,
    syntaxComponents: [
      {
        token: "UNIQUE + FOREIGN KEY",
        required: false,
        explanation: "Restricts a relationship from 1:N down to 1:1.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "FACULTY", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Verify optional vs mandatory participation in FACULTY",
        problemStatement:
          "Observe mandatory department_id (NOT NULL) vs optional mentor_id (nullable) in FACULTY.",
        inputTables: ["FACULTY", "DEPARTMENTS"],
        sqlQuery: `SELECT f.faculty_name, f.department_id, f.mentor_id
FROM FACULTY AS f
ORDER BY f.faculty_id;`,
        queryExplanation:
          "Every faculty MUST belong to a department (mandatory), while mentor_id is optional (Dr. Meera Rao has NULL).",
        expectedOutput: {
          columns: ["faculty_name", "department_id", "mentor_id"],
          rows: [
            ["Dr. Meera Rao", 1, null],
            ["Prof. Arjun Sen", 1, 201],
            ["Dr. Clara Kim", 2, 201],
            ["Prof. Vikram Das", 3, 202],
          ],
        },
        outputExplanation: "Nullability directly mirrors ER optionality.",
      },
      {
        level: "Intermediate",
        title: "Inspect relationship attribute 'grade' on M:N bridge ENROLLMENTS",
        problemStatement:
          "Show why grade belongs on ENROLLMENTS rather than STUDENTS or COURSES.",
        inputTables: ["STUDENTS", "ENROLLMENTS", "COURSES"],
        sqlQuery: `SELECT s.student_name, c.course_id, e.grade
FROM ENROLLMENTS AS e
INNER JOIN STUDENTS AS s ON e.student_id = s.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id
WHERE s.student_id = 104;`,
        queryExplanation:
          "Elena (104) earned 'A' in CS101 and 'B' in DS105—the grade depends on BOTH student and course together.",
        expectedOutput: {
          columns: ["student_name", "course_id", "grade"],
          rows: [
            ["Elena Cruz", "CS101", "A"],
            ["Elena Cruz", "DS105", "B"],
          ],
        },
        outputExplanation: "Attributes of an M:N link always belong inside the junction table.",
      },
    ],
    executionSteps: [
      "Determine cardinality (1:1, 1:N, M:N) for each ER line.",
      "Determine whether participation is mandatory (NOT NULL) or optional (NULL).",
      "Generate FK columns or junction tables accordingly.",
    ],
    commonMistakes: [
      {
        title: "Putting the Foreign Key on the '1' side of a 1:N relationship",
        incorrectSql: `ALTER TABLE DEPARTMENTS ADD COLUMN student_id INT REFERENCES STUDENTS(student_id);`,
        whyItOccurs:
          "That limits a department to only ONE student unless you duplicate department rows!",
        correctedSql: `-- Place department_id FK on STUDENTS (the N/many side).`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Create a 1:1 STUDENT_PROFILES table where each student can have at most one profile.",
        hint: "Use student_id INT PRIMARY KEY REFERENCES STUDENTS(student_id) (or NOT NULL UNIQUE).",
        solutionSql: `CREATE TABLE STUDENT_PROFILES (
  student_id INT PRIMARY KEY REFERENCES STUDENTS(student_id),
  bio VARCHAR(250),
  github_handle VARCHAR(50) UNIQUE
);`,
        solutionExplanation: "Making student_id both PK and FK guarantees strict 1:1 cardinality.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Which table holds the Foreign Key for the 1:N relationship 'One Department offers Many Courses'?",
        hint: "Foreign keys sit on the N side.",
        solutionSql: `-- COURSES holds department_id INT NOT NULL REFERENCES DEPARTMENTS(department_id).`,
        solutionExplanation: "COURSES is the 'many' side, so department_id sits in COURSES.",
      },
      {
        difficulty: "Challenge",
        prompt: "Model a Ternary/M:N relationship where FACULTY teaches COURSES in SEMESTERS with a classroom attribute.",
        hint: "Create a TEACHING_ASSIGNMENTS junction table with composite PK (faculty_id, course_id, term).",
        solutionSql: `CREATE TABLE TEACHING_ASSIGNMENTS (
  faculty_id INT NOT NULL REFERENCES FACULTY(faculty_id),
  course_id VARCHAR(10) NOT NULL REFERENCES COURSES(course_id),
  term VARCHAR(12) NOT NULL,
  classroom VARCHAR(20) NOT NULL,
  PRIMARY KEY (faculty_id, course_id, term)
);`,
        solutionExplanation: "Encodes multi-way relationship keys and the classroom attribute cleanly.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-entities-attributes"],
    relatedTopicIds: ["ch-01-relationships", "ch-15-normalization"],
  },
  {
    topicId: "ch-15-functional-dependencies",
    title: "Functional Dependencies",
    simpleDefinition:
      "A Functional Dependency (`X -> Y`) means that knowing the value of attribute(s) `X` uniquely determines the value of attribute(s) `Y` in a table.",
    analogy:
      "Knowing a student's `student_id` (101) guarantees there is only one matching `student_name` ('Aarav Nair') and `department_id` (1) across the entire table.",
    whyItMatters:
      "Functional dependencies are the mathematical tool used to discover candidate keys and prove whether a schema is in 2NF, 3NF, or BCNF.",
    explanation:
      "We write `X -> Y` ('X functionally determines Y'). For example, in `STUDENTS`: `student_id -> student_name, department_id, age, marks, city`, AND if `department_id` were joined with `department_name` in one flat table, we would also have `department_id -> department_name` (a transitive dependency!). Notice that `city -> student_name` does NOT hold because two different students live in `'Bengaluru'`.",
    howItWorks:
      "Examine domain rules (not just sample rows): if two rows having identical `X` must ALWAYS share identical `Y`, then `X -> Y` holds. A **Full FD** means removing any attribute from composite `X` breaks the dependency; a **Partial FD** depends on only part of a composite key.",
    whenToUse: [
      "Auditing a table before normalization to spot partial (`2NF`) and transitive (`3NF`) dependencies.",
      "Deriving all candidate keys using attribute closure (`X+`).",
    ],
    terminology: [
      { term: "Determinant (X)", definition: "Left-hand attribute(s) in X -> Y that determine Y." },
      { term: "Trivial FD", definition: "Dependency X -> Y where Y is already a subset of X (always holds)." },
      { term: "Transitive FD", definition: "When X -> Y and Y -> Z (where Y is not a key), causing X -> Z transitively." },
    ],
    relatedConcepts: ["Normalization", "2NF", "3NF", "BCNF"],
    generalSyntax: `-- Functional Dependencies in our University domain:
-- student_id -> student_name, department_id, age, marks, city
-- department_id -> department_name, building
-- (student_id, course_id) -> grade`,
    syntaxComponents: [
      {
        token: "X -> Y",
        required: true,
        explanation: "Every identical X value in the relation maps to a single identical Y value.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Verify whether city -> student_name holds in STUDENTS",
        problemStatement:
          "Test empirically whether city functionally determines student_name.",
        inputTables: ["STUDENTS"],
        sqlQuery: `SELECT city, COUNT(DISTINCT student_name) AS distinct_names
FROM STUDENTS
GROUP BY city
HAVING COUNT(DISTINCT student_name) > 1;`,
        queryExplanation:
          "If any single city maps to > 1 student_name, city -> student_name is FALSE.",
        expectedOutput: {
          columns: ["city", "distinct_names"],
          rows: [["Bengaluru", 2]],
        },
        outputExplanation:
          "Bengaluru maps to both Aarav Nair and Elena Cruz, disproving city -> student_name.",
      },
      {
        level: "Intermediate",
        title: "Verify composite dependency (student_id, course_id) -> grade",
        problemStatement:
          "Check if knowing both student_id and course_id uniquely determines grade in ENROLLMENTS.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `SELECT student_id, course_id, COUNT(DISTINCT grade) AS grades_count
FROM ENROLLMENTS
GROUP BY student_id, course_id
HAVING COUNT(DISTINCT grade) > 1;`,
        queryExplanation: "Returns 0 rows if every (student_id, course_id) has at most one grade.",
        expectedOutput: {
          columns: ["student_id", "course_id", "grades_count"],
          rows: [],
          note: "0 violating pairs found: (student_id, course_id) -> grade holds.",
        },
        outputExplanation: "Confirms the composite key functionally determines grade.",
      },
    ],
    executionSteps: [
      "Identify domain business rules (which attributes uniquely determine others).",
      "Group by candidate determinant X and test COUNT(DISTINCT Y) > 1.",
      "Classify non-key determinants to guide 2NF/3NF/BCNF decomposition.",
    ],
    commonMistakes: [
      {
        title: "Concluding an FD holds permanently just because a small 6-row sample has no duplicates",
        incorrectSql: `-- Seeing 6 distinct marks values and claiming marks -> student_name`,
        whyItOccurs:
          "Functional dependencies are semantic rules about all possible valid states—two students can easily earn the same mark!",
        correctedSql: `-- Base FDs on business invariants (e.g., student_id -> student_name), and use SQL only to disprove invalid FDs.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Does department_id -> building hold in DEPARTMENTS? Write a SQL check.",
        hint: "Group by department_id and check COUNT(DISTINCT building) > 1.",
        solutionSql: `SELECT department_id, COUNT(DISTINCT building) AS buildings
FROM DEPARTMENTS
GROUP BY department_id
HAVING COUNT(DISTINCT building) > 1;`,
        solutionExplanation: "Returns 0 rows; department_id uniquely determines building.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write a SQL query proving age -> department_id does NOT hold in STUDENTS.",
        hint: "Group by age and check HAVING COUNT(DISTINCT department_id) > 1.",
        solutionSql: `SELECT age, COUNT(DISTINCT department_id) AS depts
FROM STUDENTS
GROUP BY age
HAVING COUNT(DISTINCT department_id) > 1;`,
        solutionExplanation: "Age 20 appears in depts 1 and 2; age 21 appears in depts 2 and 3.",
      },
      {
        difficulty: "Challenge",
        prompt: "Explain why storing building inside STUDENTS alongside department_id creates a transitive dependency.",
        hint: "Trace student_id -> department_id -> building.",
        solutionSql: `-- student_id -> department_id (PK -> FK)
-- department_id -> building (non-key -> non-key)
-- Therefore student_id -> building is a transitive dependency!`,
        solutionExplanation: "This transitive dependency is precisely why DEPARTMENTS is kept as a separate 3NF table.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-relationships"],
    relatedTopicIds: ["ch-15-normalization", "ch-15-2nf", "ch-15-3nf"],
  },
  {
    topicId: "ch-15-normalization",
    title: "Normalization",
    simpleDefinition:
      "Normalization is the systematic process of structuring relational tables to eliminate redundant data and prevent insertion, update, and deletion anomalies.",
    analogy:
      "Instead of writing a department's full name and building address on every single student form, write them once on a Department card and link by ID.",
    whyItMatters:
      "Unnormalized tables waste space, go out of sync when one copy is edited without the others, and lose unrelated facts when rows are deleted.",
    explanation:
      "When unrelated facts live in one bloated table (e.g., mixing Student, Department, and Course info into one sheet), three classic anomalies occur:\n1. **Insertion Anomaly**: You cannot add a new department like Mathematics until at least one student enrolls in it.\n2. **Update Anomaly**: Moving Computer Science from 'Turing Hall' to 'Ada Hall' requires updating 3+ student rows; missing one corrupts the truth.\n3. **Deletion Anomaly**: Deleting the last Electronics student (Kabir) accidentally erases all record that the Electronics department exists in Maxwell Block!\nNormalization progresses through **1NF -> 2NF -> 3NF -> BCNF** using lossless-join, dependency-preserving decompositions.",
    howItWorks:
      "Progressively decompose tables based on functional dependencies so every table represents one clean entity/fact (`the key, the whole key, and nothing but the key`).",
    whenToUse: [
      "Designing OLTP operational schemas where data integrity and clean updates are paramount.",
    ],
    terminology: [
      { term: "Update Anomaly", definition: "Inconsistency caused when redundant copies of a fact are updated partially." },
      { term: "Insertion Anomaly", definition: "Inability to record one valid fact because an unrelated entity does not exist yet." },
      { term: "Deletion Anomaly", definition: "Unintended loss of valuable facts when deleting a record." },
    ],
    relatedConcepts: ["1NF", "2NF", "3NF", "BCNF"],
    generalSyntax: `-- Lossless decomposition principle:
-- Unnormalized Flat Table  ==>  DEPARTMENTS + STUDENTS + COURSES + ENROLLMENTS
-- Recombine cleanly anytime via INNER JOIN / LEFT JOIN`,
    syntaxComponents: [
      {
        token: "Lossless Join",
        required: true,
        explanation: "Joining decomposed tables back on keys recovers the exact original rows without spurious extras.",
      },
    ],
    universityTableIds: ["DEPARTMENTS", "STUDENTS", "COURSES", "ENROLLMENTS"],
    workedExamples: [
      {
        level: "Simple",
        title: "Why Mathematics survives without students (No Insertion/Deletion Anomaly)",
        problemStatement:
          "Confirm DEPARTMENTS stores Mathematics even though 0 students belong to it.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `SELECT d.department_id, d.department_name, d.building,
       COUNT(s.student_id) AS students
FROM DEPARTMENTS AS d
LEFT JOIN STUDENTS AS s ON d.department_id = s.department_id
GROUP BY d.department_id, d.department_name, d.building
ORDER BY d.department_id;`,
        queryExplanation:
          "Because DEPARTMENTS is normalized into its own table, Mathematics exists independently of STUDENTS.",
        expectedOutput: {
          columns: ["department_id", "department_name", "building", "students"],
          rows: [
            [1, "Computer Science", "Turing Hall", 3],
            [2, "Data Science", "Lovelace Wing", 2],
            [3, "Electronics", "Maxwell Block", 1],
            [4, "Mathematics", "Euler Center", 0],
          ],
        },
        outputExplanation: "Zero insertion or deletion anomalies occur.",
      },
      {
        level: "Intermediate",
        title: "Single-point update for department building",
        problemStatement:
          "Rename 'Turing Hall' once in DEPARTMENTS so all 3 Computer Science students reflect it automatically.",
        inputTables: ["DEPARTMENTS", "STUDENTS"],
        sqlQuery: `UPDATE DEPARTMENTS
SET building = 'Ada Hall'
WHERE department_id = 1;`,
        queryExplanation: "Modifies 1 row instead of hunting down every student and faculty row.",
        expectedOutput: {
          columns: ["department_id", "department_name", "building"],
          rows: [[1, "Computer Science", "Ada Hall"]],
        },
        outputExplanation: "Eliminates update anomalies completely.",
      },
    ],
    executionSteps: [
      "Audit table for repeating groups (fix -> 1NF).",
      "Remove partial dependencies on composite keys (fix -> 2NF).",
      "Remove transitive non-key dependencies (fix -> 3NF).",
      "Ensure every determinant is a superkey (fix -> BCNF).",
    ],
    commonMistakes: [
      {
        title: "Over-normalizing vs keeping practical joins",
        incorrectSql: `-- Splitting a 1:1 attribute like student_name into its own separate table unnecessarily`,
        whyItOccurs:
          "3NF/BCNF is usually the sweet spot for OLTP systems; splitting attributes that depend directly on the PK adds needless joins.",
        correctedSql: `-- Keep all attributes depending solely on the whole key together inside one table.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Identify which anomaly occurs if deleting Kabir Verma (105) erases the fact that Electronics is in Maxwell Block.",
        hint: "Deleting one entity loses unrelated information.",
        solutionSql: `-- Answer: Deletion Anomaly.
-- Fixed by keeping DEPARTMENTS separate from STUDENTS.`,
        solutionExplanation: "Normalized tables protect independent entity facts from deletion cascades.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Reconstruct a denormalized report view from our normalized tables using INNER JOINs without storing duplicate data.",
        hint: "Join STUDENTS, DEPARTMENTS, ENROLLMENTS, and COURSES.",
        solutionSql: `SELECT s.student_id, s.student_name, d.department_name, c.course_id, e.grade
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id
INNER JOIN ENROLLMENTS AS e ON s.student_id = e.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id;`,
        solutionExplanation: "Lossless joins recover full reporting views dynamically.",
      },
      {
        difficulty: "Challenge",
        prompt: "Which single phrase summarizes 1NF, 2NF, and 3NF together?",
        hint: "Think about the key, the whole key, and nothing but the key.",
        solutionSql: `-- Every non-key attribute must provide a fact about:
-- 1) the key (1NF),
-- 2) the whole key (2NF),
-- 3) and nothing but the key (3NF/BCNF).`,
        solutionExplanation: "Classic relational design rule by William Kent.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-functional-dependencies"],
    relatedTopicIds: ["ch-15-1nf", "ch-15-2nf", "ch-15-3nf", "ch-15-bcnf"],
  },
  {
    topicId: "ch-15-1nf",
    title: "1NF",
    simpleDefinition:
      "First Normal Form (1NF) requires that every column contains only atomic (indivisible) single values—with no comma-separated lists or repeating column groups.",
    analogy:
      "One box, one value: never squeeze two course IDs `'CS101, CS204'` into a single cell or create `course_1, course_2, course_3` columns.",
    whyItMatters:
      "Relational SQL operations (`JOIN`, `WHERE =`, `GROUP BY`, `COUNT`) break down when multiple values are packed into one cell.",
    explanation:
      "A table is in **1NF** when: (1) every cell holds a single atomic value from the column's domain, (2) there are no repeating groups of columns (`course1, course2`), (3) each row is uniquely identifiable via a Primary Key, and (4) column order / row order carry no hidden meaning. To fix an unnormalized table, split multi-valued lists into separate rows (or a separate child table).",
    howItWorks:
      "Flatten repeating/list values so each `(student_id, course_id)` pair occupies its own clean row inside `ENROLLMENTS`.",
    whenToUse: [
      "Always—1NF is the baseline requirement of every relational database table.",
    ],
    terminology: [
      { term: "Atomicity (1NF)", definition: "Property that each table cell stores a single indivisible value, never a list or set." },
      { term: "Repeating Group", definition: "Multiple columns storing copies of the same kind of attribute (phone1, phone2)." },
    ],
    relatedConcepts: ["Normalization", "2NF", "Entities and Attributes"],
    generalSyntax: `-- Unnormalized (violates 1NF):
-- STUDENTS_UNNORM(student_id, student_name, courses='CS101, CS204')
-- 1NF Decomposition:
-- STUDENTS(student_id PK, student_name, ...)
-- ENROLLMENTS(enrollment_id PK, student_id FK, course_id FK, grade)`,
    syntaxComponents: [
      {
        token: "Atomic Cells",
        required: true,
        explanation: "Exactly one value per (row, column) intersection.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES", "ENROLLMENTS"],
    supplementaryTables: [
      {
        name: "UNNORM_REGISTRATIONS (Violates 1NF)",
        description: "Example of comma-separated multi-valued courses breaking 1NF.",
        columns: [
          { name: "student_id", dataType: "INT", key: "PK" },
          { name: "student_name", dataType: "VARCHAR(60)" },
          { name: "enrolled_courses", dataType: "VARCHAR(100)" },
        ],
        rows: [
          [101, "Aarav Nair", "CS101, CS204"],
          [102, "Maya Lin", "DS105"],
          [104, "Elena Cruz", "CS101, DS105"],
        ],
      },
    ],
    workedExamples: [
      {
        level: "Simple",
        title: "Why 1NF enables accurate counting and joins",
        problemStatement:
          "Compare counting enrolled courses cleanly in normalized ENROLLMENTS vs failing on comma-separated strings.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `SELECT student_id, COUNT(*) AS course_count
FROM ENROLLMENTS
GROUP BY student_id
ORDER BY student_id;`,
        queryExplanation:
          "Because ENROLLMENTS stores one atomic course_id per row (1NF), COUNT(*) and JOIN work effortlessly.",
        expectedOutput: {
          columns: ["student_id", "course_count"],
          rows: [
            [101, 2],
            [102, 1],
            [103, 1],
            [104, 2],
          ],
        },
        outputExplanation: "Returns exact per-student enrollment counts.",
      },
      {
        level: "Intermediate",
        title: "Join atomic ENROLLMENTS rows directly to COURSES",
        problemStatement: "Query full course names for Aarav Nair (101).",
        inputTables: ["ENROLLMENTS", "COURSES"],
        sqlQuery: `SELECT e.student_id, c.course_id, c.course_name
FROM ENROLLMENTS AS e
INNER JOIN COURSES AS c ON e.course_id = c.course_id
WHERE e.student_id = 101;`,
        queryExplanation: "A foreign key join is impossible on 'CS101, CS204', but trivial in 1NF.",
        expectedOutput: {
          columns: ["student_id", "course_id", "course_name"],
          rows: [
            [101, "CS101", "Database Systems"],
            [101, "CS204", "Query Optimization"],
          ],
        },
        outputExplanation: "Each atomic course_id resolves cleanly to COURSES.",
      },
    ],
    executionSteps: [
      "Inspect every column for comma-separated lists, JSON arrays used as relational keys, or col_1/col_2 suffixes.",
      "Move multi-valued attributes into a separate child table with one row per value.",
      "Assign a valid Primary Key to every table.",
    ],
    commonMistakes: [
      {
        title: "Fixing comma lists by adding course_1, course_2, course_3 columns",
        incorrectSql: `CREATE TABLE STUDENT_COURSES (student_id INT PRIMARY KEY, course_1 VARCHAR(10), course_2 VARCHAR(10));`,
        whyItOccurs:
          "Repeating column groups still violate 1NF and break as soon as a student takes a 3rd course.",
        correctedSql: `CREATE TABLE ENROLLMENTS (
  enrollment_id INT PRIMARY KEY,
  student_id INT NOT NULL REFERENCES STUDENTS(student_id),
  course_id VARCHAR(10) NOT NULL REFERENCES COURSES(course_id)
);`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "Convert UNNORM_REGISTRATIONS into 1NF rows for student 104 (Elena Cruz).",
        hint: "Split 'CS101, DS105' into two atomic rows.",
        solutionSql: `-- Row 1: (104, 'Elena Cruz', 'CS101')
-- Row 2: (104, 'Elena Cruz', 'DS105')`,
        solutionExplanation: "Each cell now holds a single atomic course code.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Write DDL for a 1NF STUDENT_SKILLS table allowing each student to record any number of technical skills.",
        hint: "Use composite PRIMARY KEY (student_id, skill_name).",
        solutionSql: `CREATE TABLE STUDENT_SKILLS (
  student_id INT NOT NULL REFERENCES STUDENTS(student_id),
  skill_name VARCHAR(40) NOT NULL,
  PRIMARY KEY (student_id, skill_name)
);`,
        solutionExplanation: "Stores one atomic skill per row without fixed limits.",
      },
      {
        difficulty: "Challenge",
        prompt: "Why does splitting 'CS101, CS204' into two rows inside a combined table `(student_id, student_name, course_id)` achieve 1NF yet immediately motivate 2NF?",
        hint: "Look at whether student_name depends on course_id too or only on student_id.",
        solutionSql: `-- Key is (student_id, course_id), yet student_name depends ONLY on student_id (a partial dependency!).`,
        solutionExplanation: "Resolving 1NF repeating lists reveals partial dependencies that 2NF fixes next.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-normalization"],
    relatedTopicIds: ["ch-15-2nf", "ch-15-entities-attributes"],
  },
  {
    topicId: "ch-15-2nf",
    title: "2NF",
    simpleDefinition:
      "Second Normal Form (2NF) requires that the table is in 1NF AND every non-key column depends on the ENTIRE primary key—not just part of a composite primary key.",
    analogy:
      "In an enrollment sheet keyed by `(student_id, course_id)`, storing `student_name` repeats the student's name on every course row even though `student_name` depends only on `student_id`.",
    whyItMatters:
      "Partial dependencies duplicate entity facts across composite-key rows, creating update and deletion anomalies.",
    explanation:
      "A table with a **single-column Primary Key** that is already in 1NF is automatically in 2NF! 2NF violations only arise when a table has a **composite Primary Key** `(A, B)` and a non-key attribute `C` depends solely on `A` (`A -> C`) or solely on `B` (`B -> C`). Fix 2NF by moving `C` out into a table keyed solely by `A` (or `B`).",
    howItWorks:
      "Identify composite candidate keys; check every non-key attribute; move any attribute depending on a strict subset of a candidate key into its own table.",
    whenToUse: [
      "Whenever designing junction/bridge tables with composite keys like `(student_id, course_id)`.",
    ],
    terminology: [
      {
        term: "Partial Dependency",
        definition: "Non-key attribute depending on only a proper subset of a composite candidate key.",
      },
    ],
    relatedConcepts: ["1NF", "3NF", "Functional Dependencies"],
    generalSyntax: `-- 2NF Violation (PK = (student_id, course_id)):
-- ENROLL_RAW(student_id, course_id, student_name, course_name, grade)
--   student_id -> student_name  (PARTIAL!)
--   course_id  -> course_name   (PARTIAL!)
-- 2NF Decomposition:
-- STUDENTS(student_id PK, student_name)
-- COURSES(course_id PK, course_name)
-- ENROLLMENTS(enrollment_id PK, student_id, course_id, grade)`,
    syntaxComponents: [
      {
        token: "Full Functional Dependency",
        required: true,
        explanation: "Every non-key attribute requires ALL parts of the composite key to determine it.",
      },
    ],
    universityTableIds: ["STUDENTS", "COURSES", "ENROLLMENTS"],
    supplementaryTables: [
      {
        name: "ENROLL_2NF_VIOLATION",
        description: "Composite PK (student_id, course_id) storing redundant student_name and course_name.",
        columns: [
          { name: "student_id", dataType: "INT", key: "PK" },
          { name: "course_id", dataType: "VARCHAR(10)", key: "PK" },
          { name: "student_name", dataType: "VARCHAR(60)" },
          { name: "course_name", dataType: "VARCHAR(80)" },
          { name: "grade", dataType: "VARCHAR(2)" },
        ],
        rows: [
          [101, "CS101", "Aarav Nair", "Database Systems", "A"],
          [101, "CS204", "Aarav Nair", "Query Optimization", "A"],
          [104, "CS101", "Elena Cruz", "Database Systems", "A"],
        ],
      },
    ],
    workedExamples: [
      {
        level: "Simple",
        title: "Contrast 2NF-violating table with our normalized University schema",
        problemStatement:
          "Reproduce the clean 2NF view by joining STUDENTS, COURSES, and ENROLLMENTS.",
        inputTables: ["STUDENTS", "COURSES", "ENROLLMENTS"],
        sqlQuery: `SELECT e.student_id, e.course_id, s.student_name, c.course_name, e.grade
FROM ENROLLMENTS AS e
INNER JOIN STUDENTS AS s ON e.student_id = s.student_id
INNER JOIN COURSES AS c ON e.course_id = c.course_id
WHERE e.student_id = 101;`,
        queryExplanation:
          "student_name lives once in STUDENTS, course_name lives once in COURSES, and grade (which depends on BOTH student_id and course_id) lives in ENROLLMENTS.",
        expectedOutput: {
          columns: ["student_id", "course_id", "student_name", "course_name", "grade"],
          rows: [
            [101, "CS101", "Aarav Nair", "Database Systems", "A"],
            [101, "CS204", "Aarav Nair", "Query Optimization", "A"],
          ],
        },
        outputExplanation: "Zero redundant name copies stored on disk; joins reassemble everything.",
      },
      {
        level: "Intermediate",
        title: "Verify grade fully depends on (student_id, course_id)",
        problemStatement:
          "Show that neither student_id alone nor course_id alone determines grade.",
        inputTables: ["ENROLLMENTS"],
        sqlQuery: `SELECT student_id, COUNT(DISTINCT grade) AS distinct_grades
FROM ENROLLMENTS
GROUP BY student_id
HAVING COUNT(DISTINCT grade) > 1;`,
        queryExplanation:
          "Elena (104) has both 'A' and 'B', proving student_id alone cannot determine grade.",
        expectedOutput: {
          columns: ["student_id", "distinct_grades"],
          rows: [[104, 2]],
        },
        outputExplanation: "Confirms grade belongs inside ENROLLMENTS (2NF compliant).",
      },
    ],
    executionSteps: [
      "Confirm table is already in 1NF.",
      "Inspect all composite candidate keys.",
      "Move attributes depending on only part of a composite key to separate tables.",
    ],
    commonMistakes: [
      {
        title: "Thinking adding a surrogate ID (enrollment_id) alone solves poor design",
        incorrectSql: `CREATE TABLE BAD_ENROLL (enrollment_id INT PRIMARY KEY, student_id INT, course_id VARCHAR(10), student_name VARCHAR(60));`,
        whyItOccurs:
          "Even with a single surrogate PK, (student_id, course_id) is still a candidate key and storing student_name alongside it still causes 2NF/3NF redundancy!",
        correctedSql: `-- Keep student_name ONLY in STUDENTS and reference student_id from ENROLLMENTS.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "If a table has a single-column primary key and no other candidate keys, can it violate 2NF?",
        hint: "Can a 1-column key have a proper subset?",
        solutionSql: `-- Answer: No! A single-column key cannot have partial dependencies (assuming no other composite candidate keys).`,
        solutionExplanation: "Partial dependencies require a composite key of 2+ attributes.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Decompose ORDER_ITEMS(order_id, product_id, product_title, unit_price, quantity) into 2NF.",
        hint: "Which attributes depend only on product_id?",
        solutionSql: `CREATE TABLE PRODUCTS (
  product_id INT PRIMARY KEY,
  product_title VARCHAR(80) NOT NULL,
  unit_price DECIMAL(8, 2) NOT NULL
);

CREATE TABLE ORDER_ITEMS (
  order_id INT NOT NULL,
  product_id INT NOT NULL REFERENCES PRODUCTS(product_id),
  quantity INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);`,
        solutionExplanation: "Moves product_title and unit_price to PRODUCTS, leaving quantity in ORDER_ITEMS.",
      },
      {
        difficulty: "Challenge",
        prompt: "Check whether (course_id -> credits) would be a partial dependency if credits were stored inside ENROLLMENTS.",
        hint: "Analyze (student_id, course_id) -> credits.",
        solutionSql: `-- Yes: credits depends solely on course_id, not on student_id, so credits belongs in COURSES, not ENROLLMENTS.`,
        solutionExplanation: "Our University schema already places credits in COURSES for exact 2NF compliance.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-1nf"],
    relatedTopicIds: ["ch-15-3nf", "ch-15-functional-dependencies"],
  },
  {
    topicId: "ch-15-3nf",
    title: "3NF",
    simpleDefinition:
      "Third Normal Form (3NF) requires that the table is in 2NF AND contains NO transitive dependencies—no non-key column may determine another non-key column.",
    analogy:
      "In `STUDENTS`, `student_id` determines `department_id`, and `department_id` determines `building` ('Turing Hall'). Keeping `building` inside `STUDENTS` creates a chain; moving `building` to `DEPARTMENTS` breaks the chain.",
    whyItMatters:
      "Eliminates update, insertion, and deletion anomalies caused by indirect (`A -> B -> C`) dependencies.",
    explanation:
      "A relation is in **3NF** when every non-key attribute depends directly on a candidate key—not indirectly through another non-key attribute (`PK -> non_key_1 -> non_key_2`). Formally: for every non-trivial functional dependency `X -> Y`, either `X` is a superkey OR `Y` is a prime attribute (part of some candidate key). Most production OLTP databases aim for 3NF.",
    howItWorks:
      "Whenever `non_key_1 -> non_key_2` holds, extract `(non_key_1 PK, non_key_2)` into its own parent table and retain `non_key_1` as a Foreign Key in the original table.",
    whenToUse: [
      "Standard target normal form for clean transactional application databases.",
    ],
    terminology: [
      {
        term: "Transitive Dependency",
        definition: "Chain X -> Y -> Z where X is the key and Y, Z are non-key attributes.",
      },
      {
        term: "Prime Attribute",
        definition: "An attribute belonging to at least one candidate key of the table.",
      },
    ],
    relatedConcepts: ["2NF", "BCNF", "Functional Dependencies"],
    generalSyntax: `-- 3NF Violation in STUDENTS:
-- student_id -> department_id -> building
-- 3NF Fix (our actual University schema):
-- STUDENTS(student_id PK, student_name, department_id FK, age, marks, city)
-- DEPARTMENTS(department_id PK, department_name, building)`,
    syntaxComponents: [
      {
        token: "No Non-Key -> Non-Key",
        required: true,
        explanation: "Every non-key attribute depends directly on a key, never via another non-key.",
      },
    ],
    universityTableIds: ["STUDENTS", "DEPARTMENTS"],
    supplementaryTables: [
      {
        name: "STUDENTS_3NF_VIOLATION",
        description: "Flat student table storing redundant department_name and building.",
        columns: [
          { name: "student_id", dataType: "INT", key: "PK" },
          { name: "student_name", dataType: "VARCHAR(60)" },
          { name: "department_id", dataType: "INT" },
          { name: "department_name", dataType: "VARCHAR(50)" },
          { name: "building", dataType: "VARCHAR(30)" },
        ],
        rows: [
          [101, "Aarav Nair", 1, "Computer Science", "Turing Hall"],
          [103, "Rohan Patel", 1, "Computer Science", "Turing Hall"],
          [106, "Nora Singh", 1, "Computer Science", "Turing Hall"],
        ],
      },
    ],
    workedExamples: [
      {
        level: "Simple",
        title: "Verify 3NF decomposition in STUDENTS and DEPARTMENTS",
        problemStatement:
          "Join STUDENTS and DEPARTMENTS to retrieve buildings without storing redundant transitive columns.",
        inputTables: ["STUDENTS", "DEPARTMENTS"],
        sqlQuery: `SELECT s.student_id, s.student_name, d.department_name, d.building
FROM STUDENTS AS s
INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id
WHERE s.department_id = 1;`,
        queryExplanation:
          "Turing Hall is stored once in DEPARTMENTS and joined cleanly onto Computer Science students.",
        expectedOutput: {
          columns: ["student_id", "student_name", "department_name", "building"],
          rows: [
            [101, "Aarav Nair", "Computer Science", "Turing Hall"],
            [103, "Rohan Patel", "Computer Science", "Turing Hall"],
            [106, "Nora Singh", "Computer Science", "Turing Hall"],
          ],
        },
        outputExplanation: "Zero duplicated building names in STUDENTS.",
      },
      {
        level: "Intermediate",
        title: "Audit whether city -> state would violate 3NF if state were added to STUDENTS",
        problemStatement:
          "Understand why adding a state column alongside city in STUDENTS would break 3NF.",
        inputTables: ["STUDENTS"],
        sqlQuery: `-- Because city -> state (e.g., Bengaluru -> Karnataka),
-- storing both city and state inside STUDENTS creates student_id -> city -> state!
SELECT DISTINCT city FROM STUDENTS ORDER BY city;`,
        queryExplanation: "Extracting CITIES(city PK, state) restores 3NF.",
        expectedOutput: {
          columns: ["city"],
          rows: [["Ahmedabad"], ["Bengaluru"], ["Chennai"], ["Delhi"], ["Mumbai"]],
        },
        outputExplanation: "Each unique city maps cleanly once in a CITIES lookup table.",
      },
    ],
    executionSteps: [
      "Verify table is already in 2NF.",
      "Inspect non-key columns for any dependency Y -> Z.",
      "Extract (Y PK, Z) into a separate parent table linked by FK Y.",
    ],
    commonMistakes: [
      {
        title: "Assuming 2NF guarantees 3NF",
        incorrectSql: `CREATE TABLE EMPLOYEES (emp_id INT PRIMARY KEY, dept_id INT, dept_location VARCHAR(50));`,
        whyItOccurs:
          "Single-column PK guarantees 2NF, yet dept_id -> dept_location still violates 3NF!",
        correctedSql: `-- Split DEPARTMENTS(dept_id PK, dept_location) from EMPLOYEES(emp_id PK, dept_id FK).`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "In STUDENTS(student_id, student_name, department_id, age, marks, city), are there any transitive dependencies among the current columns?",
        hint: "Check whether any non-key column determines another non-key column.",
        solutionSql: `-- Answer: No! None of department_id, age, marks, city, student_name determine one another—so STUDENTS is already in 3NF.`,
        solutionExplanation: "All non-key attributes depend directly and solely on student_id.",
      },
      {
        difficulty: "Intermediate",
        prompt: "Decompose BOOK_LOANS(loan_id PK, student_id, isbn, book_title, author_name) into 3NF.",
        hint: "isbn -> book_title, author_name is a transitive dependency.",
        solutionSql: `CREATE TABLE BOOKS (
  isbn VARCHAR(20) PRIMARY KEY,
  book_title VARCHAR(100) NOT NULL,
  author_name VARCHAR(80) NOT NULL
);

CREATE TABLE BOOK_LOANS (
  loan_id INT PRIMARY KEY,
  student_id INT NOT NULL REFERENCES STUDENTS(student_id),
  isbn VARCHAR(20) NOT NULL REFERENCES BOOKS(isbn)
);`,
        solutionExplanation: "Removes isbn -> book_title, author_name into BOOKS.",
      },
      {
        difficulty: "Challenge",
        prompt: "Give an example where a table is in 3NF yet still NOT in BCNF.",
        hint: "Think of two overlapping composite candidate keys where a non-prime or prime determinant isn't a superkey.",
        solutionSql: `-- Example: ADVISOR_ASSIGNMENTS(student_id, subject, faculty_id)
-- Where (student_id, subject) -> faculty_id AND faculty_id -> subject (each faculty teaches 1 subject):
-- faculty_id determines prime attribute 'subject' (so 3NF allows it), yet faculty_id is NOT a superkey (violates BCNF)!`,
        solutionExplanation: "Motivates the final step to BCNF.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-2nf"],
    relatedTopicIds: ["ch-15-bcnf", "ch-15-functional-dependencies"],
  },
  {
    topicId: "ch-15-bcnf",
    title: "BCNF",
    simpleDefinition:
      "Boyce-Codd Normal Form (BCNF) is a stricter version of 3NF requiring that for EVERY non-trivial functional dependency `X -> Y`, the determinant `X` MUST be a superkey.",
    analogy:
      "Every single rule in the table must be anchored by a full key—even if the target attribute happens to be part of another candidate key.",
    whyItMatters:
      "Catches rare edge-case anomalies in tables with multiple overlapping composite candidate keys where 3NF still permits redundancy.",
    explanation:
      "3NF allows `X -> Y` when `X` is NOT a superkey as long as `Y` is a prime attribute (part of some candidate key). **BCNF** removes that exception completely: **every non-trivial determinant `X` must be a superkey** (`X` uniquely identifies the entire row). Most 3NF tables are already in BCNF; BCNF violations appear specifically when a table has overlapping composite candidate keys (for example, `(student_id, subject) -> faculty_id` alongside `faculty_id -> subject`).",
    howItWorks:
      "Find any non-trivial `X -> Y` where `X` is not a superkey; decompose the table into `(X, Y)` (with `X` as PK) and `(R - Y)` (keeping `X` as FK).",
    whenToUse: [
      "Auditing schemas with overlapping composite candidate keys to eliminate subtle redundancy.",
    ],
    terminology: [
      {
        term: "Superkey",
        definition: "Any column set that uniquely determines all columns of a table.",
      },
      {
        term: "BCNF Condition",
        definition: "For every non-trivial FD X -> Y, X is a superkey of the relation.",
      },
    ],
    relatedConcepts: ["3NF", "Functional Dependencies", "Normalization"],
    generalSyntax: `-- BCNF Violation:
-- ADVISING(student_id, subject, faculty_id)
--   Candidate Keys: (student_id, subject) and (student_id, faculty_id)
--   FD: faculty_id -> subject  (faculty_id is NOT a superkey!)
-- BCNF Decomposition:
-- FACULTY_SUBJECT(faculty_id PK, subject)
-- STUDENT_ADVISOR(student_id, faculty_id, PRIMARY KEY(student_id, faculty_id))`,
    syntaxComponents: [
      {
        token: "Every Determinant = Superkey",
        required: true,
        explanation: "Strict rule eliminating prime-attribute exceptions allowed by 3NF.",
      },
    ],
    universityTableIds: ["FACULTY", "STUDENTS"],
    supplementaryTables: [
      {
        name: "ADVISING_3NF_NOT_BCNF",
        description: "In 3NF, yet violates BCNF because faculty_id -> subject repeats ('Database Systems') even though faculty_id is not a superkey.",
        columns: [
          { name: "student_id", dataType: "INT", key: "PK" },
          { name: "subject", dataType: "VARCHAR(40)", key: "PK" },
          { name: "faculty_id", dataType: "INT" },
        ],
        rows: [
          [101, "Databases", 201],
          [103, "Databases", 201],
          [102, "Data Mining", 203],
        ],
      },
    ],
    workedExamples: [
      {
        level: "Simple",
        title: "Decompose ADVISING into BCNF tables",
        problemStatement:
          "Eliminate the repeated (201 -> 'Databases') redundancy by decomposing into BCNF.",
        inputTables: ["ADVISING_3NF_NOT_BCNF"],
        sqlQuery: `CREATE TABLE FACULTY_SUBJECTS (
  faculty_id INT PRIMARY KEY,
  subject VARCHAR(40) NOT NULL
);

CREATE TABLE STUDENT_ADVISORS (
  student_id INT NOT NULL,
  faculty_id INT NOT NULL REFERENCES FACULTY_SUBJECTS(faculty_id),
  PRIMARY KEY (student_id, faculty_id)
);

SELECT sa.student_id, fs.subject, sa.faculty_id
FROM STUDENT_ADVISORS AS sa
INNER JOIN FACULTY_SUBJECTS AS fs ON sa.faculty_id = fs.faculty_id;`,
        queryExplanation:
          "Now faculty_id is the PK of FACULTY_SUBJECTS (superkey!), and (student_id, faculty_id) is the PK of STUDENT_ADVISORS.",
        expectedOutput: {
          columns: ["student_id", "subject", "faculty_id"],
          rows: [
            [101, "Databases", 201],
            [103, "Databases", 201],
            [102, "Data Mining", 203],
          ],
        },
        outputExplanation: "Every determinant in both tables is a superkey—pure BCNF.",
      },
      {
        level: "Intermediate",
        title: "Verify our University tables already satisfy BCNF",
        problemStatement:
          "Confirm whether DEPARTMENTS, STUDENTS, COURSES, ENROLLMENTS, and FACULTY satisfy BCNF.",
        inputTables: ["FACULTY", "STUDENTS"],
        sqlQuery: `-- In DEPARTMENTS: only determinant is department_id (PK).
-- In STUDENTS: only determinant is student_id (PK).
-- In COURSES: only determinant is course_id (PK).
-- In ENROLLMENTS: determinants are enrollment_id (PK) and (student_id, course_id) (superkey).
-- In FACULTY: only determinant is faculty_id (PK).
SELECT faculty_id, faculty_name, department_id FROM FACULTY;`,
        queryExplanation: "Every non-trivial determinant across all 5 tables is a superkey.",
        expectedOutput: {
          columns: ["faculty_id", "faculty_name", "department_id"],
          rows: [
            [201, "Dr. Meera Rao", 1],
            [202, "Prof. Arjun Sen", 1],
            [203, "Dr. Clara Kim", 2],
            [204, "Prof. Vikram Das", 3],
          ],
        },
        outputExplanation: "All 5 core University tables satisfy 1NF, 2NF, 3NF, and BCNF.",
      },
    ],
    executionSteps: [
      "List all non-trivial functional dependencies X -> Y.",
      "Check whether every left-hand side X is a superkey.",
      "If any X is not a superkey, split (X, Y) into its own table with X as PK.",
    ],
    commonMistakes: [
      {
        title: "Assuming BCNF decomposition always preserves every single FD without trade-offs",
        incorrectSql: `-- Claiming BCNF never splits a cross-table constraint`,
        whyItOccurs:
          "In rare overlapping-key cases like ADVISING, achieving BCNF loses direct enforcement of (student_id, subject) uniqueness inside a single table unless checked via triggers/app logic (3NF is always dependency-preserving; BCNF is always lossless-join).",
        correctedSql: `-- Understand the engineering tradeoff: BCNF eliminates all FD redundancy; 3NF guarantees all FDs remain checkable per table.`,
      },
    ],
    practiceExercises: [
      {
        difficulty: "Beginner",
        prompt: "State the single rule that defines BCNF.",
        hint: "Think about the left side X of every non-trivial X -> Y.",
        solutionSql: `-- A relation is in BCNF if and only if for every non-trivial functional dependency X -> Y, X is a superkey.`,
        solutionExplanation: "Stronger than 3NF because it forbids non-superkey determinants even for prime attributes.",
      },
      {
        difficulty: "Intermediate",
        prompt: "In ROOM_BOOKINGS(course_id, time_slot, room_no) where (course_id, time_slot) -> room_no and room_no -> course_id, identify why BCNF is violated.",
        hint: "Check whether room_no is a superkey.",
        solutionSql: `-- room_no -> course_id has determinant room_no, which is NOT a superkey (one room hosts different courses at different time_slots).`,
        solutionExplanation: "Splitting (room_no PK, course_id) and (time_slot, room_no) achieves BCNF.",
      },
      {
        difficulty: "Challenge",
        prompt: "Write SQL DDL to decompose the ROOM_BOOKINGS BCNF violation cleanly.",
        hint: "Create ROOM_COURSES(room_no PK, course_id) and ROOM_TIMES(room_no FK, time_slot, PK(room_no, time_slot)).",
        solutionSql: `CREATE TABLE ROOM_COURSES (
  room_no VARCHAR(20) PRIMARY KEY,
  course_id VARCHAR(10) NOT NULL REFERENCES COURSES(course_id)
);

CREATE TABLE ROOM_TIMES (
  room_no VARCHAR(20) NOT NULL REFERENCES ROOM_COURSES(room_no),
  time_slot VARCHAR(20) NOT NULL,
  PRIMARY KEY (room_no, time_slot)
);`,
        solutionExplanation: "Every determinant in both tables is a primary/superkey.",
      },
    ],
    prerequisiteTopicIds: ["ch-15-3nf"],
    relatedTopicIds: ["ch-15-functional-dependencies", "ch-15-normalization"],
  },
];

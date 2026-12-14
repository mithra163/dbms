import type { AdjacentTopics, Chapter, LearningLevel, Topic } from "@/types/curriculum";

interface RawTopicInput {
  id: string;
  title: string;
  description: string;
}

interface RawChapterInput {
  id: string;
  number: number;
  title: string;
  description: string;
  level: LearningLevel;
  topics: RawTopicInput[];
}

const RAW_CHAPTERS: RawChapterInput[] = [
  {
    id: "ch-01-intro-dbms",
    number: 1,
    title: "Introduction to DBMS",
    description:
      "Core concepts behind structured data storage, relational database systems, keys, and entity relationships.",
    level: "Beginner",
    topics: [
      {
        id: "ch-01-data-and-information",
        title: "Data and Information",
        description: "Distinguish raw facts (data) from processed, meaningful context (information).",
      },
      {
        id: "ch-01-database",
        title: "Database",
        description: "Understand organized collections of interrelated data built for reliable retrieval.",
      },
      {
        id: "ch-01-dbms",
        title: "DBMS",
        description: "Explore how a Database Management System manages storage, concurrency, and security.",
      },
      {
        id: "ch-01-rdbms",
        title: "RDBMS",
        description: "Learn the relational model where data is organized into linked tables.",
      },
      {
        id: "ch-01-tables-rows-columns",
        title: "Tables, Rows and Columns",
        description: "Map relations, tuples, and attributes to concrete database tables.",
      },
      {
        id: "ch-01-data-types",
        title: "Data Types",
        description: "Choose appropriate numeric, text, date, and boolean column types.",
      },
      {
        id: "ch-01-primary-keys",
        title: "Primary Keys",
        description: "Uniquely identify every row in a table without NULL values.",
      },
      {
        id: "ch-01-foreign-keys",
        title: "Foreign Keys",
        description: "Link child rows to parent records and enforce referential integrity.",
      },
      {
        id: "ch-01-relationships",
        title: "Relationships",
        description: "Model one-to-one, one-to-many, and many-to-many associations.",
      },
    ],
  },
  {
    id: "ch-02-ddl",
    number: 2,
    title: "DDL – Data Definition Language",
    description:
      "Define, modify, truncate, and remove database schemas and table structures.",
    level: "Beginner",
    topics: [
      {
        id: "ch-02-create-database",
        title: "CREATE DATABASE",
        description: "Initialize a new logical database namespace.",
      },
      {
        id: "ch-02-create-table",
        title: "CREATE TABLE",
        description: "Define table columns, data types, and inline constraints.",
      },
      {
        id: "ch-02-alter-table",
        title: "ALTER TABLE",
        description: "Add, rename, or adjust columns and constraints on existing tables.",
      },
      {
        id: "ch-02-drop-table",
        title: "DROP TABLE",
        description: "Permanently remove a table definition and all of its stored rows.",
      },
      {
        id: "ch-02-truncate-table",
        title: "TRUNCATE TABLE",
        description: "Delete all rows from a table while preserving its column structure.",
      },
    ],
  },
  {
    id: "ch-03-dml",
    number: 3,
    title: "DML – Data Manipulation Language",
    description:
      "Insert new records, modify existing attributes, and remove rows safely.",
    level: "Beginner",
    topics: [
      {
        id: "ch-03-insert",
        title: "INSERT",
        description: "Add single or multiple rows into a relational table.",
      },
      {
        id: "ch-03-update",
        title: "UPDATE",
        description: "Modify targeted column values using conditional WHERE filters.",
      },
      {
        id: "ch-03-delete",
        title: "DELETE",
        description: "Remove matching rows from a table without dropping its schema.",
      },
    ],
  },
  {
    id: "ch-04-dql",
    number: 4,
    title: "DQL – Data Query Language",
    description:
      "Retrieve specific projections, eliminate duplicates, and rename output columns.",
    level: "Beginner",
    topics: [
      {
        id: "ch-04-select",
        title: "SELECT",
        description: "Project specific columns and expressions from one or more tables.",
      },
      {
        id: "ch-04-select-all",
        title: "SELECT *",
        description: "Inspect all table columns during exploration and understand when to avoid it.",
      },
      {
        id: "ch-04-distinct",
        title: "DISTINCT",
        description: "Eliminate duplicate rows from query result sets.",
      },
      {
        id: "ch-04-column-aliases",
        title: "Column Aliases",
        description: "Assign readable temporary names to projected columns using AS.",
      },
    ],
  },
  {
    id: "ch-05-filtering",
    number: 5,
    title: "Filtering Data",
    description:
      "Filter rows cleanly using logical predicates, pattern matching, ranges, and NULL checks.",
    level: "Beginner",
    topics: [
      {
        id: "ch-05-where",
        title: "WHERE",
        description: "Filter table rows before projection based on boolean conditions.",
      },
      {
        id: "ch-05-comparison-operators",
        title: "Comparison Operators",
        description: "Evaluate equality, inequality, and ordering with =, <>, <, <=, >, >=.",
      },
      {
        id: "ch-05-and",
        title: "AND",
        description: "Require multiple filter predicates to hold simultaneously.",
      },
      {
        id: "ch-05-or",
        title: "OR",
        description: "Include rows matching at least one conditional branch.",
      },
      {
        id: "ch-05-not",
        title: "NOT",
        description: "Negate boolean conditions cleanly while watching three-valued NULL logic.",
      },
      {
        id: "ch-05-in",
        title: "IN",
        description: "Match column values against a discrete set or subquery list.",
      },
      {
        id: "ch-05-between",
        title: "BETWEEN",
        description: "Filter inclusive numeric, text, or date ranges.",
      },
      {
        id: "ch-05-like",
        title: "LIKE",
        description: "Search string patterns using % and _ wildcards.",
      },
      {
        id: "ch-05-is-null",
        title: "IS NULL",
        description: "Identify missing or unknown values where = NULL fails.",
      },
      {
        id: "ch-05-is-not-null",
        title: "IS NOT NULL",
        description: "Select rows containing non-missing values in nullable columns.",
      },
    ],
  },
  {
    id: "ch-06-sorting-limiting",
    number: 6,
    title: "Sorting and Limiting",
    description:
      "Order query output deterministically and paginate result slices.",
    level: "Beginner",
    topics: [
      {
        id: "ch-06-order-by",
        title: "ORDER BY",
        description: "Sort result sets by one or more columns or expressions.",
      },
      {
        id: "ch-06-asc",
        title: "ASC",
        description: "Sort rows in ascending order from lowest to highest.",
      },
      {
        id: "ch-06-desc",
        title: "DESC",
        description: "Sort rows in descending order from highest to lowest.",
      },
      {
        id: "ch-06-limit",
        title: "LIMIT",
        description: "Cap the maximum number of rows returned by a query.",
      },
      {
        id: "ch-06-offset",
        title: "OFFSET",
        description: "Skip a leading number of sorted rows for page-by-page retrieval.",
      },
    ],
  },
  {
    id: "ch-07-aggregate-functions",
    number: 7,
    title: "Aggregate Functions",
    description:
      "Summarize multiple rows into single scalar metrics across columns.",
    level: "Intermediate",
    topics: [
      {
        id: "ch-07-count",
        title: "COUNT",
        description: "Count total rows with COUNT(*) vs non-null values with COUNT(column).",
      },
      {
        id: "ch-07-sum",
        title: "SUM",
        description: "Calculate totals across numeric columns while ignoring NULLs.",
      },
      {
        id: "ch-07-avg",
        title: "AVG",
        description: "Compute arithmetic means of non-null numeric values.",
      },
      {
        id: "ch-07-min",
        title: "MIN",
        description: "Find the smallest numeric, string, or date value in a set.",
      },
      {
        id: "ch-07-max",
        title: "MAX",
        description: "Find the largest numeric, string, or date value in a set.",
      },
    ],
  },
  {
    id: "ch-08-grouping",
    number: 8,
    title: "Grouping Data",
    description:
      "Partition rows into logical buckets and filter aggregated groups.",
    level: "Intermediate",
    topics: [
      {
        id: "ch-08-group-by",
        title: "GROUP BY",
        description: "Collapse rows sharing common key values into aggregate summary groups.",
      },
      {
        id: "ch-08-having",
        title: "HAVING",
        description: "Filter aggregated groups after GROUP BY evaluation.",
      },
      {
        id: "ch-08-where-vs-having",
        title: "WHERE vs HAVING",
        description: "Contrast row-level pre-filtering against group-level post-aggregation filtering.",
      },
    ],
  },
  {
    id: "ch-09-joins",
    number: 9,
    title: "SQL Joins",
    description:
      "Combine related rows across tables using relational join semantics.",
    level: "Intermediate",
    topics: [
      {
        id: "ch-09-inner-join",
        title: "INNER JOIN",
        description: "Return only row pairs satisfying the join condition in both tables.",
      },
      {
        id: "ch-09-left-join",
        title: "LEFT JOIN",
        description: "Preserve all left-table rows and pad unmatched right columns with NULL.",
      },
      {
        id: "ch-09-right-join",
        title: "RIGHT JOIN",
        description: "Preserve all right-table rows and pad unmatched left columns with NULL.",
      },
      {
        id: "ch-09-full-outer-join",
        title: "FULL OUTER JOIN",
        description: "Retain matched pairs alongside unmatched rows from both sides.",
      },
      {
        id: "ch-09-cross-join",
        title: "CROSS JOIN",
        description: "Produce the Cartesian product of every left row with every right row.",
      },
      {
        id: "ch-09-self-join",
        title: "SELF JOIN",
        description: "Join a table to itself using aliases to query hierarchical relationships.",
      },
    ],
  },
  {
    id: "ch-10-subqueries",
    number: 10,
    title: "Subqueries",
    description:
      "Nest queries inside clauses and evaluate correlated or quantified predicates.",
    level: "Intermediate",
    topics: [
      {
        id: "ch-10-single-row",
        title: "Single-row Subqueries",
        description: "Compare values against a subquery returning exactly one scalar value.",
      },
      {
        id: "ch-10-multiple-row",
        title: "Multiple-row Subqueries",
        description: "Evaluate sets returned by inner queries with IN, ANY, or ALL.",
      },
      {
        id: "ch-10-nested",
        title: "Nested Subqueries",
        description: "Compose multi-level independent subqueries inside WHERE or FROM.",
      },
      {
        id: "ch-10-correlated",
        title: "Correlated Subqueries",
        description: "Execute inner queries referencing columns from the outer candidate row.",
      },
      {
        id: "ch-10-exists",
        title: "EXISTS",
        description: "Test whether a correlated subquery yields at least one matching row.",
      },
      {
        id: "ch-10-not-exists",
        title: "NOT EXISTS",
        description: "Find outer rows with no matching related records without NULL traps.",
      },
      {
        id: "ch-10-any",
        title: "ANY",
        description: "Compare a value against at least one element returned by a subquery.",
      },
      {
        id: "ch-10-all",
        title: "ALL",
        description: "Require a comparison to hold against every element returned by a subquery.",
      },
    ],
  },
  {
    id: "ch-11-constraints",
    number: 11,
    title: "Constraints",
    description:
      "Enforce data integrity, uniqueness, domain rules, and defaults at the schema level.",
    level: "Intermediate",
    topics: [
      {
        id: "ch-11-primary-key",
        title: "PRIMARY KEY",
        description: "Guarantee entity identity through unique, non-null key enforcement.",
      },
      {
        id: "ch-11-foreign-key",
        title: "FOREIGN KEY",
        description: "Protect parent-child links with ON DELETE and ON UPDATE actions.",
      },
      {
        id: "ch-11-unique",
        title: "UNIQUE",
        description: "Prevent duplicate values across candidate columns or composite keys.",
      },
      {
        id: "ch-11-not-null",
        title: "NOT NULL",
        description: "Require a concrete value whenever rows are inserted or updated.",
      },
      {
        id: "ch-11-check",
        title: "CHECK",
        description: "Validate column values against boolean domain predicates.",
      },
      {
        id: "ch-11-default",
        title: "DEFAULT",
        description: "Supply fallback values when an INSERT omits a column.",
      },
    ],
  },
  {
    id: "ch-12-set-operations",
    number: 12,
    title: "Set Operations",
    description:
      "Combine, intersect, and subtract union-compatible query result sets.",
    level: "Intermediate",
    topics: [
      {
        id: "ch-12-union",
        title: "UNION",
        description: "Merge two result sets while deduplicating identical rows.",
      },
      {
        id: "ch-12-union-all",
        title: "UNION ALL",
        description: "Concatenate result sets directly while keeping all duplicates.",
      },
      {
        id: "ch-12-intersect",
        title: "INTERSECT",
        description: "Return only rows present in both query result sets.",
      },
      {
        id: "ch-12-except",
        title: "EXCEPT",
        description: "Return rows from the first query that do not appear in the second.",
      },
    ],
  },
  {
    id: "ch-13-advanced-sql",
    number: 13,
    title: "Advanced SQL",
    description:
      "Build reusable views, indexes, recursive CTEs, and analytical window queries.",
    level: "Advanced",
    topics: [
      {
        id: "ch-13-views",
        title: "Views",
        description: "Save named virtual tables backed by reusable SELECT definitions.",
      },
      {
        id: "ch-13-indexes",
        title: "Indexes",
        description: "Accelerate lookups using B-tree index structures and weigh write tradeoffs.",
      },
      {
        id: "ch-13-ctes",
        title: "Common Table Expressions (CTEs)",
        description: "Structure complex queries into readable named WITH blocks.",
      },
      {
        id: "ch-13-recursive-ctes",
        title: "Recursive CTEs",
        description: "Traverse trees, org charts, and graphs using anchor and recursive terms.",
      },
      {
        id: "ch-13-window-functions",
        title: "Window Functions",
        description: "Compute calculations across row partitions via OVER without collapsing rows.",
      },
      {
        id: "ch-13-row-number",
        title: "ROW_NUMBER",
        description: "Assign sequential deterministic positions within ordered partitions.",
      },
      {
        id: "ch-13-rank",
        title: "RANK",
        description: "Rank ordered rows with gaps following tied values.",
      },
      {
        id: "ch-13-dense-rank",
        title: "DENSE_RANK",
        description: "Rank ordered rows without skipping numbers after ties.",
      },
      {
        id: "ch-13-lag",
        title: "LAG",
        description: "Access values from preceding rows in the window frame.",
      },
      {
        id: "ch-13-lead",
        title: "LEAD",
        description: "Access values from subsequent rows in the window frame.",
      },
    ],
  },
  {
    id: "ch-14-transactions",
    number: 14,
    title: "Transactions",
    description:
      "Group multi-step changes into atomic units protected by ACID guarantees.",
    level: "Advanced",
    topics: [
      {
        id: "ch-14-begin",
        title: "BEGIN",
        description: "Start an explicit transaction boundary for grouped changes.",
      },
      {
        id: "ch-14-commit",
        title: "COMMIT",
        description: "Persist all pending transaction modifications durably.",
      },
      {
        id: "ch-14-rollback",
        title: "ROLLBACK",
        description: "Undo uncommitted changes and restore the prior consistent state.",
      },
      {
        id: "ch-14-savepoint",
        title: "SAVEPOINT",
        description: "Create named checkpoints for partial rollbacks inside a transaction.",
      },
      {
        id: "ch-14-acid-properties",
        title: "ACID Properties",
        description: "Understand Atomicity, Consistency, Isolation, and Durability guarantees.",
      },
    ],
  },
  {
    id: "ch-15-database-design",
    number: 15,
    title: "Database Design",
    description:
      "Design anomaly-free relational schemas using ER modeling and normalization.",
    level: "Advanced",
    topics: [
      {
        id: "ch-15-er-diagrams",
        title: "ER Diagrams",
        description: "Visualize entities, attributes, keys, and cardinality constraints.",
      },
      {
        id: "ch-15-entities-attributes",
        title: "Entities and Attributes",
        description: "Identify strong/weak entities and simple, composite, or derived attributes.",
      },
      {
        id: "ch-15-relationships",
        title: "Relationships",
        description: "Translate cardinality and participation into foreign keys and junction tables.",
      },
      {
        id: "ch-15-functional-dependencies",
        title: "Functional Dependencies",
        description: "Determine how candidate keys functionally determine non-key attributes.",
      },
      {
        id: "ch-15-normalization",
        title: "Normalization",
        description: "Eliminate update, insertion, and deletion anomalies systematically.",
      },
      {
        id: "ch-15-1nf",
        title: "1NF",
        description: "Ensure atomic column values and eliminate repeating groups.",
      },
      {
        id: "ch-15-2nf",
        title: "2NF",
        description: "Remove partial dependencies on subsets of a composite primary key.",
      },
      {
        id: "ch-15-3nf",
        title: "3NF",
        description: "Eliminate transitive dependencies between non-key attributes.",
      },
      {
        id: "ch-15-bcnf",
        title: "BCNF",
        description: "Ensure every non-trivial determinant in a relation is a superkey.",
      },
    ],
  },
];

export const DBMS_CURRICULUM: Chapter[] = RAW_CHAPTERS.map((chapter, chapterIndex) => ({
  id: chapter.id,
  number: chapter.number,
  title: chapter.title,
  description: chapter.description,
  level: chapter.level,
  order: chapterIndex + 1,
  topics: chapter.topics.map((topic, topicIndex) => ({
    id: topic.id,
    chapterId: chapter.id,
    order: topicIndex + 1,
    title: topic.title,
    description: topic.description,
  })),
}));

export interface FlatTopicEntry {
  chapter: Chapter;
  topic: Topic;
}

export function getAllTopicsFlat(): FlatTopicEntry[] {
  return DBMS_CURRICULUM.flatMap((chapter) =>
    chapter.topics.map((topic) => ({ chapter, topic })),
  );
}

export function getChapterById(chapterId: string): Chapter | undefined {
  return DBMS_CURRICULUM.find((chapter) => chapter.id === chapterId);
}

export function getTopicById(topicId: string): FlatTopicEntry | undefined {
  for (const chapter of DBMS_CURRICULUM) {
    const topic = chapter.topics.find((item) => item.id === topicId);
    if (topic) {
      return { chapter, topic };
    }
  }
  return undefined;
}

export function getTopicByChapterAndId(
  chapterId: string,
  topicId: string,
): FlatTopicEntry | undefined {
  const chapter = getChapterById(chapterId);
  if (!chapter) return undefined;
  const topic = chapter.topics.find((item) => item.id === topicId);
  return topic ? { chapter, topic } : undefined;
}

export function getAdjacentTopics(topicId: string): AdjacentTopics {
  const flat = getAllTopicsFlat();
  const index = flat.findIndex((entry) => entry.topic.id === topicId);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? flat[index - 1] : null,
    next: index < flat.length - 1 ? flat[index + 1] : null,
  };
}

export function getTopicPath(chapterId: string, topicId: string): string {
  return `/learn/${chapterId}/${topicId}`;
}

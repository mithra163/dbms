import type { DatabaseTable } from "@/types/lesson";

export type UniversityTableId =
  | "DEPARTMENTS"
  | "STUDENTS"
  | "COURSES"
  | "ENROLLMENTS"
  | "FACULTY";

export const UNIVERSITY_TABLES: Record<UniversityTableId, DatabaseTable> = {
  DEPARTMENTS: {
    name: "DEPARTMENTS",
    description:
      "Academic departments offering courses and housing students and faculty.",
    columns: [
      { name: "department_id", dataType: "INT", key: "PK", nullable: false },
      { name: "department_name", dataType: "VARCHAR(50)", nullable: false },
      { name: "building", dataType: "VARCHAR(30)", nullable: false },
    ],
    rows: [
      [1, "Computer Science", "Turing Hall"],
      [2, "Data Science", "Lovelace Wing"],
      [3, "Electronics", "Maxwell Block"],
      [4, "Mathematics", "Euler Center"],
    ],
  },
  STUDENTS: {
    name: "STUDENTS",
    description:
      "Enrolled university students with department reference, age, exam marks, and home city.",
    columns: [
      { name: "student_id", dataType: "INT", key: "PK", nullable: false },
      { name: "student_name", dataType: "VARCHAR(60)", nullable: false },
      {
        name: "department_id",
        dataType: "INT",
        key: "FK",
        references: "DEPARTMENTS(department_id)",
        nullable: false,
      },
      { name: "age", dataType: "INT", nullable: false },
      { name: "marks", dataType: "INT", nullable: true },
      { name: "city", dataType: "VARCHAR(40)", nullable: false },
    ],
    rows: [
      [101, "Aarav Nair", 1, 20, 92, "Bengaluru"],
      [102, "Maya Lin", 2, 21, 88, "Mumbai"],
      [103, "Rohan Patel", 1, 22, 76, "Ahmedabad"],
      [104, "Elena Cruz", 2, 20, 95, "Bengaluru"],
      [105, "Kabir Verma", 3, 21, 68, "Delhi"],
      [106, "Nora Singh", 1, 23, null, "Chennai"],
    ],
  },
  COURSES: {
    name: "COURSES",
    description:
      "Catalog of university courses with credit weight and owning department.",
    columns: [
      { name: "course_id", dataType: "VARCHAR(10)", key: "PK", nullable: false },
      { name: "course_name", dataType: "VARCHAR(80)", nullable: false },
      { name: "credits", dataType: "INT", nullable: false },
      {
        name: "department_id",
        dataType: "INT",
        key: "FK",
        references: "DEPARTMENTS(department_id)",
        nullable: false,
      },
    ],
    rows: [
      ["CS101", "Database Systems", 4, 1],
      ["CS204", "Query Optimization", 3, 1],
      ["DS105", "Data Warehousing", 4, 2],
      ["EC110", "Embedded Storage", 3, 3],
      ["MA102", "Discrete Math", 4, 4],
    ],
  },
  ENROLLMENTS: {
    name: "ENROLLMENTS",
    description:
      "Junction table linking students to the courses they registered for and their letter grades.",
    columns: [
      { name: "enrollment_id", dataType: "INT", key: "PK", nullable: false },
      {
        name: "student_id",
        dataType: "INT",
        key: "FK",
        references: "STUDENTS(student_id)",
        nullable: false,
      },
      {
        name: "course_id",
        dataType: "VARCHAR(10)",
        key: "FK",
        references: "COURSES(course_id)",
        nullable: false,
      },
      { name: "grade", dataType: "VARCHAR(2)", nullable: false },
    ],
    rows: [
      [1, 101, "CS101", "A"],
      [2, 101, "CS204", "A"],
      [3, 102, "DS105", "A"],
      [4, 103, "CS101", "B"],
      [5, 104, "CS101", "A"],
      [6, 104, "DS105", "B"],
    ],
  },
  FACULTY: {
    name: "FACULTY",
    description:
      "University instructors with department affiliation and optional senior faculty mentor.",
    columns: [
      { name: "faculty_id", dataType: "INT", key: "PK", nullable: false },
      { name: "faculty_name", dataType: "VARCHAR(60)", nullable: false },
      {
        name: "department_id",
        dataType: "INT",
        key: "FK",
        references: "DEPARTMENTS(department_id)",
        nullable: false,
      },
      {
        name: "mentor_id",
        dataType: "INT",
        key: "FK",
        references: "FACULTY(faculty_id)",
        nullable: true,
      },
    ],
    rows: [
      [201, "Dr. Meera Rao", 1, null],
      [202, "Prof. Arjun Sen", 1, 201],
      [203, "Dr. Clara Kim", 2, 201],
      [204, "Prof. Vikram Das", 3, 202],
    ],
  },
};

export function getUniversityTables(ids: UniversityTableId[]): DatabaseTable[] {
  return ids.map((id) => UNIVERSITY_TABLES[id]);
}

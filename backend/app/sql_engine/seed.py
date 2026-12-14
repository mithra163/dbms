"""University Database seed DDL and sample records for isolated playground sessions."""

UNIVERSITY_SEED_SQL = """
PRAGMA foreign_keys = ON;

CREATE TABLE DEPARTMENTS (
  department_id INT PRIMARY KEY,
  department_name VARCHAR(50) NOT NULL UNIQUE,
  building VARCHAR(30) NOT NULL
);

INSERT INTO DEPARTMENTS (department_id, department_name, building) VALUES
  (1, 'Computer Science', 'Turing Hall'),
  (2, 'Data Science', 'Lovelace Wing'),
  (3, 'Electronics', 'Maxwell Block'),
  (4, 'Mathematics', 'Euler Center');

CREATE TABLE STUDENTS (
  student_id INT PRIMARY KEY,
  student_name VARCHAR(60) NOT NULL,
  department_id INT NOT NULL,
  age INT NOT NULL CHECK (age >= 15),
  marks INT CHECK (marks IS NULL OR (marks >= 0 AND marks <= 100)),
  city VARCHAR(40) NOT NULL,
  FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id)
);

INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city) VALUES
  (101, 'Aarav Nair', 1, 20, 92, 'Bengaluru'),
  (102, 'Maya Lin', 2, 21, 88, 'Mumbai'),
  (103, 'Rohan Patel', 1, 22, 76, 'Ahmedabad'),
  (104, 'Elena Cruz', 2, 20, 95, 'Bengaluru'),
  (105, 'Kabir Verma', 3, 21, 68, 'Delhi'),
  (106, 'Nora Singh', 1, 23, NULL, 'Chennai');

CREATE TABLE COURSES (
  course_id VARCHAR(10) PRIMARY KEY,
  course_name VARCHAR(80) NOT NULL,
  credits INT NOT NULL CHECK (credits > 0),
  department_id INT NOT NULL,
  FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id)
);

INSERT INTO COURSES (course_id, course_name, credits, department_id) VALUES
  ('CS101', 'Database Systems', 4, 1),
  ('CS204', 'Query Optimization', 3, 1),
  ('DS105', 'Data Warehousing', 4, 2),
  ('EC110', 'Embedded Storage', 3, 3),
  ('MA102', 'Discrete Math', 4, 4);

CREATE TABLE ENROLLMENTS (
  enrollment_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id VARCHAR(10) NOT NULL,
  grade VARCHAR(2) NOT NULL,
  FOREIGN KEY (student_id) REFERENCES STUDENTS(student_id),
  FOREIGN KEY (course_id) REFERENCES COURSES(course_id)
);

INSERT INTO ENROLLMENTS (enrollment_id, student_id, course_id, grade) VALUES
  (1, 101, 'CS101', 'A'),
  (2, 101, 'CS204', 'A'),
  (3, 102, 'DS105', 'A'),
  (4, 103, 'CS101', 'B'),
  (5, 104, 'CS101', 'A'),
  (6, 104, 'DS105', 'B');

CREATE TABLE FACULTY (
  faculty_id INT PRIMARY KEY,
  faculty_name VARCHAR(60) NOT NULL,
  department_id INT NOT NULL,
  mentor_id INT,
  FOREIGN KEY (department_id) REFERENCES DEPARTMENTS(department_id),
  FOREIGN KEY (mentor_id) REFERENCES FACULTY(faculty_id)
);

INSERT INTO FACULTY (faculty_id, faculty_name, department_id, mentor_id) VALUES
  (201, 'Dr. Meera Rao', 1, NULL),
  (202, 'Prof. Arjun Sen', 1, 201),
  (203, 'Dr. Clara Kim', 2, 201),
  (204, 'Prof. Vikram Das', 3, 202);
"""

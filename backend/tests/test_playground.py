"""Comprehensive automated tests for the SQL Playground engine, safety, and session isolation."""

from __future__ import annotations

import uuid

from fastapi.testclient import TestClient

from app.main import app
from app.sql_engine.session_manager import playground_manager

client = TestClient(app)


def _sid(prefix: str = "test") -> str:
    return f"{prefix}-{uuid.uuid4().hex[:10]}"


def test_select_and_university_seed() -> None:
    sid = _sid("select")
    res = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT student_id, student_name, marks FROM STUDENTS ORDER BY student_id;"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert body["statement_type"] == "SELECT"
    assert body["columns"] == ["student_id", "student_name", "marks"]
    assert body["rows_returned"] == 6
    assert body["rows"][0] == [101, "Aarav Nair", 92]
    assert body["rows"][5] == [106, "Nora Singh", None]
    assert body["database_changed"] is False


def test_dml_and_ddl_lifecycle() -> None:
    sid = _sid("ddldml")

    # CREATE TABLE
    r_create = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "CREATE TABLE CLUBS (club_id INT PRIMARY KEY, club_name VARCHAR(50) NOT NULL);",
        },
    )
    assert r_create.json()["success"] is True
    assert r_create.json()["database_changed"] is True

    # INSERT
    r_ins = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "INSERT INTO CLUBS (club_id, club_name) VALUES (1, 'Data Guild'), (2, 'AI Lab');",
        },
    )
    assert r_ins.json()["success"] is True
    assert r_ins.json()["rows_affected"] == 2

    # UPDATE
    r_upd = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "UPDATE CLUBS SET club_name = 'SQL Guild' WHERE club_id = 1;",
        },
    )
    assert r_upd.json()["success"] is True
    assert r_upd.json()["rows_affected"] == 1

    # ALTER TABLE
    r_alt = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "ALTER TABLE CLUBS ADD COLUMN active INT NOT NULL DEFAULT 1;",
        },
    )
    assert r_alt.json()["success"] is True

    # DELETE
    r_del = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "DELETE FROM CLUBS WHERE club_id = 2;",
        },
    )
    assert r_del.json()["success"] is True
    assert r_del.json()["rows_affected"] == 1

    # Verify remaining row
    r_sel = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT club_id, club_name, active FROM CLUBS;"},
    )
    assert r_sel.json()["rows"] == [[1, "SQL Guild", 1]]

    # DROP TABLE
    r_drop = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "DROP TABLE CLUBS;"},
    )
    assert r_drop.json()["success"] is True


def test_aggregates_joins_subqueries_ctes_and_windows() -> None:
    sid = _sid("advanced")

    # Aggregate
    r_agg = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT COUNT(*), COUNT(marks), AVG(marks) FROM STUDENTS;"},
    )
    assert r_agg.json()["rows"] == [[6, 5, 83.8]]

    # JOIN
    r_join = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": """
            SELECT s.student_name, d.department_name
            FROM STUDENTS AS s
            INNER JOIN DEPARTMENTS AS d ON s.department_id = d.department_id
            WHERE s.student_id = 101;
            """,
        },
    )
    assert r_join.json()["rows"] == [["Aarav Nair", "Computer Science"]]

    # Subquery + CTE + Window Function
    r_win = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": """
            WITH graded AS (
              SELECT student_name, marks
              FROM STUDENTS
              WHERE marks > (SELECT AVG(marks) FROM STUDENTS)
            )
            SELECT student_name, marks, DENSE_RANK() OVER (ORDER BY marks DESC) AS rnk
            FROM graded;
            """,
        },
    )
    body = r_win.json()
    assert body["success"] is True
    assert body["rows"] == [
        ["Elena Cruz", 95, 1],
        ["Aarav Nair", 92, 2],
        ["Maya Lin", 88, 3],
    ]


def test_transactions_persist_across_requests_without_autocommit() -> None:
    sid = _sid("tx")

    r_begin = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "BEGIN TRANSACTION;"},
    )
    assert r_begin.json()["success"] is True
    assert r_begin.json()["in_transaction"] is True

    r_upd = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "UPDATE STUDENTS SET marks = 99 WHERE student_id = 103;"},
    )
    assert r_upd.json()["in_transaction"] is True

    r_sp = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SAVEPOINT sp1;"},
    )
    assert r_sp.json()["success"] is True

    client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "UPDATE STUDENTS SET city = 'TestCity' WHERE student_id = 103;"},
    )

    r_rb_sp = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "ROLLBACK TO SAVEPOINT sp1;"},
    )
    assert r_rb_sp.json()["success"] is True
    assert r_rb_sp.json()["in_transaction"] is True

    # Full rollback undoes marks = 99 too
    r_rb = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "ROLLBACK;"},
    )
    assert r_rb.json()["success"] is True
    assert r_rb.json()["in_transaction"] is False

    r_check = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT marks, city FROM STUDENTS WHERE student_id = 103;"},
    )
    assert r_check.json()["rows"] == [[76, "Ahmedabad"]]


def test_beginner_friendly_error_handling() -> None:
    sid = _sid("errors")

    cases = [
        ("SELEC * FROM STUDENTS;", "SYNTAX_ERROR"),
        ("SELECT * FROM NONEXISTENT_TABLE;", "MISSING_TABLE"),
        ("SELECT bad_col FROM STUDENTS;", "MISSING_COLUMN"),
        (
            "INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city) VALUES (101, 'Dup', 1, 20, 80, 'Pune');",
            "UNIQUE_CONSTRAINT_VIOLATION",
        ),
        (
            "INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city) VALUES (107, 'BadFK', 999, 20, 80, 'Pune');",
            "FOREIGN_KEY_VIOLATION",
        ),
        (
            "INSERT INTO STUDENTS (student_id, student_name, department_id, age, marks, city) VALUES (107, NULL, 1, 20, 80, 'Pune');",
            "NOT_NULL_VIOLATION",
        ),
        (
            "SELECT student_name FROM STUDENTS WHERE COUNT(*) > 1;",
            "AGGREGATE_ERROR",
        ),
        ("COMMIT;", "TRANSACTION_ERROR"),
    ]

    for query, expected_type in cases:
        resp = client.post(
            "/api/v1/playground/execute",
            json={"session_id": sid, "query": query},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["success"] is False
        assert body["error"]["error_type"] == expected_type
        assert body["error"]["explanation"]


def test_session_isolation_reset_and_history() -> None:
    sid_a = _sid("iso-a")
    sid_b = _sid("iso-b")

    # Mutate session A only
    r_mut = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid_a,
            "query": "INSERT INTO DEPARTMENTS (department_id, department_name, building) VALUES (5, 'Physics', 'Bohr Hall');",
        },
    )
    assert r_mut.json()["success"] is True

    # Session B must still have original 4 departments
    r_b = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid_b, "query": "SELECT COUNT(*) FROM DEPARTMENTS;"},
    )
    assert r_b.json()["rows"] == [[4]]

    # History stays isolated
    hist_a = client.get(f"/api/v1/playground/history?session_id={sid_a}").json()["history"]
    hist_b = client.get(f"/api/v1/playground/history?session_id={sid_b}").json()["history"]
    assert len(hist_a) == 1
    assert len(hist_b) == 1
    assert "INSERT INTO DEPARTMENTS" in hist_a[0]["query"]
    assert "SELECT COUNT(*)" in hist_b[0]["query"]

    # Reset A without affecting B
    r_reset = client.post("/api/v1/playground/reset", json={"session_id": sid_a})
    assert r_reset.status_code == 200
    assert r_reset.json()["success"] is True

    r_a_after = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid_a, "query": "SELECT COUNT(*) FROM DEPARTMENTS;"},
    )
    assert r_a_after.json()["rows"] == [[4]]


def test_safety_restrictions_timeout_and_row_cap() -> None:
    sid = _sid("safety")

    # Multiple statements rejected
    r_multi = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT 1; DROP TABLE STUDENTS;"},
    )
    assert r_multi.json()["success"] is False
    assert r_multi.json()["error"]["error_type"] == "MULTIPLE_STATEMENTS_NOT_ALLOWED"

    # Semicolon inside string literal MUST succeed
    r_semi_str = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT 'hello;world' AS text_val;"},
    )
    assert r_semi_str.json()["success"] is True
    assert r_semi_str.json()["rows"] == [["hello;world"]]

    # ATTACH / DETACH rejected
    r_attach = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "ATTACH DATABASE 'evil.db' AS evil;"},
    )
    assert r_attach.json()["success"] is False
    assert r_attach.json()["error"]["error_type"] == "RESTRICTED_STATEMENT"

    # Extension loading unavailable / blocked
    r_ext = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT load_extension('evil.so');"},
    )
    assert r_ext.json()["success"] is False

    # Restricted PRAGMA rejected
    r_pragma_bad = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "PRAGMA database_list;"},
    )
    assert r_pragma_bad.json()["success"] is False
    assert r_pragma_bad.json()["error"]["error_type"] == "RESTRICTED_PRAGMA"

    # Safe PRAGMA allowed
    r_pragma_ok = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "PRAGMA table_info('STUDENTS');"},
    )
    assert r_pragma_ok.json()["success"] is True

    # Infinite recursion interrupted by progress handler timeout
    r_timeout = playground_manager.execute_query(
        sid,
        "WITH RECURSIVE inf(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM inf) SELECT COUNT(*) FROM inf;",
        timeout_seconds=0.05,
    )
    assert r_timeout.success is False
    assert r_timeout.error is not None
    assert r_timeout.error.error_type == "EXECUTION_TIMEOUT"

    # Row cap enforcement
    r_cap = playground_manager.execute_query(
        sid,
        "WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 50) SELECT n FROM seq;",
        max_rows=10,
    )
    assert r_cap.success is True
    assert r_cap.rows_returned == 10
    assert r_cap.truncated is True


def test_explorer_endpoints_and_identifier_validation() -> None:
    sid = _sid("explorer")

    r_tables = client.get(f"/api/v1/playground/tables?session_id={sid}")
    assert r_tables.status_code == 200
    names = [t["name"] for t in r_tables.json()["tables"]]
    assert names == ["COURSES", "DEPARTMENTS", "ENROLLMENTS", "FACULTY", "STUDENTS"]

    r_schema = client.get(f"/api/v1/playground/tables/STUDENTS/schema?session_id={sid}")
    assert r_schema.status_code == 200
    assert r_schema.json()["row_count"] == 6
    pk_cols = [c["name"] for c in r_schema.json()["columns"] if c["primary_key"]]
    assert pk_cols == ["student_id"]

    r_rows = client.get(f"/api/v1/playground/tables/DEPARTMENTS/rows?session_id={sid}&limit=10")
    assert r_rows.status_code == 200
    assert r_rows.json()["total_rows"] == 4

    # Invalid / injected table identifier returns clean 404 without raw SQL error
    r_bad = client.get(f"/api/v1/playground/tables/STUDENTS;DROP TABLE STUDENTS/schema?session_id={sid}")
    assert r_bad.status_code == 404
    assert r_bad.json()["error"]["code"] == "TABLE_NOT_FOUND"


def test_live_playground_execution_traces_on_custom_tables() -> None:
    sid = _sid("tracer")

    # 1. Create a custom user table with include_trace=True
    r_create = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "CREATE TABLE PROJECTS (proj_id INTEGER PRIMARY KEY, title TEXT, budget INTEGER);",
            "include_trace": True,
        },
    )
    assert r_create.json()["success"] is True
    assert r_create.json()["trace"]["operationType"] == "CREATE_TABLE"

    # 2. Insert custom records and verify pre->post animation trace highlights inserted row
    client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "INSERT INTO PROJECTS VALUES (1, 'Cloud DB', 5000);",
        },
    )
    r_ins2 = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "INSERT INTO PROJECTS VALUES (2, 'Vector Index', 9000);",
            "include_trace": True,
        },
    )
    ins_trace = r_ins2.json()["trace"]
    assert ins_trace is not None
    assert ins_trace["operationType"] == "INSERT"
    assert ins_trace["finalResult"]["rows"] == [[1, "Cloud DB", 5000], [2, "Vector Index", 9000]]
    assert ins_trace["steps"][-1]["tableHighlights"]["PROJECTS"]["rowStatuses"]["1"] == "inserted"

    # 3. Execute filtered/sorted query on custom table with live WHERE evaluation
    r_sel = client.post(
        "/api/v1/playground/execute",
        json={
            "session_id": sid,
            "query": "SELECT title, budget FROM PROJECTS WHERE budget > 6000 ORDER BY budget DESC;",
            "include_trace": True,
        },
    )
    sel_trace = r_sel.json()["trace"]
    assert sel_trace is not None
    stages = [s["logicalStage"] for s in sel_trace["steps"]]
    assert "FROM" in stages and "WHERE" in stages and "ORDER BY" in stages and "RESULT" in stages
    where_step = next(s for s in sel_trace["steps"] if s["logicalStage"] == "WHERE")
    assert where_step["tableHighlights"]["PROJECTS"]["rowStatuses"]["0"] == "rejected"
    assert where_step["tableHighlights"]["PROJECTS"]["rowStatuses"]["1"] == "matched"
    assert sel_trace["finalResult"]["rows"] == [["Vector Index", 9000]]

    # 4. Non-destructive /visualize preview for DML leaves table rows untouched
    r_vis = client.post(
        "/api/v1/playground/visualize",
        json={
            "session_id": sid,
            "query": "UPDATE PROJECTS SET budget = 12000 WHERE proj_id = 1;",
        },
    )
    assert r_vis.status_code == 200
    vis_data = r_vis.json()
    assert vis_data["success"] is True
    assert vis_data["trace"]["steps"][-1]["tableHighlights"]["PROJECTS"]["rowStatuses"]["0"] == "updated"

    # Confirm actual DB still has original budget=5000
    r_verify = client.post(
        "/api/v1/playground/execute",
        json={"session_id": sid, "query": "SELECT budget FROM PROJECTS WHERE proj_id = 1;"},
    )
    assert r_verify.json()["rows"] == [[5000]]

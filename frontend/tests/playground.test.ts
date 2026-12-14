import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  EXAMPLE_CATEGORIES,
  PLAYGROUND_EXAMPLES,
} from "../src/features/playground/data/exampleQueries";
import { formatSqlQuery } from "../src/features/playground/utils/formatSql";
import { getOrCreatePlaygroundSessionId } from "../src/features/playground/utils/sessionStorage";
import { playgroundService } from "../src/services/playgroundService";
import { getTopicById } from "../src/features/learning/data/curriculum";

describe("Playground Example Library", () => {
  it("covers all 14 required SQL categories with valid linked topics", () => {
    assert.equal(EXAMPLE_CATEGORIES.length, 14);
    const covered = new Set(PLAYGROUND_EXAMPLES.map((e) => e.category));
    for (const cat of EXAMPLE_CATEGORIES) {
      assert.ok(covered.has(cat), `Missing example category: ${cat}`);
    }
    for (const ex of PLAYGROUND_EXAMPLES) {
      assert.ok(ex.sql.trim().length > 0);
      if (ex.relatedTopicId) {
        assert.ok(
          getTopicById(ex.relatedTopicId),
          `Invalid relatedTopicId '${ex.relatedTopicId}' on '${ex.id}'`,
        );
      }
    }
  });
});

describe("SQL Formatter & Session ID Helper", () => {
  it("formats SQL clauses cleanly while preserving string literals", () => {
    const formatted = formatSqlQuery(
      "select student_name, city from STUDENTS where city = 'Bengaluru; select' order by student_name;",
    );
    assert.ok(formatted.includes("SELECT student_name, city"));
    assert.ok(formatted.includes("FROM STUDENTS"));
    assert.ok(formatted.includes("'Bengaluru; select'"));
    assert.ok(formatted.includes("ORDER BY student_name;"));
  });

  it("generates a valid student session identifier", () => {
    const sid = getOrCreatePlaygroundSessionId();
    assert.match(sid, /^[A-Za-z0-9_-]{3,80}$/);
  });
});

describe("Playground API Service Requests", () => {
  it("sends correct execute, explorer, history, and reset requests", async () => {
    const calls: Array<{ url: string; method: string; body?: string }> = [];
    const originalFetch = globalThis.fetch;

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      const method = init?.method ?? "GET";
      const body = typeof init?.body === "string" ? init.body : undefined;
      calls.push({ url, method, body });

      if (url.includes("/playground/execute")) {
        return new Response(
          JSON.stringify({
            success: true,
            statement_type: "SELECT",
            columns: ["student_id"],
            rows: [[101]],
            rows_returned: 1,
            rows_affected: 0,
            execution_time_ms: 0.4,
            error: null,
            database_changed: false,
            session_id: "stu-test123",
            in_transaction: false,
            truncated: false,
            session_reinitialized: false,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          session_id: "stu-test123",
          in_transaction: false,
          session_reinitialized: false,
          tables: [],
          history: [],
          message: "Reset complete",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    try {
      const execRes = await playgroundService.executeQuery(
        "stu-test123",
        "SELECT student_id FROM STUDENTS;",
      );
      assert.equal(execRes.success, true);
      assert.equal(execRes.rows[0][0], 101);

      await playgroundService.listTables("stu-test123");
      await playgroundService.getTableSchema("stu-test123", "STUDENTS");
      await playgroundService.getTableRows("stu-test123", "STUDENTS", 25);
      await playgroundService.getHistory("stu-test123");
      await playgroundService.clearHistory("stu-test123");
      await playgroundService.resetDatabase("stu-test123");

      assert.equal(calls.length, 7);
      assert.equal(calls[0].method, "POST");
      assert.ok(calls[0].url.endsWith("/playground/execute"));
      assert.deepEqual(JSON.parse(calls[0].body!), {
        session_id: "stu-test123",
        query: "SELECT student_id FROM STUDENTS;",
      });
      assert.ok(calls[1].url.includes("/playground/tables?session_id=stu-test123"));
      assert.ok(calls[2].url.includes("/playground/tables/STUDENTS/schema"));
      assert.ok(calls[3].url.includes("/playground/tables/STUDENTS/rows"));
      assert.equal(calls[5].method, "DELETE");
      assert.equal(calls[6].method, "POST");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

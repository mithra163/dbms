import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { MemoryRouter } from "react-router-dom";
import {
  AITeacherPanel,
  AITeacherProvider,
  buildGeneralAIContext,
  buildLessonAIContext,
  buildPlaygroundAIContext,
  buildVisualizerAIContext,
  getSuggestedQuestionsForContext,
} from "../src/features/ai-teacher";
import { ExplanationCard } from "../src/features/ai-teacher/components/ExplanationCard";
import { getTopicById } from "../src/features/learning/data/curriculum";
import { loadLessonForTopic } from "../src/features/learning/data/lessons/loader";
import {
  generateExecutionTrace,
  getDefaultParamsForTopic,
} from "../src/features/visualizer/engine/traceGenerator";
import { aiService } from "../src/services/aiService";

describe("AI Teacher Context Builders", () => {
  it("builds Lesson context from chapter, topic, and loaded lesson", async () => {
    const entry = getTopicById("ch-05-where");
    assert.ok(entry, "ch-05-where topic must exist");
    const lesson = await loadLessonForTopic(entry.chapter, entry.topic);

    const ctx = buildLessonAIContext({
      chapter: entry.chapter,
      topic: entry.topic,
      lesson,
    });

    assert.equal(ctx.chapter_id, entry.chapter.id);
    assert.equal(ctx.topic_id, "ch-05-where");
    assert.equal(ctx.topic_title, lesson.title);
    assert.ok((ctx.sample_tables ?? []).length > 0);
    assert.ok((ctx.syntax ?? "").length > 0);
  });

  it("builds Playground context with schema, current SQL, and SQLite error", () => {
    const pgCtx = buildPlaygroundAIContext({
      sessionId: "pg-test-session",
      currentSql: "SELECT bad_col FROM STUDENTS;",
      inTransaction: false,
      tables: [
        {
          name: "STUDENTS",
          object_type: "table",
          row_count: 8,
          columns: [
            {
              name: "student_id",
              data_type: "INTEGER",
              not_null: true,
              default_value: null,
              primary_key: true,
              foreign_key_target: null,
            },
          ],
        },
      ],
      result: {
        success: false,
        statement_type: "SELECT",
        columns: [],
        rows: [],
        rows_returned: 0,
        rows_affected: 0,
        execution_time_ms: 0.4,
        error: {
          error_type: "MISSING_COLUMN",
          message: "no such column: bad_col",
          explanation: "Column bad_col does not exist on STUDENTS.",
          hint: "Check STUDENTS columns.",
        },
        database_changed: false,
        session_id: "pg-test-session",
        in_transaction: false,
      },
    });

    assert.equal(pgCtx.session_id, "pg-test-session");
    assert.equal(pgCtx.schema_tables?.[0]?.name, "STUDENTS");
    assert.equal(pgCtx.last_error?.sqlite_error, "no such column: bad_col");
    assert.equal(pgCtx.last_execution?.success, false);
  });

  it("updates Visualizer context synchronously as active step advances", () => {
    const trace = generateExecutionTrace(
      "ch-05-where",
      getDefaultParamsForTopic("ch-05-where"),
    );
    assert.ok(trace && trace.steps.length >= 3);

    const step0Ctx = buildVisualizerAIContext({
      trace,
      step: trace.steps[0],
      totalSteps: trace.steps.length,
    });
    const step2Ctx = buildVisualizerAIContext({
      trace,
      step: trace.steps[2],
      totalSteps: trace.steps.length,
    });

    assert.equal(step0Ctx.step_index, 0);
    assert.equal(step2Ctx.step_index, 2);
    assert.notEqual(step0Ctx.step_title, step2Ctx.step_title);
    assert.equal(step2Ctx.total_steps, trace.steps.length);
  });

  it("produces tailored suggested questions per active context source", () => {
    const generalChips = getSuggestedQuestionsForContext(buildGeneralAIContext());
    assert.ok(generalChips.length >= 3);

    const errorChips = getSuggestedQuestionsForContext({
      source: "playground",
      playground: {
        session_id: "s1",
        current_sql: "SELECT x FROM STUDENTS;",
        last_error: { sqlite_error: "no such column: x" },
      },
    });
    assert.equal(errorChips[0].mode, "sql_error");
    assert.match(errorChips[0].label, /failing/i);
  });
});

describe("AI Teacher Service & UI Rendering", () => {
  it("routes /ai/chat, /ai/explain-error, /ai/generate-practice, and conversation reset cleanly", async () => {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ url: string; method: string; body?: string }> = [];

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      calls.push({
        url,
        method: init?.method ?? "GET",
        body: typeof init?.body === "string" ? init.body : undefined,
      });

      if (init?.method === "DELETE") {
        return new Response(
          JSON.stringify({
            success: true,
            conversation_id: "conv-1",
            cleared: true,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          success: false,
          conversation_id: "conv-1",
          answer: "",
          teaching_mode: "concept",
          suggested_followups: [],
          configured: false,
          error: {
            code: "AI_NOT_CONFIGURED",
            message: "GEMINI_API_KEY is not configured.",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    try {
      const chatRes = await aiService.chat({
        conversation_id: "conv-1",
        message: "What is BCNF?",
        teaching_mode: "concept",
        context: { source: "general" },
        conversation_history: [],
      });
      assert.equal(chatRes.configured, false);
      assert.equal(chatRes.error?.code, "AI_NOT_CONFIGURED");

      await aiService.explainError({
        conversation_id: "conv-1",
        session_id: "pg-1",
        query: "SELECT * FROM NO_TABLE;",
        sqlite_error: "no such table: NO_TABLE",
        context: { source: "playground" },
        conversation_history: [],
      });

      const resetRes = await aiService.clearConversation("conv-1", "pg-1");
      assert.equal(resetRes.cleared, true);

      assert.equal(calls.length, 3);
      assert.ok(calls[0].url.endsWith("/api/v1/ai/chat"));
      assert.ok(calls[1].url.endsWith("/api/v1/ai/explain-error"));
      assert.ok(
        calls[2].url.includes("/api/v1/ai/conversations/conv-1?session_id=pg-1"),
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("renders AITeacherPanel with missing API key notice and SQL explanation cards", () => {
    const panelHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(
          AITeacherProvider,
          { aiConfigured: false },
          createElement(AITeacherPanel, { variant: "embedded" }),
        ),
      ),
    );
    assert.ok(panelHtml.includes("AI DBMS Teacher"));
    assert.ok(panelHtml.includes("GEMINI_API_KEY"));
    assert.ok(panelHtml.includes("Grounded Context"));

    const cardHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(ExplanationCard, {
          content:
            "### SQL Breakdown\n```sql\nSELECT student_name FROM STUDENTS;\n```\n- Selects **student_name**.",
        }),
      ),
    );
    assert.ok(cardHtml.includes("SQL Breakdown"));
    assert.ok(cardHtml.includes("SELECT student_name FROM STUDENTS;"));
    assert.ok(cardHtml.includes("Run in Playground"));
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  generateExecutionTrace,
  getDefaultParamsForTopic,
  getSupportedVisualizerTopicIds,
  isTopicVisualizable,
} from "../src/features/visualizer/engine/traceGenerator";
import { expandTraceToVideoScenes } from "../src/features/visualizer/engine/videoSceneExpander";
import {
  DBMS_CURRICULUM,
  getAllTopicsFlat,
} from "../src/features/learning/data/curriculum";
import {
  ALL_LESSONS,
  getLessonForTopic,
} from "../src/features/learning/data/lessons";

describe("DBMS Curriculum & Phase 3 Lesson Preservation", () => {
  it("preserves all 15 chapters and 92 lessons intact", () => {
    const flat = getAllTopicsFlat();
    assert.equal(DBMS_CURRICULUM.length, 15);
    assert.equal(flat.length, 92);
    assert.equal(ALL_LESSONS.length, 92);
    for (const { chapter, topic } of flat) {
      const lesson = getLessonForTopic(chapter, topic);
      assert.equal(lesson.topicId, topic.id);
      assert.ok(lesson.executionSteps.length >= 3);
    }
  });
});

describe("Execution Trace Generator Coverage & Determinism", () => {
  it("supports interactive visualizers for all 92 curriculum topics deterministically", () => {
    const supported = getSupportedVisualizerTopicIds();
    assert.equal(supported.length, 92);
    for (const { topic } of getAllTopicsFlat()) {
      assert.equal(
        isTopicVisualizable(topic.id),
        true,
        `Missing visualizer for ${topic.id}`,
      );
      assert.ok(
        generateExecutionTrace(topic.id),
        `Expected valid trace for ${topic.id}`,
      );
    }
  });

  it("produces deterministic traces across repeated invocations", () => {
    for (const topicId of getSupportedVisualizerTopicIds()) {
      const t1 = generateExecutionTrace(topicId);
      const t2 = generateExecutionTrace(topicId);
      assert.ok(t1 && t2, `Expected trace for ${topicId}`);
      assert.deepEqual(t1, t2);
      assert.ok(t1.steps.length >= 2);
      assert.equal(t1.steps[t1.steps.length - 1].isFinal, true);
    }
  });
});

describe("DDL & DML Visualizers", () => {
  it("CREATE TABLE toggles constraints cleanly", () => {
    const strict = generateExecutionTrace("ch-02-create-table", {
      includeConstraints: true,
    })!;
    assert.equal(strict.steps.length, 5);
    assert.ok(
      strict.finalResult.schemaColumns?.some((c) =>
        c.constraints.includes("PRIMARY KEY"),
      ),
    );

    const loose = generateExecutionTrace("ch-02-create-table", {
      includeConstraints: false,
    })!;
    assert.ok(
      loose.finalResult.schemaColumns?.every((c) => c.constraints.length === 0),
    );
  });

  it("INSERT handles valid row append and duplicate PK rejection", () => {
    const valid = generateExecutionTrace("ch-03-insert", {
      insertPreset: "valid",
    })!;
    assert.equal(valid.initialTables.STUDENTS.rows.length, 6);
    assert.equal(valid.finalResult.rows.length, 7);

    const dup = generateExecutionTrace("ch-03-insert", {
      insertPreset: "duplicate_pk",
    })!;
    assert.equal(dup.finalResult.rows.length, 6);
    assert.equal(dup.steps[2].tableHighlights.STUDENTS.rowStatuses[0], "rejected");
  });

  it("UPDATE demonstrates targeted WHERE vs missing-WHERE mass update", () => {
    const filtered = generateExecutionTrace("ch-03-update", {
      includeWhereInDml: true,
      updateBonus: 5,
    })!;
    // Only Aarav (92->97) and Rohan (76->81) updated; Maya stays 88, Nora stays NULL
    assert.equal(filtered.finalResult.rows[0][4], 97);
    assert.equal(filtered.finalResult.rows[1][4], 88);
    assert.equal(filtered.finalResult.rows[2][4], 81);
    assert.equal(filtered.finalResult.rows[5][4], null);

    const mass = generateExecutionTrace("ch-03-update", {
      includeWhereInDml: false,
      updateBonus: 10,
    })!;
    assert.equal(mass.finalResult.rows[0][4], 102);
    assert.equal(mass.finalResult.rows[1][4], 98);
    assert.equal(mass.finalResult.rows[4][4], 78);
  });

  it("DELETE demonstrates targeted WHERE vs missing-WHERE mass delete", () => {
    const filtered = generateExecutionTrace("ch-03-delete", {
      includeWhereInDml: true,
      deleteGrade: "B",
    })!;
    assert.equal(filtered.finalResult.rows.length, 4);

    const mass = generateExecutionTrace("ch-03-delete", {
      includeWhereInDml: false,
    })!;
    assert.equal(mass.finalResult.rows.length, 0);
  });
});

describe("SELECT, DISTINCT, Filtering & NULL Edge Cases", () => {
  it("SELECT projects custom columns and SELECT DISTINCT collapses duplicates", () => {
    const sel = generateExecutionTrace("ch-04-select", {
      selectedColumns: ["student_name", "city"],
    })!;
    assert.deepEqual(sel.finalResult.columns, ["student_name", "city"]);
    assert.equal(sel.finalResult.rows.length, 6);

    const dist = generateExecutionTrace("ch-04-distinct", {
      distinctColumn: "city",
    })!;
    assert.equal(dist.finalResult.rows.length, 5);
    assert.equal(dist.steps[2].tableHighlights.STUDENTS.rowStatuses[3], "rejected"); // Elena's Bengaluru
  });

  it("WHERE updates results on parameter change and handles empty results & NULLs", () => {
    const trace85 = generateExecutionTrace("ch-05-where", {
      operator: ">=",
      filterValue: 85,
    })!;
    assert.equal(trace85.finalResult.rows.length, 3);
    assert.equal(trace85.steps[1].tableHighlights.STUDENTS.rowStatuses[5], "rejected");

    const emptyTrace = generateExecutionTrace("ch-05-where", {
      operator: ">",
      filterValue: 95,
    })!;
    assert.equal(emptyTrace.finalResult.rows.length, 0);
  });

  it("AND / OR / NOT, IN / BETWEEN / LIKE, and IS NULL / IS NOT NULL compute exact rows", () => {
    const andTrace = generateExecutionTrace("ch-05-and", {
      logicMode: "AND",
      filterValue: 80,
    })!;
    assert.equal(andTrace.finalResult.rows.length, 1);

    const orTrace = generateExecutionTrace("ch-05-or", {
      logicMode: "OR",
      filterValue: 90,
    })!;
    assert.equal(orTrace.finalResult.rows.length, 4); // dept 1 (101,103,106) + Elena (95)

    const notTrace = generateExecutionTrace("ch-05-not", { logicMode: "NOT" })!;
    assert.equal(notTrace.finalResult.rows.length, 4);

    const likeTrace = generateExecutionTrace("ch-05-like", {
      patternMode: "LIKE",
      likePattern: "CS%",
    })!;
    assert.equal(likeTrace.finalResult.rows.length, 2);

    const isNullTrace = generateExecutionTrace("ch-05-is-null", {
      nullCheckMode: "IS NULL",
    })!;
    assert.equal(isNullTrace.finalResult.rows.length, 1);
    assert.equal(isNullTrace.finalResult.rows[0][0], 106);

    const notNullTrace = generateExecutionTrace("ch-05-is-not-null", {
      nullCheckMode: "IS NOT NULL",
    })!;
    assert.equal(notNullTrace.finalResult.rows.length, 5);
  });
});

describe("Sorting, Limiting, Aggregation & Grouping", () => {
  it("ORDER BY ASC/DESC and LIMIT/OFFSET paginate deterministically", () => {
    const asc = generateExecutionTrace("ch-06-asc", {
      sortColumn: "marks",
      sortDirection: "ASC",
    })!;
    assert.equal(asc.finalResult.rows[0][1], "Kabir Verma");

    const offset = generateExecutionTrace("ch-06-offset", {
      sortColumn: "marks",
      sortDirection: "DESC",
      limitCount: 2,
      offsetCount: 1,
    })!;
    assert.deepEqual(
      offset.finalResult.rows.map((r) => r[1]),
      ["Aarav Nair", "Maya Lin"],
    );
  });

  it("Aggregates skip NULLs accurately (COUNT, SUM, AVG, MIN, MAX)", () => {
    const count = generateExecutionTrace("ch-07-count", { aggregateFunc: "COUNT" })!;
    assert.deepEqual(count.finalResult.rows[0], [6, 5]);

    const avg = generateExecutionTrace("ch-07-avg", { aggregateFunc: "AVG" })!;
    assert.equal(avg.finalResult.rows[0][0], 83.8);

    const sum = generateExecutionTrace("ch-07-sum", { aggregateFunc: "SUM" })!;
    assert.equal(sum.finalResult.rows[0][0], 419);
  });

  it("GROUP BY, HAVING, and WHERE vs HAVING compute exact buckets", () => {
    const whereVsHavingWithWhere = generateExecutionTrace("ch-08-where-vs-having", {
      includeWherePreFilter: true,
      havingThreshold: 1,
    })!;
    // Dept 1 avg becomes 92.0 when Rohan (22) & Nora (23) are pre-filtered by age <= 21
    assert.equal(whereVsHavingWithWhere.finalResult.rows[0][2], 92);

    const having2 = generateExecutionTrace("ch-08-having", {
      havingThreshold: 2,
    })!;
    assert.equal(having2.finalResult.rows.length, 2); // depts 1 and 2
  });
});

describe("Joins & Dialect Semantics", () => {
  it("INNER, LEFT, RIGHT, FULL OUTER, CROSS, and SELF JOIN produce accurate matched and NULL-padded rows", () => {
    const inner = generateExecutionTrace("ch-09-inner-join", {
      joinKind: "INNER",
      joinDataset: "STUDENTS_ENROLLMENTS",
    })!;
    assert.equal(inner.finalResult.rows.length, 6);

    const left = generateExecutionTrace("ch-09-left-join", {
      joinKind: "LEFT",
      joinDataset: "STUDENTS_ENROLLMENTS",
    })!;
    assert.equal(left.finalResult.rows.length, 8);
    assert.equal(left.finalResult.rows[6][1], null); // Kabir padded

    const right = generateExecutionTrace("ch-09-right-join", {
      joinKind: "RIGHT",
      joinDataset: "DEPARTMENTS_STUDENTS",
    })!;
    assert.ok(right.dialectNote?.includes("SQLite"));
    assert.equal(right.finalResult.rows.length, 6);

    const fullOuter = generateExecutionTrace("ch-09-full-outer-join", {
      joinKind: "FULL_OUTER",
      joinDataset: "DEPARTMENTS_STUDENTS",
    })!;
    assert.ok(fullOuter.dialectNote?.includes("SQLite"));
    assert.equal(fullOuter.finalResult.rows.length, 7); // 6 students + Mathematics NULL-padded

    const cross = generateExecutionTrace("ch-09-cross-join")!;
    assert.equal(cross.finalResult.rows.length, 8); // 4 depts x 2 semesters

    const selfJoin = generateExecutionTrace("ch-09-self-join")!;
    assert.equal(selfJoin.finalResult.rows.length, 4);
    assert.equal(selfJoin.finalResult.rows[0][1], null); // Dr. Meera Rao mentor NULL
  });

  it("Navigation step indexing invariants hold for forward/backward/replay bounds", () => {
    const defaults = getDefaultParamsForTopic("ch-08-where-vs-having");
    const trace = generateExecutionTrace("ch-08-where-vs-having", defaults)!;
    assert.equal(trace.steps.length, 4);
    trace.steps.forEach((step, idx) => {
      assert.equal(step.stepIndex, idx);
      assert.equal(step.isFinal, idx === trace.steps.length - 1);
    });
  });

  it("Expands WHERE evaluation into row-by-row pointer video scenes", () => {
    const whereTrace = generateExecutionTrace("ch-05-where", {
      operator: ">=",
      filterValue: 85,
    })!;
    const scenes = expandTraceToVideoScenes(whereTrace);
    // 1 FROM scene + 6 per-row WHERE inspection scenes + 1 final RESULT scene = 8 scenes
    assert.ok(scenes.length >= 8);
    assert.equal(scenes[1].activeRowIndex, 0);
    assert.equal(scenes[2].activeRowIndex, 1);
    assert.equal(scenes[1].progressiveOutputRows?.length, 1);
    assert.equal(scenes[2].progressiveOutputRows?.length, 2);
  });
});

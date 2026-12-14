import type {
  AIContextPayload,
  LessonContextPayload,
  PlaygroundContextPayload,
  TeachingMode,
  VisualizerStepContextPayload,
} from "@/types/ai";
import type { Chapter, Topic } from "@/types/curriculum";
import type { LessonContent } from "@/types/lesson";
import type { PlaygroundExecuteResponse, TableSummary } from "@/types/playground";
import type { ExecutionStep, ExecutionTrace } from "@/types/visualizer";

export function buildLessonAIContext(params: {
  chapter: Chapter;
  topic: Topic;
  lesson: LessonContent;
}): LessonContextPayload {
  const { chapter, topic, lesson } = params;
  return {
    chapter_id: chapter.id,
    chapter_title: chapter.title,
    topic_id: topic.id,
    topic_title: lesson.title,
    level: chapter.level,
    lesson_summary: `${lesson.simpleDefinition} ${lesson.explanation}`.slice(
      0,
      2000,
    ),
    syntax: lesson.generalSyntax.slice(0, 1800),
    sample_tables: lesson.universityTableIds.slice(0, 8),
    current_example_sql: lesson.workedExamples[0]?.sqlQuery.slice(0, 1800),
  };
}

export function buildPlaygroundAIContext(params: {
  sessionId: string;
  currentSql: string;
  inTransaction: boolean;
  tables: TableSummary[];
  result: PlaygroundExecuteResponse | null;
}): PlaygroundContextPayload {
  const { sessionId, currentSql, inTransaction, tables, result } = params;

  return {
    session_id: sessionId,
    current_sql: currentSql.slice(0, 3800),
    in_transaction: inTransaction,
    schema_tables: tables.slice(0, 15).map((tbl) => ({
      name: tbl.name,
      row_count: tbl.row_count,
      columns: tbl.columns.slice(0, 25).map((col) => ({
        name: col.name,
        data_type: col.data_type,
        is_primary_key: col.primary_key,
      })),
    })),
    last_execution: result
      ? {
          success: result.success,
          statement_type: result.statement_type,
          columns: result.columns.slice(0, 25),
          rows: result.rows.slice(0, 10),
          rows_returned: result.rows_returned,
          rows_affected: result.rows_affected,
        }
      : undefined,
    last_error:
      result && !result.success && result.error
        ? {
            sqlite_error: result.error.message.slice(0, 900),
            error_type: result.error.error_type,
            friendly_explanation: result.error.explanation.slice(0, 900),
            hint: result.error.hint ?? undefined,
          }
        : undefined,
  };
}

export function buildVisualizerAIContext(params: {
  trace: ExecutionTrace;
  step: ExecutionStep;
  totalSteps: number;
}): VisualizerStepContextPayload {
  const { trace, step, totalSteps } = params;

  const inputTables = step.inputTableIds.slice(0, 4).map((tableId) => {
    const tbl = step.overrideTables?.[tableId] ?? trace.initialTables[tableId];
    if (!tbl) return { name: tableId };
    return {
      name: tbl.name,
      columns: tbl.columns.slice(0, 12),
      rows: tbl.rows.slice(0, 10),
    };
  });

  const highlightedRows: Record<string, Array<Record<string, unknown>>> = {};
  for (const [tableId, spec] of Object.entries(step.tableHighlights)) {
    highlightedRows[tableId] = Object.entries(spec.rowStatuses)
      .slice(0, 12)
      .map(([rowIndex, status]) => ({
        rowIndex: Number(rowIndex),
        status,
        highlightedColumns: spec.highlightedColumns,
      }));
  }

  return {
    trace_id: trace.traceId,
    trace_title: trace.title,
    sql_query: trace.sqlQuery.slice(0, 1800),
    operation_type: trace.operationType,
    step_index: step.stepIndex,
    total_steps: totalSteps,
    step_title: step.title,
    step_explanation: step.explanation.slice(0, 1800),
    logical_stage: step.logicalStage,
    input_tables: inputTables,
    highlighted_rows: highlightedRows,
    evaluated_conditions: step.evaluatedConditions
      .slice(0, 12)
      .map(
        (cond) =>
          `${cond.rowLabel}: ${cond.expression} -> ${cond.outcome} (${cond.detail})`,
      ),
    output_table: step.outputTable
      ? {
          name: step.outputTable.name,
          columns: step.outputTable.columns.slice(0, 12),
          rows: step.outputTable.rows.slice(0, 10),
        }
      : undefined,
  };
}

export function buildGeneralAIContext(): AIContextPayload {
  return { source: "general" };
}

export interface SuggestedPromptItem {
  label: string;
  prompt: string;
  mode: TeachingMode;
}

export function getSuggestedQuestionsForContext(
  context: AIContextPayload,
): SuggestedPromptItem[] {
  if (context.source === "visualizer" && context.visualizer) {
    return [
      {
        label: "Explain this step",
        prompt: `Explain what happens at step ${context.visualizer.step_index + 1} of ${context.visualizer.total_steps} (${context.visualizer.step_title ?? "current step"}).`,
        mode: "visualizer",
      },
      {
        label: "Why rejected / NULL?",
        prompt:
          "Why were certain rows rejected or shown as NULL in this visualizer step?",
        mode: "visualizer",
      },
      {
        label: "What happens next?",
        prompt:
          "What will the next logical SQL processing step do with these rows?",
        mode: "visualizer",
      },
    ];
  }

  if (context.source === "playground" && context.playground) {
    const prompts: SuggestedPromptItem[] = [
      {
        label: "Explain my query",
        prompt: context.playground.current_sql?.trim()
          ? `Explain my current SQL query clause by clause:\n${context.playground.current_sql}`
          : "Explain how SELECT, FROM, WHERE, and JOIN work together on the University Database.",
        mode: "query_explanation",
      },
    ];

    if (context.playground.last_error) {
      prompts.unshift({
        label: "Why is my query failing?",
        prompt: `Why is my query failing with "${context.playground.last_error.sqlite_error}" and how do I fix it?`,
        mode: "sql_error",
      });
    } else if (context.playground.last_execution?.success) {
      prompts.push({
        label: "Explain this output",
        prompt:
          "Explain why my last executed query produced those rows and columns.",
        mode: "query_explanation",
      });
    }

    prompts.push(
      {
        label: "Write another way",
        prompt:
          "How can I write or improve this SQL query cleanly in SQLite?",
        mode: "syntax",
      },
      {
        label: "Give me a hint",
        prompt:
          "Give me a progressive hint for improving my query without spoiling the full solution.",
        mode: "practice",
      },
    );
    return prompts;
  }

  if (context.source === "lesson" && context.lesson) {
    const topicTitle = context.lesson.topic_title ?? "this topic";
    return [
      {
        label: "Explain more simply",
        prompt: `Explain ${topicTitle} more simply as if I am completely new to databases.`,
        mode: "concept",
      },
      {
        label: "Explain the syntax",
        prompt: `Break down the syntax of ${topicTitle} component by component.`,
        mode: "syntax",
      },
      {
        label: "Another example",
        prompt: `Give me another worked example of ${topicTitle} using the University Database.`,
        mode: "concept",
      },
      {
        label: "Practice question",
        prompt: `Give me a Beginner practice question on ${topicTitle} without revealing the answer yet.`,
        mode: "practice",
      },
    ];
  }

  return [
    {
      label: "Primary vs Foreign Key",
      prompt:
        "Explain the difference between a Primary Key and a Foreign Key with a University Database example.",
      mode: "concept",
    },
    {
      label: "WHERE vs HAVING",
      prompt: "When should I use HAVING instead of WHERE in SQL?",
      mode: "concept",
    },
    {
      label: "INNER vs LEFT JOIN",
      prompt: "Explain INNER JOIN vs LEFT JOIN line by line on STUDENTS and ENROLLMENTS.",
      mode: "syntax",
    },
    {
      label: "Why normalization?",
      prompt: "Why do relational databases use normalization up to 3NF / BCNF?",
      mode: "concept",
    },
  ];
}

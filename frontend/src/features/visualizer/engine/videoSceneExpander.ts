import type {
  ExecutionStep,
  ExecutionTrace,
  LogicalStage,
  TableSnapshot,
} from "@/types/visualizer";

export interface VideoScene {
  sceneIndex: number;
  parentStepIndex: number;
  headline: string;
  subtitle: string;
  logicalStage: LogicalStage;
  actionBadge: string;
  actionTone: "info" | "success" | "danger" | "warning";
  actionLine1: string;
  actionLine2: string;
  activeTableId: string;
  activeRowIndex: number | null;
  secondaryTableId?: string;
  secondaryRowIndex?: number | null;
  sourceStep: ExecutionStep;
  progressiveOutputRows: Array<Array<string | number | null>> | null;
  progressiveStatusMap: Record<number, "neutral" | "evaluating" | "matched" | "rejected" | "inserted" | "updated" | "deleted" | "unmatched_padded">;
}

function getRowRowLabel(
  table: TableSnapshot | undefined,
  rowIndex: number,
): string {
  if (!table || !table.rows[rowIndex]) {
    return `Row #${rowIndex + 1}`;
  }
  const row = table.rows[rowIndex];
  const primary = row[1] ?? row[0] ?? `Row ${rowIndex + 1}`;
  return String(primary);
}

/**
 * Expand a deterministic ExecutionTrace into fine-grained video explainer scenes
 * (row-by-row pointer motion + ACTION box + progressive Output stream)
 * while leaving the underlying ExecutionTrace intact for unit tests and AI context.
 */
export function expandTraceToVideoScenes(trace: ExecutionTrace): VideoScene[] {
  const scenes: VideoScene[] = [];
  let sceneCounter = 0;

  for (const step of trace.steps) {
    const primaryId = step.inputTableIds[0] ?? Object.keys(trace.initialTables)[0] ?? "TABLE";
    const primaryTable = step.overrideTables?.[primaryId] ?? trace.initialTables[primaryId];
    const rowStatuses = step.tableHighlights[primaryId]?.rowStatuses ?? {};

    // Expand per-row WHERE / condition evaluation into individual moving-pointer scenes
    const conds = step.evaluatedConditions ?? [];
    if (
      !step.isFinal &&
      conds.length > 1 &&
      conds.length <= 10 &&
      primaryTable &&
      primaryTable.rows.length > 0 &&
      (step.logicalStage === "WHERE" || step.logicalStage === "SELECT")
    ) {
      const accumulatedRows: Array<Array<string | number | null>> = [];
      const runningStatuses: VideoScene["progressiveStatusMap"] = {};
      for (let i = 0; i < primaryTable.rows.length; i++) {
        runningStatuses[i] = "neutral";
      }

      conds.forEach((cond, idx) => {
        const targetRowIdx = Math.min(idx, primaryTable.rows.length - 1);
        const passed = cond.outcome === "TRUE" || cond.outcome === "APPLIED";
        const rowVal = primaryTable.rows[targetRowIdx];

        const snapshotStatuses: VideoScene["progressiveStatusMap"] = {
          ...runningStatuses,
          [targetRowIdx]: "evaluating",
        };

        if (passed && rowVal) {
          accumulatedRows.push([...rowVal]);
        }

        scenes.push({
          sceneIndex: sceneCounter++,
          parentStepIndex: step.stepIndex,
          headline: passed
            ? `Keep ${cond.rowLabel}`
            : `Skip ${cond.rowLabel}`,
          subtitle: `${cond.rowLabel}: ${cond.expression} -> ${cond.outcome}. ${cond.detail}`,
          logicalStage: step.logicalStage,
          actionBadge: `${cond.expression} -> ${cond.outcome}`,
          actionTone: passed ? "success" : cond.outcome === "UNKNOWN" ? "warning" : "danger",
          actionLine1: `Current row: ${cond.rowLabel}`,
          actionLine2: cond.detail,
          activeTableId: primaryId,
          activeRowIndex: targetRowIdx,
          sourceStep: step,
          progressiveOutputRows: accumulatedRows.map((r) => [...r]),
          progressiveStatusMap: snapshotStatuses,
        });

        runningStatuses[targetRowIdx] = passed ? "matched" : "rejected";
      });
      continue;
    }

    // Expand JOIN pairings row-by-row so students see left & right rows link one pair at a time
    const joins = step.joinConnections ?? [];
    if (
      !step.isFinal &&
      joins.length > 1 &&
      joins.length <= 10 &&
      primaryTable
    ) {
      const secondaryId = step.inputTableIds[1];
      joins.forEach((conn, idx) => {
        const leftIdx = Math.min(idx, Math.max(0, primaryTable.rows.length - 1));
        const isMatched = conn.status === "matched";
        scenes.push({
          sceneIndex: sceneCounter++,
          parentStepIndex: step.stepIndex,
          headline: isMatched
            ? `Match ${conn.leftLabel}`
            : `No match for ${conn.leftLabel}`,
          subtitle: conn.detail,
          logicalStage: step.logicalStage,
          actionBadge: isMatched ? "JOIN MATCH" : "NULL PAD",
          actionTone: isMatched ? "success" : "warning",
          actionLine1: `${conn.leftLabel} <-> ${conn.rightLabel ?? "NULL"}`,
          actionLine2: conn.detail,
          activeTableId: primaryId,
          activeRowIndex: leftIdx,
          secondaryTableId: secondaryId,
          secondaryRowIndex: isMatched ? Math.min(idx, 5) : null,
          sourceStep: step,
          progressiveOutputRows: step.outputTable?.rows.slice(0, idx + 1) ?? null,
          progressiveStatusMap: {
            ...rowStatuses,
            [leftIdx]: isMatched ? "matched" : "unmatched_padded",
          },
        });
      });
      continue;
    }

    // Standard single step frame (FROM, ORDER BY, GROUP BY, DML, RESULT, Schema, Normalization)
    const firstActiveRow = Object.entries(rowStatuses).find(
      ([, st]) => st === "evaluating" || st === "inserted" || st === "updated" || st === "deleted",
    );
    const activeIdx = firstActiveRow ? Number(firstActiveRow[0]) : null;
    const firstCond = conds[0];

    scenes.push({
      sceneIndex: sceneCounter++,
      parentStepIndex: step.stepIndex,
      headline: step.title,
      subtitle: step.explanation,
      logicalStage: step.logicalStage,
      actionBadge: firstCond
        ? `${firstCond.expression}`
        : step.isFinal
          ? "FINAL RESULT"
          : `${step.logicalStage} STAGE`,
      actionTone: step.isFinal
        ? "success"
        : firstCond?.outcome === "FALSE"
          ? "danger"
          : "info",
      actionLine1:
        activeIdx !== null
          ? `Focus: ${getRowRowLabel(primaryTable, activeIdx)}`
          : `Stage: ${step.logicalStage}`,
      actionLine2: firstCond ? firstCond.detail : step.explanation,
      activeTableId: primaryId,
      activeRowIndex: activeIdx,
      sourceStep: step,
      progressiveOutputRows: step.outputTable ? step.outputTable.rows : null,
      progressiveStatusMap: rowStatuses,
    });
  }

  if (scenes.length === 0 && trace.steps.length > 0) {
    const fallback = trace.steps[0];
    scenes.push({
      sceneIndex: 0,
      parentStepIndex: 0,
      headline: fallback.title,
      subtitle: fallback.explanation,
      logicalStage: fallback.logicalStage,
      actionBadge: fallback.logicalStage,
      actionTone: "info",
      actionLine1: fallback.title,
      actionLine2: fallback.explanation,
      activeTableId: fallback.inputTableIds[0] ?? "TABLE",
      activeRowIndex: null,
      sourceStep: fallback,
      progressiveOutputRows: fallback.outputTable?.rows ?? null,
      progressiveStatusMap: {},
    });
  }

  return scenes;
}

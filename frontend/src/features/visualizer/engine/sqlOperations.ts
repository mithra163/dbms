import { UNIVERSITY_TABLES, type UniversityTableId } from "@/features/learning/data/universityDatabase";
import type { DatabaseTable } from "@/types/lesson";
import type {
  AggregateFunctionName,
  ComparisonOperator,
  RowEvaluationStatus,
  SortDirection,
  TableSnapshot,
} from "@/types/visualizer";

export function toTableSnapshot(table: DatabaseTable): TableSnapshot {
  const pkCol = table.columns.find((c) => c.key === "PK")?.name;
  return {
    id: table.name,
    name: table.name,
    columns: table.columns.map((c) => c.name),
    primaryKey: pkCol,
    rows: table.rows.map((r) => [...r]),
    schemaColumns: table.columns.map((c) => {
      const constraints: string[] = [];
      if (c.key) constraints.push(c.key);
      if (c.nullable === false) constraints.push("NOT NULL");
      if (c.references) constraints.push(`REFERENCES ${c.references}`);
      return {
        name: c.name,
        dataType: c.dataType,
        constraints,
      };
    }),
  };
}

export function getUniSnapshot(id: UniversityTableId): TableSnapshot {
  return toTableSnapshot(UNIVERSITY_TABLES[id]);
}

export function compareNumeric(
  left: string | number | null,
  operator: ComparisonOperator,
  right: number,
): "TRUE" | "FALSE" | "UNKNOWN" {
  if (left === null || typeof left !== "number") {
    return "UNKNOWN";
  }
  switch (operator) {
    case "=":
      return left === right ? "TRUE" : "FALSE";
    case "<>":
      return left !== right ? "TRUE" : "FALSE";
    case ">":
      return left > right ? "TRUE" : "FALSE";
    case ">=":
      return left >= right ? "TRUE" : "FALSE";
    case "<":
      return left < right ? "TRUE" : "FALSE";
    case "<=":
      return left <= right ? "TRUE" : "FALSE";
  }
}

export function matchLikePattern(
  value: string | number | null,
  pattern: string,
): boolean {
  if (value === null) return false;
  const text = String(value);
  const regexSource =
    "^" +
    pattern
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/%/g, ".*")
      .replace(/_/g, ".") +
    "$";
  return new RegExp(regexSource, "i").test(text);
}

export function buildAllRowStatuses(
  rowCount: number,
  status: RowEvaluationStatus,
): Record<number, RowEvaluationStatus> {
  const map: Record<number, RowEvaluationStatus> = {};
  for (let i = 0; i < rowCount; i += 1) {
    map[i] = status;
  }
  return map;
}

export function projectRows(
  snapshot: TableSnapshot,
  selectedColumns: string[],
  rowIndices?: number[],
): TableSnapshot {
  const colIndices = selectedColumns.map((col) => snapshot.columns.indexOf(col));
  const indices =
    rowIndices ?? snapshot.rows.map((_row, idx) => idx);

  return {
    id: `${snapshot.id}_OUT`,
    name: `${snapshot.name} (Projected)`,
    columns: selectedColumns,
    rows: indices.map((rIdx) =>
      colIndices.map((cIdx) => (cIdx >= 0 ? snapshot.rows[rIdx][cIdx] : null)),
    ),
  };
}

export function sortSnapshotRows(
  rows: Array<Array<string | number | null>>,
  colIndex: number,
  direction: SortDirection,
): Array<Array<string | number | null>> {
  return [...rows].sort((a, b) => {
    const va = a[colIndex];
    const vb = b[colIndex];
    if (va === null && vb === null) return 0;
    if (va === null) return direction === "ASC" ? -1 : 1;
    if (vb === null) return direction === "ASC" ? 1 : -1;

    let cmp = 0;
    if (typeof va === "number" && typeof vb === "number") {
      cmp = va - vb;
    } else {
      cmp = String(va).localeCompare(String(vb));
    }
    return direction === "ASC" ? cmp : -cmp;
  });
}

export function computeAggregate(
  values: Array<string | number | null>,
  func: AggregateFunctionName,
  countStar = false,
): number | string | null {
  if (func === "COUNT") {
    if (countStar) return values.length;
    return values.filter((v) => v !== null).length;
  }

  const nonNullNumbers = values.filter(
    (v): v is number => typeof v === "number" && !Number.isNaN(v),
  );
  if (nonNullNumbers.length === 0) return null;

  switch (func) {
    case "SUM":
      return nonNullNumbers.reduce((acc, n) => acc + n, 0);
    case "AVG": {
      const total = nonNullNumbers.reduce((acc, n) => acc + n, 0);
      return Number((total / nonNullNumbers.length).toFixed(2));
    }
    case "MIN":
      return Math.min(...nonNullNumbers);
    case "MAX":
      return Math.max(...nonNullNumbers);
  }
}

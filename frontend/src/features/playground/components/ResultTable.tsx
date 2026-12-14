import { Table2 } from "lucide-react";

interface ResultTableProps {
  columns: string[];
  rows: Array<Array<string | number | null>>;
  emptyMessage?: string;
}

export function ResultTable({
  columns,
  rows,
  emptyMessage = "Query executed successfully and returned 0 rows.",
}: ResultTableProps) {
  if (columns.length === 0) {
    return null;
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-center">
        <Table2 className="h-5 w-5 text-slate-500" />
        <p className="mt-2 text-xs font-medium text-slate-300">{emptyMessage}</p>
        <p className="mt-1 font-mono text-[11px] text-slate-500">
          Columns: {columns.join(", ")}
        </p>
      </div>
    );
  }

  return (
    <div className="max-h-[380px] overflow-auto rounded-xl border border-slate-800 bg-slate-950">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900">
          <tr>
            <th className="w-12 border-r border-slate-800/80 px-3 py-2 font-mono text-[11px] font-medium text-slate-500">
              #
            </th>
            {columns.map((col, idx) => (
              <th
                key={`${col}-${idx}`}
                className="whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold text-slate-200"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-slate-900/50">
              <td className="border-r border-slate-800/80 px-3 py-2 font-mono text-[11px] text-slate-500">
                {rowIdx + 1}
              </td>
              {row.map((cell, colIdx) => (
                <td
                  key={colIdx}
                  className="whitespace-nowrap px-3.5 py-2 font-mono text-slate-200"
                >
                  {cell === null ? (
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] italic text-slate-500">
                      NULL
                    </span>
                  ) : (
                    String(cell)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

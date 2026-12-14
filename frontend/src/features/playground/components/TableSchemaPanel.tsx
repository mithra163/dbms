import { Eye, KeyRound, Link2 } from "lucide-react";
import type { TableSummary } from "@/types/playground";

interface TableSchemaPanelProps {
  table: TableSummary;
  onInspectRows: (tableName: string) => void;
}

export function TableSchemaPanel({
  table,
  onInspectRows,
}: TableSchemaPanelProps) {
  return (
    <div className="space-y-2 border-t border-slate-800/80 bg-slate-950/70 px-3 py-2.5">
      <ul className="space-y-1.5">
        {table.columns.map((col) => (
          <li
            key={col.name}
            className="flex items-start justify-between gap-2 text-xs"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 font-mono">
                <span className="truncate font-medium text-slate-200">
                  {col.name}
                </span>
                {col.primary_key ? (
                  <span
                    title="Primary Key"
                    className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1 py-0.5 text-[10px] font-semibold text-amber-300"
                  >
                    <KeyRound className="h-2.5 w-2.5" />
                    PK
                  </span>
                ) : null}
                {col.foreign_key_target ? (
                  <span
                    title={`Foreign Key -> ${col.foreign_key_target}`}
                    className="inline-flex items-center gap-0.5 rounded bg-cyan-500/15 px-1 py-0.5 text-[10px] font-semibold text-cyan-300"
                  >
                    <Link2 className="h-2.5 w-2.5" />
                    FK
                  </span>
                ) : null}
              </div>

              {col.foreign_key_target ? (
                <p className="font-mono text-[10px] text-slate-500">
                  -&gt; {col.foreign_key_target}
                </p>
              ) : null}
            </div>

            <div className="shrink-0 text-right font-mono text-[11px] text-slate-400">
              <span>{col.data_type}</span>
              {col.not_null ? (
                <span className="ml-1 text-[10px] text-slate-500">NN</span>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onInspectRows(table.name)}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
      >
        <Eye className="h-3.5 w-3.5 text-cyan-400" />
        <span>Inspect Rows ({table.row_count})</span>
      </button>
    </div>
  );
}

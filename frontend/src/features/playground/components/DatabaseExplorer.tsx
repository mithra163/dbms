import { useState } from "react";
import { ChevronDown, Database, RefreshCw, Table2, View } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { TableSchemaPanel } from "@/features/playground/components/TableSchemaPanel";
import type { TableSummary } from "@/types/playground";
import { cn } from "@/utils/cn";

interface DatabaseExplorerProps {
  tables: TableSummary[];
  isLoading: boolean;
  onRefresh: () => void;
  onInspectRows: (tableName: string) => void;
}

export function DatabaseExplorer({
  tables,
  isLoading,
  onRefresh,
  onInspectRows,
}: DatabaseExplorerProps) {
  const [expandedTables, setExpandedTables] = useState<string[]>([
    "STUDENTS",
    "DEPARTMENTS",
  ]);

  const toggleTable = (name: string) => {
    setExpandedTables((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name],
    );
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800/90 px-4 py-3">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-cyan-400" />
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Database Explorer
            </h3>
            <p className="font-mono text-[11px] text-slate-400">
              {tables.length} {tables.length === 1 ? "object" : "objects"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          title="Refresh schema and row counts"
          aria-label="Refresh Database Explorer"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-300 transition-colors hover:border-slate-700 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
        </button>
      </div>

      <div className="max-h-[540px] divide-y divide-slate-800/80 overflow-y-auto">
        {tables.length === 0 ? (
          <div className="p-4 text-xs text-slate-400">
            {isLoading
              ? "Loading session tables..."
              : "No tables found in this session."}
          </div>
        ) : (
          tables.map((table) => {
            const isOpen = expandedTables.includes(table.name);
            const Icon = table.object_type === "view" ? View : Table2;

            return (
              <div key={table.name}>
                <button
                  type="button"
                  onClick={() => toggleTable(table.name)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-900/70"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span className="truncate font-mono text-xs font-semibold text-slate-200">
                      {table.name}
                    </span>
                    {table.object_type === "view" ? (
                      <span className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[10px] text-slate-400">
                        VIEW
                      </span>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-md border border-slate-800 bg-slate-950 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                      {table.row_count}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-slate-500 transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                  </div>
                </button>

                {isOpen ? (
                  <TableSchemaPanel
                    table={table}
                    onInspectRows={onInspectRows}
                  />
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}

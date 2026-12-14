import { Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

interface ColumnHighlightProps {
  name: string;
  isHighlighted: boolean;
  isMuted: boolean;
  isPrimaryKey?: boolean;
}

export function ColumnHighlight({
  name,
  isHighlighted,
  isMuted,
  isPrimaryKey,
}: ColumnHighlightProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 font-mono text-xs font-semibold transition-colors",
        isHighlighted && "text-cyan-300",
        isMuted && "text-slate-500 line-through decoration-slate-600",
        !isHighlighted && !isMuted && "text-slate-200",
      )}
    >
      {isHighlighted ? (
        <Sparkles className="h-3 w-3 shrink-0 text-cyan-400" aria-hidden="true" />
      ) : null}
      <span>{name}</span>
      {isPrimaryKey ? (
        <span className="rounded bg-amber-500/15 px-1 py-0.5 text-[9px] text-amber-300">
          PK
        </span>
      ) : null}
    </div>
  );
}

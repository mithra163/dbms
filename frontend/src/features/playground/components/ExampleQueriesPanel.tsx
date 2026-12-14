import { useState } from "react";
import { BookOpen } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  EXAMPLE_CATEGORIES,
  PLAYGROUND_EXAMPLES,
} from "@/features/playground/data/exampleQueries";
import type { ExampleQueryCategory, ExampleQueryItem } from "@/types/playground";
import { cn } from "@/utils/cn";

interface ExampleQueriesPanelProps {
  onSelectExample: (example: ExampleQueryItem) => void;
}

export function ExampleQueriesPanel({
  onSelectExample,
}: ExampleQueriesPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ExampleQueryCategory
  >("All");

  const visibleExamples =
    selectedCategory === "All"
      ? PLAYGROUND_EXAMPLES
      : PLAYGROUND_EXAMPLES.filter((e) => e.category === selectedCategory);

  return (
    <Card className="p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Verified University DB Examples (Click to Load Into Editor)</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory("All")}
          className={cn(
            "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
            selectedCategory === "All"
              ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
              : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
          )}
        >
          All
        </button>
        {EXAMPLE_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={cn(
              "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
              selectedCategory === category
                ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200",
            )}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid max-h-[240px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
        {visibleExamples.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectExample(item)}
            className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-left transition-colors hover:border-cyan-500/40 hover:bg-slate-900"
          >
            <span className="block font-mono text-[10px] text-cyan-400">
              {item.category}
            </span>
            <span className="mt-0.5 block text-xs font-semibold text-slate-100">
              {item.title}
            </span>
            <span className="mt-1 block line-clamp-2 text-[11px] text-slate-400">
              {item.description}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

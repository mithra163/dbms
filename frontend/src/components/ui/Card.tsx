import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function Card({ children, className, interactive = false }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-slate-800/90 bg-slate-900/70",
        interactive &&
          "transition-colors duration-150 hover:border-slate-700 hover:bg-slate-900",
        className,
      )}
    >
      {children}
    </div>
  );
}

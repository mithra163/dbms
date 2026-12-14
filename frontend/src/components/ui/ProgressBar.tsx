import { cn } from "@/utils/cn";

interface ProgressBarProps {
  value: number;
  max?: number;
  size?: "sm" | "md";
  tone?: "cyan" | "emerald";
  label?: string;
  showPercentage?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  size = "md",
  tone = "cyan",
  label,
  showPercentage = false,
  className,
}: ProgressBarProps) {
  const percentage =
    max <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className={cn("space-y-1.5", className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-xs">
          {label ? <span className="text-slate-300">{label}</span> : <span />}
          {showPercentage ? (
            <span className="font-mono font-medium text-slate-300">
              {percentage}%
            </span>
          ) : null}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Learning progress"}
        className={cn(
          "w-full overflow-hidden rounded-full bg-slate-800/90",
          size === "sm" ? "h-1.5" : "h-2",
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300 ease-out",
            tone === "emerald" || percentage === 100
              ? "bg-emerald-400"
              : "bg-cyan-400",
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import type { LearningLevel } from "@/types/curriculum";

const LEVEL_TONE: Record<LearningLevel, BadgeTone> = {
  Beginner: "success",
  Intermediate: "accent",
  Advanced: "warning",
};

interface LevelBadgeProps {
  level: LearningLevel;
  className?: string;
}

export function LevelBadge({ level, className }: LevelBadgeProps) {
  return (
    <StatusBadge tone={LEVEL_TONE[level]} className={className}>
      {level}
    </StatusBadge>
  );
}

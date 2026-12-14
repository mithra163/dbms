import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface ReservedAreaCardProps {
  icon: LucideIcon;
  title: string;
  phaseLabel: string;
  description: string;
  capabilities: string[];
}

export function ReservedAreaCard({
  icon: Icon,
  title,
  phaseLabel,
  description,
  capabilities,
}: ReservedAreaCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between p-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-cyan-400">
            <Icon className="h-4 w-4" />
          </div>
          <StatusBadge tone="neutral">{phaseLabel}</StatusBadge>
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-100">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            {description}
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-1.5 border-t border-slate-800/80 pt-3">
        {capabilities.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 text-xs text-slate-300"
          >
            <span className="h-1 w-1 rounded-full bg-cyan-400" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

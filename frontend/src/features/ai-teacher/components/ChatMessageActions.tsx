import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface ChatMessageActionsProps {
  content: string;
  contextSummary?: string | null;
}

export function ChatMessageActions({
  content,
  contextSummary,
}: ChatMessageActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-1.5 text-[10px] text-slate-500">
      <span>{contextSummary ?? "DBMS Tutor"}</span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
      >
        {copied ? (
          <Check className="h-3 w-3 text-emerald-400" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

import { useState, type KeyboardEvent } from "react";
import { Send } from "lucide-react";

interface ChatInputProps {
  disabled?: boolean;
  placeholder?: string;
  onSend: (text: string) => void;
}

export function ChatInput({
  disabled,
  placeholder = "Ask about this DBMS concept, SQL query, error, or step...",
  onSend,
}: ChatInputProps) {
  const [draft, setDraft] = useState("");

  const submit = () => {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-slate-800/80 bg-slate-950/90 p-3">
      <div className="flex items-end gap-2 rounded-xl border border-slate-800 bg-slate-900/90 p-2 focus-within:border-cyan-500/50">
        <textarea
          rows={2}
          value={draft}
          disabled={disabled}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent px-1.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none sm:text-sm"
        />
        <button
          type="button"
          disabled={disabled || !draft.trim()}
          onClick={submit}
          aria-label="Send message to AI Teacher"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500 text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1.5 text-[10px] text-slate-500">
        Press <kbd className="rounded bg-slate-800 px-1 text-slate-300">Enter</kbd> to send ·{" "}
        <kbd className="rounded bg-slate-800 px-1 text-slate-300">Shift+Enter</kbd> for new line
      </p>
    </div>
  );
}

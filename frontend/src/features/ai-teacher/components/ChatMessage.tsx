import { Bot, User } from "lucide-react";
import { ChatMessageActions } from "@/features/ai-teacher/components/ChatMessageActions";
import { ExplanationCard } from "@/features/ai-teacher/components/ExplanationCard";
import type { ChatMessageItem } from "@/types/ai";

interface ChatMessageProps {
  message: ChatMessageItem;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-2.5">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-cyan-500/30 bg-cyan-500/12 px-3.5 py-2.5 text-xs leading-relaxed text-slate-100 sm:text-sm">
          <ExplanationCard content={message.content} />
        </div>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300">
          <User className="h-3.5 w-3.5" />
        </div>
      </div>
    );
  }

  const isError = Boolean(message.error);

  return (
    <div className="flex items-start gap-2.5">
      <div
        className={
          isError
            ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/15 text-rose-300"
            : "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
        }
      >
        <Bot className="h-3.5 w-3.5" />
      </div>

      <div
        className={
          isError
            ? "min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5"
            : "min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900/90 px-3.5 py-2.5"
        }
      >
        <ExplanationCard content={message.content} isError={isError} />
        {message.error?.hint ? (
          <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
            <strong>Configuration / Hint:</strong> {message.error.hint}
          </p>
        ) : null}
        {!isError ? (
          <ChatMessageActions
            content={message.content}
            contextSummary={message.contextSummary}
          />
        ) : null}
      </div>
    </div>
  );
}

import { MessageSquare, Plus, Trash2 } from "lucide-react";
import type { ConversationThread } from "@/types/ai";
import { cn } from "@/utils/cn";

interface ConversationHistoryProps {
  conversations: ConversationThread[];
  activeConversationId: string;
  onSelect: (conversationId: string) => void;
  onNewConversation: () => void;
  onClearActive: () => void;
}

export function ConversationHistory({
  conversations,
  activeConversationId,
  onSelect,
  onNewConversation,
  onClearActive,
}: ConversationHistoryProps) {
  return (
    <div className="space-y-2 border-b border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Conversations ({conversations.length})
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNewConversation}
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 hover:border-cyan-500/40 hover:text-cyan-200"
          >
            <Plus className="h-3 w-3" />
            <span>New</span>
          </button>
          <button
            type="button"
            onClick={onClearActive}
            title="Clear current conversation"
            className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {conversations.length > 1 ? (
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {conversations.map((thread) => (
            <button
              key={thread.conversationId}
              type="button"
              onClick={() => onSelect(thread.conversationId)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors",
                thread.conversationId === activeConversationId
                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200",
              )}
            >
              <MessageSquare className="h-3 w-3 shrink-0" />
              <span className="max-w-[140px] truncate">{thread.title}</span>
              <span className="font-mono text-[10px] opacity-70">
                ({thread.messages.length})
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

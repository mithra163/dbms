import { Bot, Sparkles } from "lucide-react";
import { useAITeacher } from "@/features/ai-teacher/context/AITeacherContext";

export function AITeacherButton() {
  const { isOpen, togglePanel, activeSource, activeConversation } =
    useAITeacher();

  const hasPinnedContext = activeSource !== "general";
  const count = activeConversation.messages.length;

  return (
    <button
      type="button"
      onClick={togglePanel}
      aria-label={isOpen ? "Close AI DBMS Teacher" : "Open AI DBMS Teacher"}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-cyan-500/40 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-slate-100 shadow-lg shadow-slate-950/60 backdrop-blur transition-colors hover:border-cyan-400 hover:bg-slate-800"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300">
        <Bot className="h-3.5 w-3.5" />
      </span>
      <span>AI Teacher</span>
      {hasPinnedContext ? (
        <span
          title={`Context attached: ${activeSource}`}
          className="inline-flex items-center gap-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300"
        >
          <Sparkles className="h-2.5 w-2.5" />
          <span>{activeSource}</span>
        </span>
      ) : null}
      {count > 0 ? (
        <span className="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {count}
        </span>
      ) : null}
    </button>
  );
}

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bot,
  History,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import { ChatInput } from "@/features/ai-teacher/components/ChatInput";
import { ChatMessage } from "@/features/ai-teacher/components/ChatMessage";
import { ContextIndicator } from "@/features/ai-teacher/components/ContextIndicator";
import { ConversationHistory } from "@/features/ai-teacher/components/ConversationHistory";
import { PracticeQuestionCard } from "@/features/ai-teacher/components/PracticeQuestionCard";
import { SuggestedQuestions } from "@/features/ai-teacher/components/SuggestedQuestions";
import { TypingIndicator } from "@/features/ai-teacher/components/TypingIndicator";
import { useAITeacher } from "@/features/ai-teacher/context/AITeacherContext";
import { cn } from "@/utils/cn";
import { useState } from "react";

interface AITeacherPanelProps {
  variant?: "drawer" | "embedded";
}

export function AITeacherPanel({ variant = "drawer" }: AITeacherPanelProps) {
  const {
    isOpen,
    isExpanded,
    isLoading,
    aiConfigured,
    activeMode,
    activeContext,
    availableSources,
    activeSource,
    activeConversation,
    conversations,
    lastError,
    closePanel,
    toggleExpanded,
    setActiveMode,
    setPreferredSource,
    sendMessage,
    requestPractice,
    clearActiveConversation,
    startNewConversation,
    selectConversation,
  } = useAITeacher();

  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeConversation.messages.length, isLoading]);

  const latestAssistant = [...activeConversation.messages]
    .reverse()
    .find((m) => m.role === "assistant" && !m.error);

  const panelInner = (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden bg-slate-950 text-slate-100",
        variant === "embedded"
          ? "min-h-[620px] rounded-xl border border-slate-800"
          : "border-l border-slate-800 shadow-2xl",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/80 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/15 text-cyan-300">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              AI DBMS Teacher
            </h3>
            <p className="font-mono text-[10px] text-slate-400">
              {aiConfigured === false
                ? "GEMINI_API_KEY not set on server"
                : aiConfigured === true
                  ? "Gemini SDK connected (Backend)"
                  : "Checking backend readiness..."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            title="Conversation history"
            className={cn(
              "rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100",
              showHistory && "bg-slate-800 text-cyan-300",
            )}
          >
            <History className="h-4 w-4" />
          </button>

          {variant === "drawer" ? (
            <>
              <button
                type="button"
                onClick={toggleExpanded}
                title={isExpanded ? "Compact width" : "Expand panel"}
                className="hidden rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 sm:inline-flex"
              >
                {isExpanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close AI Teacher panel"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Graceful missing key banner */}
      {aiConfigured === false ? (
        <div className="flex items-start gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[11px] text-amber-200">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <div>
            <strong>Server AI key missing:</strong> Set{" "}
            <code className="rounded bg-slate-900 px-1 font-mono">
              GEMINI_API_KEY
            </code>{" "}
            in <code className="rounded bg-slate-900 px-1 font-mono">backend/.env</code>{" "}
            to enable live tutoring. All lessons, visualizers, and SQLite
            execution remain active.
          </div>
        </div>
      ) : null}

      <ContextIndicator
        context={activeContext}
        availableSources={availableSources}
        activeSource={activeSource}
        onSelectSource={setPreferredSource}
      />

      {showHistory ? (
        <ConversationHistory
          conversations={conversations}
          activeConversationId={activeConversation.conversationId}
          onSelect={(id) => selectConversation(id)}
          onNewConversation={() => startNewConversation()}
          onClearActive={() => void clearActiveConversation()}
        />
      ) : null}

      <SuggestedQuestions
        context={activeContext}
        activeMode={activeMode}
        dynamicFollowups={
          activeConversation.messages.length > 0
            ? latestAssistant?.suggestedFollowups
            : undefined
        }
        disabled={isLoading}
        onSelectMode={setActiveMode}
        onAskQuestion={(prompt, mode) =>
          void sendMessage(prompt, { mode })
        }
      />

      {activeMode === "practice" ? (
        <PracticeQuestionCard
          disabled={isLoading}
          defaultDifficulty={activeContext.lesson?.level ?? "Beginner"}
          currentSql={
            activeContext.playground?.current_sql ??
            activeContext.lesson?.current_example_sql
          }
          onRequestPractice={(params) => void requestPractice(params)}
        />
      ) : null}

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
      >
        {activeConversation.messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-5 text-center space-y-2">
            <Bot className="mx-auto h-7 w-7 text-cyan-400" />
            <p className="text-sm font-medium text-slate-200">
              Ask your DBMS Teacher anything
            </p>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-slate-400">
              Your active{" "}
              <span className="font-mono text-cyan-300">{activeSource}</span>{" "}
              context is attached automatically. Select a suggested chip above
              or type your own question below.
            </p>
          </div>
        ) : (
          activeConversation.messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))
        )}

        {isLoading ? <TypingIndicator /> : null}
      </div>

      {lastError ? (
        <div className="border-t border-rose-500/30 bg-rose-500/10 px-4 py-2 text-[11px] text-rose-200">
          {lastError}
        </div>
      ) : null}

      <ChatInput
        disabled={isLoading}
        onSend={(text) => void sendMessage(text)}
      />
    </div>
  );

  if (variant === "embedded") {
    return panelInner;
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={closePanel}
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="AI DBMS Teacher Drawer"
            className={cn(
              "fixed inset-y-0 right-0 z-50 w-full",
              isExpanded ? "sm:w-[620px]" : "sm:w-[440px]",
            )}
          >
            {panelInner}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

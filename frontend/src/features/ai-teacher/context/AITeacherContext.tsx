import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { aiService } from "@/services/aiService";
import type {
  AIContextPayload,
  ChatMessageItem,
  ContextSource,
  ConversationThread,
  DifficultyLevel,
  LessonContextPayload,
  PlaygroundContextPayload,
  PracticeFormat,
  TeachingMode,
  VisualizerStepContextPayload,
} from "@/types/ai";

interface AITeacherContextValue {
  isOpen: boolean;
  isExpanded: boolean;
  isLoading: boolean;
  aiConfigured: boolean | null;
  activeMode: TeachingMode;
  activeContext: AIContextPayload;
  availableSources: ContextSource[];
  activeSource: ContextSource;
  activeConversation: ConversationThread;
  conversations: ConversationThread[];
  lastError: string | null;
  openPanel: (source?: ContextSource) => void;
  closePanel: () => void;
  togglePanel: () => void;
  toggleExpanded: () => void;
  setActiveMode: (mode: TeachingMode) => void;
  setPreferredSource: (source: ContextSource) => void;
  setLessonContext: (ctx: LessonContextPayload | null) => void;
  setPlaygroundContext: (ctx: PlaygroundContextPayload | null) => void;
  setVisualizerContext: (ctx: VisualizerStepContextPayload | null) => void;
  sendMessage: (
    text: string,
    options?: { mode?: TeachingMode; source?: ContextSource; open?: boolean },
  ) => Promise<void>;
  askExplainQuery: (query: string, question?: string) => Promise<void>;
  askExplainError: (
    query: string,
    sqliteError: string,
    question?: string,
  ) => Promise<void>;
  requestPractice: (params: {
    difficulty: DifficultyLevel;
    questionType: PracticeFormat;
    requestKind: "question" | "hint" | "solution";
    studentAttempt?: string;
  }) => Promise<void>;
  clearActiveConversation: () => Promise<void>;
  startNewConversation: (source?: ContextSource) => void;
  selectConversation: (conversationId: string) => void;
  clearError: () => void;
}

const AITeacherContext = createContext<AITeacherContextValue | null>(null);

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeThread(
  source: ContextSource,
  title: string,
  sessionId?: string,
): ConversationThread {
  return {
    conversationId: createId("conv"),
    title,
    source,
    sessionId,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
}

function defaultModeForSource(source: ContextSource): TeachingMode {
  if (source === "visualizer") return "visualizer";
  if (source === "playground") return "query_explanation";
  return "concept";
}

export function AITeacherProvider({
  children,
  aiConfigured = null,
}: {
  children: ReactNode;
  aiConfigured?: boolean | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const [lessonContext, setLessonContextState] =
    useState<LessonContextPayload | null>(null);
  const [playgroundContext, setPlaygroundContextState] =
    useState<PlaygroundContextPayload | null>(null);
  const [visualizerContext, setVisualizerContextState] =
    useState<VisualizerStepContextPayload | null>(null);

  const [preferredSource, setPreferredSource] =
    useState<ContextSource>("general");
  const [activeMode, setActiveMode] = useState<TeachingMode>("concept");

  const [conversations, setConversations] = useState<ConversationThread[]>(() => [
    makeThread("general", "DBMS Tutor Session"),
  ]);
  const [activeConversationId, setActiveConversationId] = useState<string>(
    () => conversations[0]?.conversationId ?? createId("conv"),
  );

  const availableSources = useMemo<ContextSource[]>(() => {
    const list: ContextSource[] = [];
    if (visualizerContext) list.push("visualizer");
    if (lessonContext) list.push("lesson");
    if (playgroundContext) list.push("playground");
    list.push("general");
    return list;
  }, [lessonContext, playgroundContext, visualizerContext]);

  const activeSource = useMemo<ContextSource>(() => {
    if (availableSources.includes(preferredSource)) {
      return preferredSource;
    }
    return availableSources[0] ?? "general";
  }, [availableSources, preferredSource]);

  const activeContext = useMemo<AIContextPayload>(() => {
    return {
      source: activeSource,
      lesson: lessonContext ?? undefined,
      playground: playgroundContext ?? undefined,
      visualizer: visualizerContext ?? undefined,
    };
  }, [activeSource, lessonContext, playgroundContext, visualizerContext]);

  const activeConversation = useMemo<ConversationThread>(() => {
    return (
      conversations.find((c) => c.conversationId === activeConversationId) ??
      conversations[0] ??
      makeThread("general", "DBMS Tutor Session")
    );
  }, [activeConversationId, conversations]);

  const setLessonContext = useCallback((ctx: LessonContextPayload | null) => {
    setLessonContextState(ctx);
    if (ctx) {
      setPreferredSource((prev) => (prev === "playground" ? "lesson" : prev === "general" ? "lesson" : prev));
    }
  }, []);

  const setPlaygroundContext = useCallback(
    (ctx: PlaygroundContextPayload | null) => {
      setPlaygroundContextState(ctx);
      if (ctx) {
        setPreferredSource("playground");
      }
    },
    [],
  );

  const setVisualizerContext = useCallback(
    (ctx: VisualizerStepContextPayload | null) => {
      setVisualizerContextState(ctx);
    },
    [],
  );

  const openPanel = useCallback(
    (source?: ContextSource) => {
      if (source) {
        setPreferredSource(source);
        setActiveMode(defaultModeForSource(source));
      }
      setIsOpen(true);
    },
    [],
  );

  const closePanel = useCallback(() => setIsOpen(false), []);
  const togglePanel = useCallback(() => setIsOpen((prev) => !prev), []);
  const toggleExpanded = useCallback(() => setIsExpanded((prev) => !prev), []);
  const clearError = useCallback(() => setLastError(null), []);

  const startNewConversation = useCallback(
    (source?: ContextSource) => {
      const targetSource = source ?? activeSource;
      const title =
        targetSource === "lesson" && lessonContext?.topic_title
          ? lessonContext.topic_title
          : targetSource === "playground"
            ? "Playground SQL Session"
            : targetSource === "visualizer" && visualizerContext?.trace_title
              ? visualizerContext.trace_title
              : "DBMS Tutor Session";

      const thread = makeThread(
        targetSource,
        title,
        playgroundContext?.session_id,
      );
      setConversations((prev) => [thread, ...prev.slice(0, 11)]);
      setActiveConversationId(thread.conversationId);
      setLastError(null);
    },
    [
      activeSource,
      lessonContext?.topic_title,
      playgroundContext?.session_id,
      visualizerContext?.trace_title,
    ],
  );

  const selectConversation = useCallback((conversationId: string) => {
    setActiveConversationId(conversationId);
    setLastError(null);
  }, []);

  const ensureThreadForSend = useCallback(
    (source: ContextSource): ConversationThread => {
      const currentSession = playgroundContext?.session_id;
      if (
        activeConversation.sessionId &&
        currentSession &&
        activeConversation.sessionId !== currentSession
      ) {
        // Never reuse a conversation owned by a different Playground session
        const fresh = makeThread(
          source,
          "Playground SQL Session",
          currentSession,
        );
        setConversations((prev) => [fresh, ...prev.slice(0, 11)]);
        setActiveConversationId(fresh.conversationId);
        return fresh;
      }
      return activeConversation;
    },
    [activeConversation, playgroundContext?.session_id],
  );

  const appendMessages = useCallback(
    (
      conversationId: string,
      titleHint: string,
      newMessages: ChatMessageItem[],
      source: ContextSource,
      sessionId?: string,
    ) => {
      setConversations((prev) => {
        const exists = prev.some((t) => t.conversationId === conversationId);
        if (!exists) {
          const created: ConversationThread = {
            conversationId,
            title: titleHint,
            source,
            sessionId,
            messages: newMessages,
            updatedAt: new Date().toISOString(),
          };
          return [created, ...prev.slice(0, 11)];
        }
        return prev.map((thread) => {
          if (thread.conversationId !== conversationId) return thread;
          const updatedTitle =
            thread.messages.length === 0 ? titleHint : thread.title;
          return {
            ...thread,
            title: updatedTitle,
            source,
            sessionId: thread.sessionId ?? sessionId,
            messages: [...thread.messages, ...newMessages],
            updatedAt: new Date().toISOString(),
          };
        });
      });
    },
    [],
  );

  const buildRequestContext = useCallback(
    (sourceOverride?: ContextSource): AIContextPayload => {
      const source = sourceOverride ?? activeSource;
      return {
        source,
        lesson: lessonContext ?? undefined,
        playground: playgroundContext ?? undefined,
        visualizer: visualizerContext ?? undefined,
      };
    },
    [activeSource, lessonContext, playgroundContext, visualizerContext],
  );

  const handleApiOutcome = useCallback(
    (
      thread: ConversationThread,
      userMessageText: string,
      mode: TeachingMode,
      source: ContextSource,
      resPromise: Promise<import("@/types/ai").AIChatResponse>,
    ) => {
      const userMsg: ChatMessageItem = {
        id: createId("msg-u"),
        role: "user",
        content: userMessageText,
        teachingMode: mode,
        createdAt: new Date().toISOString(),
      };

      const titleHint = userMessageText.replace(/\s+/g, " ").slice(0, 46);
      appendMessages(
        thread.conversationId,
        titleHint,
        [userMsg],
        source,
        playgroundContext?.session_id,
      );
      setIsLoading(true);
      setLastError(null);

      return resPromise
        .then((res) => {
          const assistantContent = res.success
            ? res.answer
            : res.error?.message ?? "Unable to generate a response.";
          const assistantMsg: ChatMessageItem = {
            id: createId("msg-a"),
            role: "assistant",
            content: assistantContent,
            teachingMode: res.teaching_mode,
            createdAt: new Date().toISOString(),
            contextSummary: res.context_summary,
            suggestedFollowups: res.suggested_followups,
            error: res.success ? null : res.error ?? null,
          };
          appendMessages(
            thread.conversationId,
            titleHint,
            [assistantMsg],
            source,
            playgroundContext?.session_id,
          );
          if (!res.success && res.error) {
            setLastError(
              res.error.hint
                ? `${res.error.message} ${res.error.hint}`
                : res.error.message,
            );
          }
        })
        .catch((err: unknown) => {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to contact the AI Teacher backend.";
          setLastError(message);
          appendMessages(
            thread.conversationId,
            titleHint,
            [
              {
                id: createId("msg-err"),
                role: "assistant",
                content: message,
                teachingMode: mode,
                createdAt: new Date().toISOString(),
                error: { code: "NETWORK_ERROR", message },
              },
            ],
            source,
            playgroundContext?.session_id,
          );
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [appendMessages, playgroundContext?.session_id],
  );

  const sendMessage = useCallback(
    async (
      text: string,
      options?: { mode?: TeachingMode; source?: ContextSource; open?: boolean },
    ) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      const targetSource = options?.source ?? activeSource;
      const targetMode = options?.mode ?? activeMode;
      if (options?.source) setPreferredSource(targetSource);
      if (options?.mode) setActiveMode(targetMode);
      if (options?.open) setIsOpen(true);

      const thread = ensureThreadForSend(targetSource);
      const historyPayload = thread.messages
        .filter((m) => !m.error)
        .slice(-14)
        .map((m) => ({ role: m.role, content: m.content }));

      await handleApiOutcome(
        thread,
        trimmed,
        targetMode,
        targetSource,
        aiService.chat({
          conversation_id: thread.conversationId,
          message: trimmed,
          teaching_mode: targetMode,
          context: buildRequestContext(targetSource),
          conversation_history: historyPayload,
          session_id: playgroundContext?.session_id,
        }),
      );
    },
    [
      activeMode,
      activeSource,
      buildRequestContext,
      ensureThreadForSend,
      handleApiOutcome,
      isLoading,
      playgroundContext?.session_id,
    ],
  );

  const askExplainQuery = useCallback(
    async (query: string, question?: string) => {
      const trimmed = query.trim();
      if (!trimmed || isLoading) return;
      const targetSource = playgroundContext ? "playground" : activeSource;
      setPreferredSource(targetSource);
      setActiveMode("query_explanation");
      setIsOpen(true);

      const thread = ensureThreadForSend(targetSource);
      const historyPayload = thread.messages
        .filter((m) => !m.error)
        .slice(-14)
        .map((m) => ({ role: m.role, content: m.content }));

      const displayPrompt = question?.trim()
        ? `${question.trim()}\n\`\`\`sql\n${trimmed}\n\`\`\``
        : `Explain this SQL query:\n\`\`\`sql\n${trimmed}\n\`\`\``;

      await handleApiOutcome(
        thread,
        displayPrompt,
        "query_explanation",
        targetSource,
        aiService.explainQuery({
          conversation_id: thread.conversationId,
          query: trimmed,
          question,
          context: buildRequestContext(targetSource),
          conversation_history: historyPayload,
          session_id: playgroundContext?.session_id,
        }),
      );
    },
    [
      activeSource,
      buildRequestContext,
      ensureThreadForSend,
      handleApiOutcome,
      isLoading,
      playgroundContext,
    ],
  );

  const askExplainError = useCallback(
    async (query: string, sqliteError: string, question?: string) => {
      const trimmedQuery = query.trim();
      const trimmedErr = sqliteError.trim();
      if (!trimmedQuery || !trimmedErr || isLoading) return;

      setPreferredSource("playground");
      setActiveMode("sql_error");
      setIsOpen(true);

      const thread = ensureThreadForSend("playground");
      const historyPayload = thread.messages
        .filter((m) => !m.error)
        .slice(-14)
        .map((m) => ({ role: m.role, content: m.content }));

      const displayPrompt = `Why did this query fail?\n\`\`\`sql\n${trimmedQuery}\n\`\`\`\nSQLite error: \`${trimmedErr}\``;

      await handleApiOutcome(
        thread,
        displayPrompt,
        "sql_error",
        "playground",
        aiService.explainError({
          conversation_id: thread.conversationId,
          query: trimmedQuery,
          sqlite_error: trimmedErr,
          question,
          context: buildRequestContext("playground"),
          conversation_history: historyPayload,
          session_id: playgroundContext?.session_id,
        }),
      );
    },
    [
      buildRequestContext,
      ensureThreadForSend,
      handleApiOutcome,
      isLoading,
      playgroundContext?.session_id,
    ],
  );

  const requestPractice = useCallback(
    async (params: {
      difficulty: DifficultyLevel;
      questionType: PracticeFormat;
      requestKind: "question" | "hint" | "solution";
      studentAttempt?: string;
    }) => {
      if (isLoading) return;
      setActiveMode("practice");
      setIsOpen(true);

      const thread = ensureThreadForSend(activeSource);
      const historyPayload = thread.messages
        .filter((m) => !m.error)
        .slice(-14)
        .map((m) => ({ role: m.role, content: m.content }));

      const labelMap = {
        question: `Generate a ${params.difficulty} ${params.questionType.replace("_", " ")} practice exercise`,
        hint: `Give me a progressive hint (${params.difficulty})`,
        solution: `Show the worked solution (${params.difficulty})`,
      };

      await handleApiOutcome(
        thread,
        labelMap[params.requestKind],
        "practice",
        activeSource,
        aiService.generatePractice({
          conversation_id: thread.conversationId,
          difficulty: params.difficulty,
          question_type: params.questionType,
          request_kind: params.requestKind,
          student_attempt: params.studentAttempt,
          context: buildRequestContext(activeSource),
          conversation_history: historyPayload,
          session_id: playgroundContext?.session_id,
        }),
      );
    },
    [
      activeSource,
      buildRequestContext,
      ensureThreadForSend,
      handleApiOutcome,
      isLoading,
      playgroundContext?.session_id,
    ],
  );

  const clearActiveConversation = useCallback(async () => {
    const cid = activeConversation.conversationId;
    setConversations((prev) =>
      prev.map((t) =>
        t.conversationId === cid
          ? { ...t, messages: [], updatedAt: new Date().toISOString() }
          : t,
      ),
    );
    setLastError(null);
    try {
      await aiService.clearConversation(cid, playgroundContext?.session_id);
    } catch {
      // Ignore network errors on reset so local UI clears cleanly
    }
  }, [activeConversation.conversationId, playgroundContext?.session_id]);

  const value: AITeacherContextValue = {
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
    openPanel,
    closePanel,
    togglePanel,
    toggleExpanded,
    setActiveMode,
    setPreferredSource,
    setLessonContext,
    setPlaygroundContext,
    setVisualizerContext,
    sendMessage,
    askExplainQuery,
    askExplainError,
    requestPractice,
    clearActiveConversation,
    startNewConversation,
    selectConversation,
    clearError,
  };

  return (
    <AITeacherContext.Provider value={value}>
      {children}
    </AITeacherContext.Provider>
  );
}

export function useAITeacher(): AITeacherContextValue {
  const ctx = useContext(AITeacherContext);
  if (!ctx) {
    throw new Error("useAITeacher must be used within an AITeacherProvider");
  }
  return ctx;
}

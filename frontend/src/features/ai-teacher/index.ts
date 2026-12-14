export { AITeacherButton } from "@/features/ai-teacher/components/AITeacherButton";
export { AITeacherPanel } from "@/features/ai-teacher/components/AITeacherPanel";
export { ChatInput } from "@/features/ai-teacher/components/ChatInput";
export { ChatMessage } from "@/features/ai-teacher/components/ChatMessage";
export { ChatMessageActions } from "@/features/ai-teacher/components/ChatMessageActions";
export { ContextIndicator } from "@/features/ai-teacher/components/ContextIndicator";
export { ConversationHistory } from "@/features/ai-teacher/components/ConversationHistory";
export { ExplanationCard } from "@/features/ai-teacher/components/ExplanationCard";
export { PracticeQuestionCard } from "@/features/ai-teacher/components/PracticeQuestionCard";
export { SuggestedQuestions } from "@/features/ai-teacher/components/SuggestedQuestions";
export { TypingIndicator } from "@/features/ai-teacher/components/TypingIndicator";
export {
  AITeacherProvider,
  useAITeacher,
} from "@/features/ai-teacher/context/AITeacherContext";
export {
  buildGeneralAIContext,
  buildLessonAIContext,
  buildPlaygroundAIContext,
  buildVisualizerAIContext,
  getSuggestedQuestionsForContext,
} from "@/features/ai-teacher/utils/contextBuilders";

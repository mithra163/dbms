import { requestRawJson } from "@/services/apiClient";
import type {
  AIChatRequest,
  AIChatResponse,
  ConversationResetResponse,
  ExplainErrorRequest,
  ExplainQueryRequest,
  GeneratePracticeRequest,
} from "@/types/ai";

export const aiService = {
  chat(payload: AIChatRequest, signal?: AbortSignal): Promise<AIChatResponse> {
    return requestRawJson<AIChatResponse>("POST", "/ai/chat", payload, signal);
  },

  explainQuery(
    payload: ExplainQueryRequest,
    signal?: AbortSignal,
  ): Promise<AIChatResponse> {
    return requestRawJson<AIChatResponse>(
      "POST",
      "/ai/explain-query",
      payload,
      signal,
    );
  },

  explainError(
    payload: ExplainErrorRequest,
    signal?: AbortSignal,
  ): Promise<AIChatResponse> {
    return requestRawJson<AIChatResponse>(
      "POST",
      "/ai/explain-error",
      payload,
      signal,
    );
  },

  generatePractice(
    payload: GeneratePracticeRequest,
    signal?: AbortSignal,
  ): Promise<AIChatResponse> {
    return requestRawJson<AIChatResponse>(
      "POST",
      "/ai/generate-practice",
      payload,
      signal,
    );
  },

  clearConversation(
    conversationId: string,
    sessionId?: string,
    signal?: AbortSignal,
  ): Promise<ConversationResetResponse> {
    const query = sessionId
      ? `?session_id=${encodeURIComponent(sessionId)}`
      : "";
    return requestRawJson<ConversationResetResponse>(
      "DELETE",
      `/ai/conversations/${encodeURIComponent(conversationId)}${query}`,
      undefined,
      signal,
    );
  },
};

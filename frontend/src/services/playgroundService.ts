import { requestRawJson } from "@/services/apiClient";
import type {
  PlaygroundExecuteResponse,
  PlaygroundResetResponse,
  PlaygroundVisualizeResponse,
  QueryHistoryResponse,
  TableRowsResponse,
  TableSchemaResponse,
  TablesListResponse,
} from "@/types/playground";

export const playgroundService = {
  executeQuery(
    sessionId: string,
    query: string,
    signal?: AbortSignal,
    includeTrace?: boolean,
  ): Promise<PlaygroundExecuteResponse> {
    const body = includeTrace
      ? { session_id: sessionId, query, include_trace: true }
      : { session_id: sessionId, query };
    return requestRawJson<PlaygroundExecuteResponse>(
      "POST",
      "/playground/execute",
      body,
      signal,
    );
  },

  visualizeQuery(
    sessionId: string,
    query: string,
    signal?: AbortSignal,
  ): Promise<PlaygroundVisualizeResponse> {
    return requestRawJson<PlaygroundVisualizeResponse>(
      "POST",
      "/playground/visualize",
      { session_id: sessionId, query },
      signal,
    );
  },

  listTables(
    sessionId: string,
    signal?: AbortSignal,
  ): Promise<TablesListResponse> {
    return requestRawJson<TablesListResponse>(
      "GET",
      `/playground/tables?session_id=${encodeURIComponent(sessionId)}`,
      undefined,
      signal,
    );
  },

  getTableSchema(
    sessionId: string,
    tableName: string,
    signal?: AbortSignal,
  ): Promise<TableSchemaResponse> {
    return requestRawJson<TableSchemaResponse>(
      "GET",
      `/playground/tables/${encodeURIComponent(tableName)}/schema?session_id=${encodeURIComponent(sessionId)}`,
      undefined,
      signal,
    );
  },

  getTableRows(
    sessionId: string,
    tableName: string,
    limit = 50,
    signal?: AbortSignal,
  ): Promise<TableRowsResponse> {
    return requestRawJson<TableRowsResponse>(
      "GET",
      `/playground/tables/${encodeURIComponent(tableName)}/rows?session_id=${encodeURIComponent(sessionId)}&limit=${limit}`,
      undefined,
      signal,
    );
  },

  resetDatabase(sessionId: string): Promise<PlaygroundResetResponse> {
    return requestRawJson<PlaygroundResetResponse>(
      "POST",
      "/playground/reset",
      { session_id: sessionId },
    );
  },

  getHistory(
    sessionId: string,
    signal?: AbortSignal,
  ): Promise<QueryHistoryResponse> {
    return requestRawJson<QueryHistoryResponse>(
      "GET",
      `/playground/history?session_id=${encodeURIComponent(sessionId)}`,
      undefined,
      signal,
    );
  },

  clearHistory(sessionId: string): Promise<QueryHistoryResponse> {
    return requestRawJson<QueryHistoryResponse>(
      "DELETE",
      `/playground/history?session_id=${encodeURIComponent(sessionId)}`,
    );
  },
};

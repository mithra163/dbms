import type { ApiErrorResponse, ApiResponse } from "@/types/api";

const rawBaseUrl = import.meta.env?.VITE_API_BASE_URL as string | undefined;
const API_BASE_URL = (rawBaseUrl && rawBaseUrl.trim()) || "/api/v1";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, unknown> | null;

  constructor(
    message: string,
    status: number,
    code = "REQUEST_FAILED",
    details?: Record<string, unknown> | null,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL.replace(/\/$/, "")}${normalizedPath}`;
}

export async function requestRawJson<T>(
  method: "GET" | "POST" | "DELETE",
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    method,
    headers: {
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { success?: boolean })
    | ApiErrorResponse
    | null;

  if (!response.ok || !payload) {
    const errPayload = payload as ApiErrorResponse | null;
    throw new ApiClientError(
      errPayload?.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      errPayload?.error?.code ?? "HTTP_ERROR",
      errPayload?.error?.details,
    );
  }

  return payload as T;
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<ApiResponse<T>> {
  const response = await fetch(buildApiUrl(path), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | ApiErrorResponse
    | null;

  if (!response.ok || !payload || !payload.success) {
    const errPayload = payload as ApiErrorResponse | null;
    throw new ApiClientError(
      errPayload?.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      errPayload?.error?.code ?? "HTTP_ERROR",
      errPayload?.error?.details,
    );
  }

  return payload;
}

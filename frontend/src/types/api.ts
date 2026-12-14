export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: Record<string, unknown> | null;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}

export interface DatabaseHealth {
  status: "connected" | "disconnected";
  dialect: string;
}

export interface AIHealth {
  provider: string;
  configured: boolean;
  model: string;
}

export interface HealthCheckData {
  status: "ok" | "degraded";
  service: string;
  version: string;
  environment: string;
  database: DatabaseHealth;
  ai: AIHealth;
  checked_at: string;
}

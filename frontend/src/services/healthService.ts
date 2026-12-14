import { apiGet } from "@/services/apiClient";
import type { ApiResponse, HealthCheckData } from "@/types/api";

export async function fetchHealthStatus(
  signal?: AbortSignal,
): Promise<ApiResponse<HealthCheckData>> {
  return apiGet<HealthCheckData>("/health", signal);
}

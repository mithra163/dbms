import { useCallback, useEffect, useState } from "react";
import { fetchHealthStatus } from "@/services/healthService";
import type { HealthCheckData } from "@/types/api";

export interface HealthCheckState {
  status: "loading" | "healthy" | "degraded" | "error";
  data: HealthCheckData | null;
  lastCheckedAt: string | null;
  errorMessage: string | null;
  refresh: () => void;
}

export function useHealthCheck(): HealthCheckState {
  const [data, setData] = useState<HealthCheckData | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [trigger, setTrigger] = useState<number>(0);

  const refresh = useCallback(() => {
    setTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    fetchHealthStatus(controller.signal)
      .then((res) => {
        setData(res.data);
        setLastCheckedAt(res.timestamp);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setData(null);
        setErrorMessage(
          err instanceof Error ? err.message : "Unable to reach backend API.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [trigger]);

  let status: HealthCheckState["status"] = "loading";
  if (!isLoading) {
    if (errorMessage || !data) {
      status = "error";
    } else if (data.status === "ok") {
      status = "healthy";
    } else {
      status = "degraded";
    }
  }

  return {
    status,
    data,
    lastCheckedAt,
    errorMessage,
    refresh,
  };
}

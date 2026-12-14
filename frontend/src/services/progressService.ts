import { INITIAL_SAMPLE_PROGRESS } from "@/features/learning/data/sampleProgress";
import type { ProgressState } from "@/types/progress";

const STORAGE_KEY = "sqlvision_learning_progress_v1";

/**
 * Progress persistence adapter.
 * Currently backed by localStorage seeded with realistic sample progress,
 * structured so backend API persistence can replace storage calls cleanly later.
 */
export const progressService = {
  load(): ProgressState {
    if (typeof window === "undefined") {
      return INITIAL_SAMPLE_PROGRESS;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return INITIAL_SAMPLE_PROGRESS;
      }
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      if (!Array.isArray(parsed.completedTopicIds)) {
        return INITIAL_SAMPLE_PROGRESS;
      }
      return {
        completedTopicIds: parsed.completedTopicIds,
        lastAccessedTopicId: parsed.lastAccessedTopicId ?? null,
        recentTopicIds: Array.isArray(parsed.recentTopicIds)
          ? parsed.recentTopicIds
          : INITIAL_SAMPLE_PROGRESS.recentTopicIds,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    } catch {
      return INITIAL_SAMPLE_PROGRESS;
    }
  },

  save(state: ProgressState): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-browsing failures cleanly.
    }
  },

  reset(): ProgressState {
    const fresh: ProgressState = {
      ...INITIAL_SAMPLE_PROGRESS,
      updatedAt: new Date().toISOString(),
    };
    this.save(fresh);
    return fresh;
  },
};

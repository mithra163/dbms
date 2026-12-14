const SESSION_STORAGE_KEY = "sqlvision_playground_session_id";

function generateSessionId(): string {
  const randomPart =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `stu-${randomPart}`;
}

export function getOrCreatePlaygroundSessionId(): string {
  if (typeof window === "undefined") {
    return "stu-default-session";
  }

  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[A-Za-z0-9_-]{3,80}$/.test(existing)) {
      return existing;
    }
    const created = generateSessionId();
    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

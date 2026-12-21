// Keep the current session playable when private browsing or a full quota
// prevents a write. Never clear unrelated saved games or origin data.
const volatile = new Map<string, string | null>();
export function readLocal(key: string) {
  if (volatile.has(key)) return volatile.get(key) ?? "";
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
export function writeLocal(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    volatile.delete(key);
    return true;
  } catch {
    volatile.set(key, value);
    return false;
  }
}
export function storedObject(key: string): Record<string, unknown> {
  try {
    const value = JSON.parse(readLocal(key) || "{}");
    if (value && typeof value === "object" && !Array.isArray(value))
      return value;
  } catch {
    /* A malformed settings record should not prevent startup. */
  }
  return {};
}

// Best-effort, per-server-instance failure throttle for login endpoints.
export interface Throttle {
  isLocked(key: string, now?: number): boolean;
  fail(key: string, now?: number): void;
  reset(key: string): void;
}

export function createThrottle(maxFailures: number, windowMs: number): Throttle {
  const entries = new Map<string, { count: number; resetAt: number }>();
  return {
    isLocked(key, now = Date.now()) {
      const e = entries.get(key);
      if (!e) return false;
      if (e.resetAt < now) {
        entries.delete(key);
        return false;
      }
      return e.count >= maxFailures;
    },
    fail(key, now = Date.now()) {
      const e = entries.get(key);
      if (!e || e.resetAt < now) entries.set(key, { count: 1, resetAt: now + windowMs });
      else e.count += 1;
    },
    reset(key) {
      entries.delete(key);
    },
  };
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] || request.headers.get("x-real-ip") || "unknown").trim();
}

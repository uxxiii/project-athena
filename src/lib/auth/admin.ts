// Server-side admin session: password from env, signed httpOnly cookie.
import { createHash, timingSafeEqual } from "node:crypto";
import { signToken, verifyToken } from "./crypto.ts";

export const ADMIN_COOKIE = "athena_admin";
const ADMIN_TTL_SECONDS = 12 * 60 * 60;

export function readCookie(header: string | null | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

export function buildCookie(name: string, value: string, maxAgeSeconds: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export function checkAdminPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== "string" || !input) return false;
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);
}

export function createAdminCookie(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  const token = signToken({ sub: "admin" }, secret, ADMIN_TTL_SECONDS);
  return buildCookie(ADMIN_COOKIE, token, ADMIN_TTL_SECONDS);
}

export function clearAdminCookie(): string {
  return buildCookie(ADMIN_COOKIE, "", 0);
}

export function isAdminRequest(request: Request): boolean {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return false;
  const token = readCookie(request.headers.get("cookie"), ADMIN_COOKIE);
  const payload = verifyToken<{ sub?: string }>(token, secret);
  return payload?.sub === "admin";
}

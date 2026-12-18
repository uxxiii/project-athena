// Staff session cookie: signed token carrying the member id; the member is
// re-loaded on every request so deactivation takes effect immediately.
import { signToken, verifyToken } from "../auth/crypto.ts";
import { buildCookie, readCookie } from "../auth/admin.ts";
import type { StaffMember } from "./types.ts";

export const STAFF_COOKIE = "athena_staff";
const STAFF_TTL_SECONDS = 14 * 24 * 60 * 60;

export function createStaffSessionCookie(member: Pick<StaffMember, "id">): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  const token = signToken({ sub: member.id, kind: "staff" }, secret, STAFF_TTL_SECONDS);
  return buildCookie(STAFF_COOKIE, token, STAFF_TTL_SECONDS);
}

export function clearStaffCookie(): string {
  return buildCookie(STAFF_COOKIE, "", 0);
}

export async function resolveSessionWith(
  request: Request,
  loadMember: (id: string) => Promise<StaffMember | null>
): Promise<StaffMember | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const token = readCookie(request.headers.get("cookie"), STAFF_COOKIE);
  const payload = verifyToken<{ sub?: string; kind?: string }>(token, secret);
  if (!payload || payload.kind !== "staff" || typeof payload.sub !== "string") return null;
  const member = await loadMember(payload.sub);
  if (!member || !member.active) return null;
  return member;
}

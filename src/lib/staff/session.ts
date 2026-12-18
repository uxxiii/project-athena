// Staff session cookie: signed token carrying the member id plus a fingerprint of
// their passcode hash. The member is re-loaded on every request, so deactivation
// takes effect immediately and a passcode reset signs out every existing session.
import { createHash } from "node:crypto";
import { signToken, verifyToken } from "../auth/crypto.ts";
import { buildCookie, readCookie } from "../auth/admin.ts";
import type { StaffMember } from "./types.ts";

export const STAFF_COOKIE = "athena_staff";
const STAFF_TTL_SECONDS = 14 * 24 * 60 * 60;

export type SessionMember = StaffMember & { passcodeHash: string };

function passcodeFingerprint(passcodeHash: string): string {
  return createHash("sha256").update(passcodeHash).digest("base64url").slice(0, 16);
}

export function createStaffSessionCookie(member: Pick<SessionMember, "id" | "passcodeHash">): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  const token = signToken(
    { sub: member.id, kind: "staff", pv: passcodeFingerprint(member.passcodeHash) },
    secret,
    STAFF_TTL_SECONDS
  );
  return buildCookie(STAFF_COOKIE, token, STAFF_TTL_SECONDS);
}

export function clearStaffCookie(): string {
  return buildCookie(STAFF_COOKIE, "", 0);
}

export async function resolveSessionWith(
  request: Request,
  loadMember: (id: string) => Promise<SessionMember | null>
): Promise<StaffMember | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const token = readCookie(request.headers.get("cookie"), STAFF_COOKIE);
  const payload = verifyToken<{ sub?: string; kind?: string; pv?: string }>(token, secret);
  if (!payload || payload.kind !== "staff" || typeof payload.sub !== "string") return null;
  const loaded = await loadMember(payload.sub);
  if (!loaded || !loaded.active) return null;
  if (payload.pv !== passcodeFingerprint(loaded.passcodeHash)) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passcodeHash, ...member } = loaded;
  return member;
}

import { NextResponse } from "next/server";
import { hashPasscode, verifyPasscode } from "@/lib/auth/crypto";
import { getMemberByUsername } from "@/lib/staff/db";
import { clearStaffCookie, createStaffSessionCookie } from "@/lib/staff/session";
import { jsonError, readJson, requireStaff, serverError } from "@/lib/staff/http";

export const dynamic = "force-dynamic";

// Used to keep login timing the same whether or not the username exists.
const DUMMY_HASH = hashPasscode("athena-dummy-passcode");

// Best-effort throttle (per server instance): 10 failures per 15 minutes per username.
const failures = new Map<string, { count: number; resetAt: number }>();
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;

function isLocked(username: string): boolean {
  const entry = failures.get(username);
  if (!entry) return false;
  if (entry.resetAt < Date.now()) {
    failures.delete(username);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(username: string) {
  const entry = failures.get(username);
  if (!entry || entry.resetAt < Date.now()) {
    failures.set(username, { count: 1, resetAt: Date.now() + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function GET(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  return NextResponse.json({ member: guard.member });
}

export async function POST(request: Request) {
  if (!process.env.SESSION_SECRET) {
    return jsonError("Staff login is not configured on the server.", 503);
  }
  const body = (await readJson(request)) as { username?: unknown; passcode?: unknown } | null;
  const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
  const passcode = typeof body?.passcode === "string" ? body.passcode.trim().toUpperCase() : "";
  if (!username || !passcode) return jsonError("Enter your username and passcode.", 400);
  if (isLocked(username)) {
    return jsonError("Too many attempts. Try again in 15 minutes.", 429);
  }

  try {
    const member = await getMemberByUsername(username);
    const ok = verifyPasscode(passcode, member?.passcodeHash ?? DUMMY_HASH);
    if (!member || !ok || !member.active) {
      recordFailure(username);
      return jsonError("Invalid username or passcode.", 401);
    }
    failures.delete(username);
    // Never send the hash back.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passcodeHash, ...safe } = member;
    const res = NextResponse.json({ member: safe });
    res.headers.append("Set-Cookie", createStaffSessionCookie(member));
    return res;
  } catch (error) {
    return serverError("Staff login error", error);
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.headers.append("Set-Cookie", clearStaffCookie());
  return res;
}

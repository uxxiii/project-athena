import { NextResponse } from "next/server";
import {
  checkAdminPassword,
  clearAdminCookie,
  createAdminCookie,
  isAdminConfigured,
  isAdminRequest,
} from "@/lib/auth/admin";
import { clientIp, createThrottle } from "@/lib/auth/throttle";

const loginThrottle = createThrottle(5, 15 * 60 * 1000);

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return NextResponse.json({ authenticated: isAdminRequest(request) });
}

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin login is not configured on the server." },
      { status: 503 }
    );
  }
  const ip = clientIp(request);
  if (loginThrottle.isLocked(ip)) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    // fall through with empty password
  }
  if (!checkAdminPassword(password)) {
    loginThrottle.fail(ip);
    return NextResponse.json({ error: "Invalid admin password." }, { status: 401 });
  }
  loginThrottle.reset(ip);
  const res = NextResponse.json({ authenticated: true });
  res.headers.append("Set-Cookie", createAdminCookie());
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.headers.append("Set-Cookie", clearAdminCookie());
  return res;
}

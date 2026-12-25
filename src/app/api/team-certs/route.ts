import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth/admin";
import {
  readTeamCertStore,
  writeTeamCertStore,
  type TeamCertEntry,
} from "@/lib/team-cert-storage";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: Request) {
  try {
    if (!isAdminRequest(request)) {
      return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 });
    }

    const store = await readTeamCertStore();
    return NextResponse.json({
      entries: store.entries,
      updatedAt: store.updatedAt,
    });
  } catch (error) {
    console.error("GET /api/team-certs error:", error);
    return NextResponse.json({ error: "Failed to load team certificate entries" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body as { action?: string };
    const store = await readTeamCertStore();

    if (action === "delete") {
      const { id } = body as { id?: string };
      if (!isAdminRequest(request)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      store.entries = store.entries.filter((e) => e.id !== id);
      await writeTeamCertStore(store);
      return NextResponse.json({ success: true, entries: store.entries });
    }

    const { name, role, roleDetail, email, phone } = body as Partial<TeamCertEntry>;

    if (!name?.trim() || !role?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: "Please fill in your full name, role, and email address." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const existing = store.entries.find(
      (e) => e.email.trim().toLowerCase() === cleanEmail
    );
    if (existing) {
      return NextResponse.json(
        {
          error:
            "This email address has already been submitted for an Athena Summit 2026 certificate.",
        },
        { status: 409 }
      );
    }

    const entry: TeamCertEntry = {
      id: `TEAM26-${String(store.entries.length + 1).padStart(3, "0")}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`,
      name: name.trim(),
      role: role.trim(),
      roleDetail: roleDetail?.trim() || undefined,
      email: cleanEmail,
      phone: phone?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    store.entries.unshift(entry);
    await writeTeamCertStore(store);

    return NextResponse.json({ success: true, entry });
  } catch (error) {
    console.error("POST /api/team-certs error:", error);
    return NextResponse.json(
      { error: "Failed to save your certificate details. Please try again." },
      { status: 500 }
    );
  }
}

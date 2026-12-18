import { NextResponse } from "next/server";
import { generatePasscode, hashPasscode } from "@/lib/auth/crypto";
import { createMember, getMemberByUsername, listMembers } from "@/lib/staff/db";
import { canManageStaff } from "@/lib/staff/permissions";
import {
  forbidden,
  jsonError,
  memberCreateSchema,
  readJson,
  requireStaff,
  serverError,
  validationError,
} from "@/lib/staff/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  try {
    const members = await listMembers();
    const isManager = canManageStaff(guard.member);
    // Non-managers only need active members for pickers and names.
    const visible = isManager ? members : members.filter((m) => m.active || m.id === guard.member.id);
    return NextResponse.json({
      members: visible.map((m) =>
        isManager
          ? m
          : { id: m.id, name: m.name, role: m.role, department: m.department, title: m.title, active: m.active }
      ),
    });
  } catch (error) {
    return serverError("List members error", error);
  }
}

export async function POST(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  if (!canManageStaff(guard.member)) return forbidden();
  const parsed = memberCreateSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);
  try {
    if (await getMemberByUsername(parsed.data.username)) {
      return jsonError("That username is already taken.", 409);
    }
    const passcode = generatePasscode();
    const member = await createMember({ ...parsed.data, passcodeHash: hashPasscode(passcode) });
    return NextResponse.json({ member, passcode }, { status: 201 });
  } catch (error) {
    return serverError("Create member error", error);
  }
}

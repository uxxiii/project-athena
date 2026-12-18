import { NextResponse } from "next/server";
import { generatePasscode, hashPasscode } from "@/lib/auth/crypto";
import { getMember, updateMember } from "@/lib/staff/db";
import { canManageStaff } from "@/lib/staff/permissions";
import {
  forbidden,
  jsonError,
  memberPatchSchema,
  notFound,
  readJson,
  requireStaff,
  serverError,
  validationError,
} from "@/lib/staff/http";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteProps) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  if (!canManageStaff(guard.member)) return forbidden();
  const { id } = await params;
  const parsed = memberPatchSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);
  const { resetPasscode, ...fields } = parsed.data;

  // Guard against locking yourself out of the dashboard.
  if (id === guard.member.id && (fields.active === false || (fields.role && fields.role !== "secretariat"))) {
    return jsonError("You can't deactivate or demote your own account.", 400);
  }

  try {
    const existing = await getMember(id);
    if (!existing) return notFound();
    let passcode: string | undefined;
    const patch: Parameters<typeof updateMember>[1] = { ...fields };
    if (resetPasscode) {
      passcode = generatePasscode();
      patch.passcodeHash = hashPasscode(passcode);
    }
    if (Object.keys(patch).length === 0) return jsonError("Nothing to update.", 400);
    const member = await updateMember(id, patch);
    return NextResponse.json({ member, ...(passcode ? { passcode } : {}) });
  } catch (error) {
    return serverError("Update member error", error);
  }
}

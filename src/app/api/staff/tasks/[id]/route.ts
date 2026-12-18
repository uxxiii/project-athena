import { NextResponse } from "next/server";
import { deleteTask, getMember, getTask, updateTask } from "@/lib/staff/db";
import { canDeleteTask, canEditTask, canViewTask } from "@/lib/staff/permissions";
import {
  forbidden,
  jsonError,
  notFound,
  readJson,
  requireStaff,
  serverError,
  taskPatchSchema,
  validationError,
} from "@/lib/staff/http";
import type { StaffMember } from "@/lib/staff/types";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteProps) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { id } = await params;
  const parsed = taskPatchSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);
  const patch = Object.fromEntries(
    Object.entries(parsed.data).filter(([, v]) => v !== undefined)
  ) as typeof parsed.data;
  if (Object.keys(patch).length === 0) return jsonError("Nothing to update.", 400);

  try {
    const task = await getTask(id);
    if (!task || !canViewTask(guard.member, task)) return notFound();

    let newAssignee: StaffMember | null | undefined;
    if (patch.assigneeId && patch.assigneeId !== task.assigneeId) {
      newAssignee = await getMember(patch.assigneeId);
      if (!newAssignee || !newAssignee.active) {
        return jsonError("Pick an active team member to assign.", 400);
      }
    } else {
      delete patch.assigneeId;
    }

    if (!canEditTask(guard.member, task, patch, newAssignee ?? undefined)) return forbidden();

    const updated = await updateTask(id, {
      ...patch,
      ...(newAssignee ? { department: newAssignee.department } : {}),
    });
    return NextResponse.json({ task: updated });
  } catch (error) {
    return serverError("Update task error", error);
  }
}

export async function DELETE(request: Request, { params }: RouteProps) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { id } = await params;
  try {
    const task = await getTask(id);
    if (!task || !canViewTask(guard.member, task)) return notFound();
    if (!canDeleteTask(guard.member, task)) return forbidden();
    await deleteTask(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("Delete task error", error);
  }
}

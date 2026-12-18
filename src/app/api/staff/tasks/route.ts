import { NextResponse } from "next/server";
import { createTask, getMember, listTasks } from "@/lib/staff/db";
import { canCreateTaskFor, visibleScope } from "@/lib/staff/permissions";
import {
  forbidden,
  jsonError,
  readJson,
  requireStaff,
  serverError,
  taskCreateSchema,
  validationError,
} from "@/lib/staff/http";
import type { TaskStatus } from "@/lib/staff/types";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["todo", "in_progress", "done"]);

export async function GET(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "";
  try {
    const tasks = await listTasks(visibleScope(guard.member), {
      eventSlug: searchParams.get("event") || undefined,
      assigneeId: searchParams.get("assignee") || undefined,
      status: STATUSES.has(status) ? (status as TaskStatus) : undefined,
    });
    return NextResponse.json({ tasks });
  } catch (error) {
    return serverError("List tasks error", error);
  }
}

export async function POST(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const parsed = taskCreateSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);
  try {
    const assignee = await getMember(parsed.data.assigneeId);
    if (!assignee || !assignee.active) return jsonError("Pick an active team member to assign.", 400);
    if (!canCreateTaskFor(guard.member, assignee)) return forbidden();
    const task = await createTask(
      { ...parsed.data, department: assignee.department },
      guard.member.id
    );
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return serverError("Create task error", error);
  }
}

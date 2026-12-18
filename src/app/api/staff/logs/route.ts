import { NextResponse } from "next/server";
import { createLog, getTask, listLogs } from "@/lib/staff/db";
import { canViewTask, visibleScope } from "@/lib/staff/permissions";
import {
  jsonError,
  logCreateSchema,
  readJson,
  requireStaff,
  serverError,
  todayIso,
  validationError,
} from "@/lib/staff/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { searchParams } = new URL(request.url);
  try {
    const logs = await listLogs(visibleScope(guard.member), {
      staffId: searchParams.get("staff") || undefined,
      eventSlug: searchParams.get("event") || undefined,
    });
    return NextResponse.json({ logs });
  } catch (error) {
    return serverError("List logs error", error);
  }
}

export async function POST(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const parsed = logCreateSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);
  const today = todayIso();
  const workDate = parsed.data.workDate || today;
  if (workDate > today) return jsonError("Work date can't be in the future.", 400);
  try {
    let eventSlug: string | null = parsed.data.eventSlug;
    if (parsed.data.taskId) {
      const task = await getTask(parsed.data.taskId);
      if (!task || !canViewTask(guard.member, task)) {
        return jsonError("That task isn't available to you.", 400);
      }
      eventSlug = eventSlug ?? task.eventSlug;
    }
    const log = await createLog({
      staffId: guard.member.id,
      taskId: parsed.data.taskId,
      eventSlug,
      summary: parsed.data.summary,
      hours: parsed.data.hours,
      link: parsed.data.link,
      workDate,
    });
    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    return serverError("Create log error", error);
  }
}

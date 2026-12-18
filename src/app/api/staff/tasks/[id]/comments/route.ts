import { NextResponse } from "next/server";
import { addComment, getTask, listComments } from "@/lib/staff/db";
import { canViewTask } from "@/lib/staff/permissions";
import {
  commentSchema,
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

export async function GET(request: Request, { params }: RouteProps) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { id } = await params;
  try {
    const task = await getTask(id);
    if (!task || !canViewTask(guard.member, task)) return notFound();
    return NextResponse.json({ comments: await listComments(id) });
  } catch (error) {
    return serverError("List comments error", error);
  }
}

export async function POST(request: Request, { params }: RouteProps) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { id } = await params;
  const parsed = commentSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);
  try {
    const task = await getTask(id);
    if (!task || !canViewTask(guard.member, task)) return notFound();
    const comment = await addComment(id, guard.member.id, parsed.data.body);
    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    return serverError("Add comment error", error);
  }
}

import { NextResponse } from "next/server";
import { deleteLog, getLog } from "@/lib/staff/db";
import { forbidden, notFound, requireStaff, serverError } from "@/lib/staff/http";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function DELETE(request: Request, { params }: RouteProps) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const { id } = await params;
  try {
    const log = await getLog(id);
    if (!log) return notFound();
    if (log.staffId !== guard.member.id && guard.member.role !== "secretariat") return forbidden();
    await deleteLog(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("Delete log error", error);
  }
}

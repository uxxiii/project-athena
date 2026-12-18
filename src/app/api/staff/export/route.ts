import { listLogs, listMembers, listTasks } from "@/lib/staff/db";
import { visibleScope } from "@/lib/staff/permissions";
import { toCsv } from "@/lib/staff/csv";
import { jsonError, requireStaff, serverError, todayIso } from "@/lib/staff/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const guard = await requireStaff(request);
  if (guard.response) return guard.response;
  const type = new URL(request.url).searchParams.get("type");
  if (type !== "tasks" && type !== "logs") return jsonError("type must be tasks or logs", 400);

  try {
    const scope = visibleScope(guard.member);
    const members = await listMembers();
    const nameOf = (id: string | null) => (id ? members.find((m) => m.id === id)?.name ?? "" : "");
    let csv: string;

    if (type === "tasks") {
      const tasks = await listTasks(scope);
      csv = toCsv(
        ["Title", "Assignee", "Department", "Event", "Priority", "Status", "Due", "Created by", "Created", "Completed", "Description"],
        tasks.map((t) => [
          t.title,
          nameOf(t.assigneeId),
          t.department,
          t.eventSlug,
          t.priority,
          t.status,
          t.dueDate,
          nameOf(t.createdById),
          t.createdAt.slice(0, 10),
          t.completedAt?.slice(0, 10) ?? null,
          t.description,
        ])
      );
    } else {
      const [logs, tasks] = await Promise.all([listLogs(scope), listTasks(scope)]);
      const taskTitle = (id: string | null) => (id ? tasks.find((t) => t.id === id)?.title ?? "" : "");
      csv = toCsv(
        ["Date", "Member", "Department", "Hours", "Summary", "Task", "Event", "Link"],
        logs.map((l) => [
          l.workDate,
          nameOf(l.staffId),
          members.find((m) => m.id === l.staffId)?.department ?? "",
          l.hours,
          l.summary,
          taskTitle(l.taskId),
          l.eventSlug,
          l.link,
        ])
      );
    }

    return new Response("\uFEFF" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="athena-${type}-${todayIso()}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return serverError("Export error", error);
  }
}

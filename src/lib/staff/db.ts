// Server-only data access for the staff dashboard (Supabase, service role).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  StaffMember,
  StaffRole,
  StaffTask,
  TaskComment,
  TaskPriority,
  TaskStatus,
  VisibleScope,
  WorkLog,
} from "./types";

type Row = Record<string, unknown>;

let client: SupabaseClient | null = null;

function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("Staff database not configured");
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

function check<T>(res: { data: T; error: unknown }): T {
  if (res.error) {
    const e = res.error as { message?: string };
    throw new Error(e.message || "Database error");
  }
  return res.data;
}

const MEMBER_COLS = "id, username, name, role, department, title, active, created_at";

function toMember(r: Row): StaffMember {
  return {
    id: String(r.id),
    username: String(r.username),
    name: String(r.name),
    role: r.role as StaffRole,
    department: String(r.department ?? ""),
    title: String(r.title ?? ""),
    active: Boolean(r.active),
    createdAt: String(r.created_at),
  };
}

function toTask(r: Row): StaffTask {
  return {
    id: String(r.id),
    title: String(r.title),
    description: String(r.description ?? ""),
    eventSlug: (r.event_slug as string | null) ?? null,
    department: String(r.department ?? ""),
    assigneeId: String(r.assignee_id),
    createdById: String(r.created_by),
    priority: r.priority as TaskPriority,
    status: r.status as TaskStatus,
    dueDate: (r.due_date as string | null) ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    completedAt: (r.completed_at as string | null) ?? null,
  };
}

function toComment(r: Row): TaskComment {
  return {
    id: String(r.id),
    taskId: String(r.task_id),
    authorId: String(r.author_id),
    body: String(r.body),
    createdAt: String(r.created_at),
  };
}

function toLog(r: Row): WorkLog {
  return {
    id: String(r.id),
    staffId: String(r.staff_id),
    taskId: (r.task_id as string | null) ?? null,
    eventSlug: (r.event_slug as string | null) ?? null,
    summary: String(r.summary),
    hours: Number(r.hours ?? 0),
    link: (r.link as string | null) ?? null,
    workDate: String(r.work_date),
    createdAt: String(r.created_at),
  };
}

// ---------- Members ----------

export async function getMemberByUsername(
  username: string
): Promise<(StaffMember & { passcodeHash: string }) | null> {
  const data = check(
    await db()
      .from("staff_members")
      .select(`${MEMBER_COLS}, passcode_hash`)
      .eq("username", username.toLowerCase())
      .maybeSingle()
  ) as Row | null;
  return data ? { ...toMember(data), passcodeHash: String(data.passcode_hash) } : null;
}

export async function getMember(id: string): Promise<StaffMember | null> {
  if (!isUuid(id)) return null;
  const data = check(
    await db().from("staff_members").select(MEMBER_COLS).eq("id", id).maybeSingle()
  ) as Row | null;
  return data ? toMember(data) : null;
}

/** Member plus passcode hash, for session validation only — never send to clients. */
export async function getMemberForSession(
  id: string
): Promise<(StaffMember & { passcodeHash: string }) | null> {
  if (!isUuid(id)) return null;
  const data = check(
    await db().from("staff_members").select(`${MEMBER_COLS}, passcode_hash`).eq("id", id).maybeSingle()
  ) as Row | null;
  return data ? { ...toMember(data), passcodeHash: String(data.passcode_hash) } : null;
}

export async function listMembers(): Promise<StaffMember[]> {
  const data = check(
    await db().from("staff_members").select(MEMBER_COLS).order("name")
  ) as Row[];
  return data.map(toMember);
}

export async function createMember(input: {
  username: string;
  name: string;
  role: StaffRole;
  department: string;
  title: string;
  passcodeHash: string;
}): Promise<StaffMember> {
  const data = check(
    await db()
      .from("staff_members")
      .insert({
        username: input.username.toLowerCase(),
        name: input.name,
        role: input.role,
        department: input.department,
        title: input.title,
        passcode_hash: input.passcodeHash,
      })
      .select(MEMBER_COLS)
      .single()
  ) as Row;
  return toMember(data);
}

export async function updateMember(
  id: string,
  patch: Partial<{
    name: string;
    role: StaffRole;
    department: string;
    title: string;
    active: boolean;
    passcodeHash: string;
  }>
): Promise<StaffMember> {
  const row: Row = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.role !== undefined) row.role = patch.role;
  if (patch.department !== undefined) row.department = patch.department;
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.active !== undefined) row.active = patch.active;
  if (patch.passcodeHash !== undefined) row.passcode_hash = patch.passcodeHash;
  const data = check(
    await db().from("staff_members").update(row).eq("id", id).select(MEMBER_COLS).single()
  ) as Row;
  if (patch.department !== undefined) {
    // Open work moves with the person so their new head sees it; finished tasks stay as history.
    check(
      await db()
        .from("staff_tasks")
        .update({ department: patch.department, updated_at: new Date().toISOString() })
        .eq("assignee_id", id)
        .neq("status", "done")
    );
  }
  return toMember(data);
}

// ---------- Scope helpers ----------

async function departmentMemberIds(department: string): Promise<string[]> {
  const data = check(
    await db().from("staff_members").select("id").eq("department", department)
  ) as Row[];
  return data.map((r) => String(r.id));
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// ---------- Tasks ----------

export async function listTasks(
  scope: VisibleScope,
  filters: { eventSlug?: string; assigneeId?: string; status?: TaskStatus } = {}
): Promise<StaffTask[]> {
  let q = db().from("staff_tasks").select("*");
  if (scope.kind === "self") q = q.eq("assignee_id", scope.id);
  if (scope.kind === "department") {
    q = q.or(`department.eq."${scope.department.replace(/"/g, "")}",assignee_id.eq.${scope.id}`);
  }
  if (filters.eventSlug) q = q.eq("event_slug", filters.eventSlug);
  if (filters.assigneeId && isUuid(filters.assigneeId)) q = q.eq("assignee_id", filters.assigneeId);
  if (filters.status) q = q.eq("status", filters.status);
  const data = check(await q.order("created_at", { ascending: false }).limit(1000)) as Row[];
  return data.map(toTask);
}

export async function getTask(id: string): Promise<StaffTask | null> {
  if (!isUuid(id)) return null;
  const data = check(
    await db().from("staff_tasks").select("*").eq("id", id).maybeSingle()
  ) as Row | null;
  return data ? toTask(data) : null;
}

export interface TaskInput {
  title: string;
  description: string;
  eventSlug: string | null;
  department: string;
  assigneeId: string;
  priority: TaskPriority;
  dueDate: string | null;
}

export async function createTask(input: TaskInput, createdById: string): Promise<StaffTask> {
  const data = check(
    await db()
      .from("staff_tasks")
      .insert({
        title: input.title,
        description: input.description,
        event_slug: input.eventSlug,
        department: input.department,
        assignee_id: input.assigneeId,
        created_by: createdById,
        priority: input.priority,
        due_date: input.dueDate,
      })
      .select("*")
      .single()
  ) as Row;
  return toTask(data);
}

export async function updateTask(
  id: string,
  patch: Partial<TaskInput & { status: TaskStatus }>
): Promise<StaffTask> {
  const row: Row = { updated_at: new Date().toISOString() };
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.eventSlug !== undefined) row.event_slug = patch.eventSlug;
  if (patch.department !== undefined) row.department = patch.department;
  if (patch.assigneeId !== undefined) row.assignee_id = patch.assigneeId;
  if (patch.priority !== undefined) row.priority = patch.priority;
  if (patch.dueDate !== undefined) row.due_date = patch.dueDate;
  if (patch.status !== undefined) {
    row.status = patch.status;
    row.completed_at = patch.status === "done" ? new Date().toISOString() : null;
  }
  const data = check(
    await db().from("staff_tasks").update(row).eq("id", id).select("*").single()
  ) as Row;
  return toTask(data);
}

export async function deleteTask(id: string): Promise<void> {
  check(await db().from("staff_tasks").delete().eq("id", id));
}

// ---------- Comments ----------

export async function listComments(taskId: string): Promise<TaskComment[]> {
  const data = check(
    await db()
      .from("staff_task_comments")
      .select("*")
      .eq("task_id", taskId)
      .order("created_at", { ascending: true })
  ) as Row[];
  return data.map(toComment);
}

export async function addComment(taskId: string, authorId: string, body: string): Promise<TaskComment> {
  const data = check(
    await db()
      .from("staff_task_comments")
      .insert({ task_id: taskId, author_id: authorId, body })
      .select("*")
      .single()
  ) as Row;
  return toComment(data);
}

// ---------- Work logs ----------

export async function listLogs(
  scope: VisibleScope,
  filters: { staffId?: string; eventSlug?: string } = {}
): Promise<WorkLog[]> {
  let q = db().from("staff_work_logs").select("*");
  if (scope.kind === "self") q = q.eq("staff_id", scope.id);
  if (scope.kind === "department") {
    const ids = await departmentMemberIds(scope.department);
    q = q.in("staff_id", Array.from(new Set([...ids, scope.id])));
  }
  if (filters.staffId && isUuid(filters.staffId)) q = q.eq("staff_id", filters.staffId);
  if (filters.eventSlug) q = q.eq("event_slug", filters.eventSlug);
  const data = check(
    await q.order("work_date", { ascending: false }).order("created_at", { ascending: false }).limit(1000)
  ) as Row[];
  return data.map(toLog);
}

export async function getLog(id: string): Promise<WorkLog | null> {
  if (!isUuid(id)) return null;
  const data = check(
    await db().from("staff_work_logs").select("*").eq("id", id).maybeSingle()
  ) as Row | null;
  return data ? toLog(data) : null;
}

export async function createLog(input: {
  staffId: string;
  taskId: string | null;
  eventSlug: string | null;
  summary: string;
  hours: number;
  link: string | null;
  workDate: string;
}): Promise<WorkLog> {
  const data = check(
    await db()
      .from("staff_work_logs")
      .insert({
        staff_id: input.staffId,
        task_id: input.taskId,
        event_slug: input.eventSlug,
        summary: input.summary,
        hours: input.hours,
        link: input.link,
        work_date: input.workDate,
      })
      .select("*")
      .single()
  ) as Row;
  return toLog(data);
}

export async function deleteLog(id: string): Promise<void> {
  check(await db().from("staff_work_logs").delete().eq("id", id));
}

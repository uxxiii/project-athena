export type StaffRole = "secretariat" | "head" | "member";
export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export const STAFF_ROLES: StaffRole[] = ["secretariat", "head", "member"];
export const TASK_STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];
export const TASK_PRIORITIES: TaskPriority[] = ["low", "medium", "high", "urgent"];

export interface StaffMember {
  id: string;
  username: string;
  name: string;
  role: StaffRole;
  department: string;
  title: string;
  active: boolean;
  createdAt: string;
}

export interface StaffTask {
  id: string;
  title: string;
  description: string;
  eventSlug: string | null;
  department: string;
  assigneeId: string;
  createdById: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface WorkLog {
  id: string;
  staffId: string;
  taskId: string | null;
  eventSlug: string | null;
  summary: string;
  hours: number;
  link: string | null;
  workDate: string;
  createdAt: string;
}

export type Actor = Pick<StaffMember, "id" | "role" | "department">;

export type VisibleScope =
  | { kind: "all" }
  | { kind: "department"; department: string; id: string }
  | { kind: "self"; id: string };

// Pure permission rules for the staff dashboard (see design doc table).
import type { Actor, StaffTask, VisibleScope, WorkLog } from "./types.ts";

type TaskRef = Pick<StaffTask, "department" | "assigneeId">;

export function visibleScope(actor: Actor): VisibleScope {
  if (actor.role === "secretariat") return { kind: "all" };
  if (actor.role === "head") return { kind: "department", department: actor.department, id: actor.id };
  return { kind: "self", id: actor.id };
}

export function canViewTask(actor: Actor, task: TaskRef): boolean {
  if (actor.role === "secretariat") return true;
  if (task.assigneeId === actor.id) return true;
  return actor.role === "head" && task.department === actor.department;
}

export function canCreateTaskFor(actor: Actor, assignee: Actor): boolean {
  if (actor.role === "secretariat") return true;
  return actor.role === "head" && assignee.department === actor.department;
}

export function canEditTask(
  actor: Actor,
  task: TaskRef,
  patch: Record<string, unknown>,
  newAssignee?: Actor
): boolean {
  if (actor.role === "secretariat") return true;
  const keys = Object.keys(patch);
  if (actor.role === "head" && task.department === actor.department) {
    if ("department" in patch && patch.department !== actor.department) return false;
    if ("assigneeId" in patch) {
      if (!newAssignee || newAssignee.department !== actor.department) return false;
    }
    return true;
  }
  // Members (and heads acting on their own task elsewhere) may only move status.
  return task.assigneeId === actor.id && keys.length > 0 && keys.every((k) => k === "status");
}

export function canDeleteTask(actor: Actor, task: TaskRef): boolean {
  if (actor.role === "secretariat") return true;
  return actor.role === "head" && task.department === actor.department;
}

export function canViewLog(actor: Actor, log: Pick<WorkLog, "staffId">, logOwner: Actor): boolean {
  if (actor.role === "secretariat") return true;
  if (log.staffId === actor.id) return true;
  return actor.role === "head" && logOwner.department === actor.department;
}

export function canManageStaff(actor: Actor): boolean {
  return actor.role === "secretariat";
}

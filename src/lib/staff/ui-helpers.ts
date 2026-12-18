// Pure helpers for staff dashboard forms (unit-tested by Node).
const DEFAULT_NEW_TASK_EVENT = "athena-wsdc";

/** Event to preselect in the task form: a default for new tasks, otherwise the task's own (""=General). */
export function initialEventSlug(task: { eventSlug: string | null } | null): string {
  if (!task) return DEFAULT_NEW_TASK_EVENT;
  return task.eventSlug ?? "";
}

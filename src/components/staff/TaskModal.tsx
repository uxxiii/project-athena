"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, MessageSquare, Send, Trash2, X } from "lucide-react";
import { canCreateTaskFor, canDeleteTask, canEditTask } from "@/lib/staff/permissions";
import { initialEventSlug } from "@/lib/staff/ui-helpers";
import type { TaskPriority, TaskStatus } from "@/lib/staff/types";
import {
  EVENT_OPTIONS,
  STATUS_LABEL,
  eventLabel,
  formatDate,
  formatDateTime,
  isOverdue,
  staffFetch,
  ui,
  type MemberLite,
  type StaffMember,
  type StaffTask,
  type TaskComment,
} from "./api";

interface Props {
  me: StaffMember;
  members: MemberLite[];
  task: StaffTask | null; // null = create
  defaultAssigneeId?: string;
  onClose: () => void;
  onSaved: (task: StaffTask | null) => void; // null = deleted
}

export function TaskModal({ me, members, task, defaultAssigneeId, onClose, onSaved }: Props) {
  const isNew = task === null;
  const fullEdit = isNew || (task ? canEditTask(me, task, { title: "" }) : false);
  const canDelete = task ? canDeleteTask(me, task) : false;

  const assignable = useMemo(
    () => members.filter((m) => m.active && canCreateTaskFor(me, m)),
    [members, me]
  );

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [assigneeId, setAssigneeId] = useState(
    task?.assigneeId ?? defaultAssigneeId ?? assignable[0]?.id ?? ""
  );
  const [eventSlug, setEventSlug] = useState(initialEventSlug(task));
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "Former member";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isNew) {
        const { task: created } = await staffFetch<{ task: StaffTask }>("/api/staff/tasks", {
          method: "POST",
          body: JSON.stringify({ title, description, assigneeId, eventSlug, priority, dueDate }),
        });
        onSaved(created);
      } else {
        const body: Record<string, unknown> = fullEdit
          ? { title, description, assigneeId, eventSlug, priority, dueDate, status }
          : { status };
        const { task: updated } = await staffFetch<{ task: StaffTask }>(`/api/staff/tasks/${task.id}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        onSaved(updated);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!task || !window.confirm(`Delete "${task.title}"? This can't be undone.`)) return;
    setBusy(true);
    try {
      await staffFetch(`/api/staff/tasks/${task.id}`, { method: "DELETE" });
      onSaved(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`${ui.panel} border-gold/60 w-full max-w-2xl my-auto`} role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-gold/20">
          <h2 className={`${ui.heading} text-lg`}>{isNew ? "Assign a task" : fullEdit ? "Edit task" : "Task"}</h2>
          <button type="button" onClick={onClose} className="text-cream/60 hover:text-cream cursor-pointer" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={save} className="p-5 space-y-4">
          {fullEdit ? (
            <>
              <div>
                <label className={ui.label} htmlFor="t-title">Title</label>
                <input id="t-title" className={ui.input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />
              </div>
              <div>
                <label className={ui.label} htmlFor="t-desc">Details</label>
                <textarea id="t-desc" className={`${ui.input} min-h-24`} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={5000} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={ui.label} htmlFor="t-assignee">Assign to</label>
                  <select id="t-assignee" className={ui.input} value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} required>
                    {!assignable.some((m) => m.id === assigneeId) && assigneeId && (
                      <option value={assigneeId}>{nameOf(assigneeId)}</option>
                    )}
                    {assignable.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — {m.title || m.department}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={ui.label} htmlFor="t-event">Event</label>
                  <select id="t-event" className={ui.input} value={eventSlug} onChange={(e) => setEventSlug(e.target.value)}>
                    <option value="">General</option>
                    {EVENT_OPTIONS.map((ev) => (
                      <option key={ev.slug} value={ev.slug}>{ev.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={ui.label} htmlFor="t-priority">Priority</label>
                  <select id="t-priority" className={ui.input} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className={ui.label} htmlFor="t-due">Due date</label>
                  <input id="t-due" type="date" className={ui.input} value={dueDate ?? ""} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
            </>
          ) : (
            task && (
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-cream">{task.title}</h3>
                {task.description && <p className="text-cream/75 text-sm whitespace-pre-wrap">{task.description}</p>}
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <Meta label="Event" value={eventLabel(task.eventSlug)} />
                  <Meta label="Priority" value={task.priority} />
                  <Meta label="Due" value={formatDate(task.dueDate)} danger={isOverdue(task)} />
                  <Meta label="From" value={nameOf(task.createdById)} />
                </dl>
              </div>
            )
          )}

          {!isNew && (
            <div>
              <label className={ui.label} htmlFor="t-status">Status</label>
              <div className="flex flex-wrap gap-2" id="t-status">
                {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`px-3 py-1.5 border-2 text-xs font-bold uppercase cursor-pointer ${
                      status === s ? "bg-gold text-[#0b0714] border-black" : "border-gold/30 text-cream/70 hover:border-gold"
                    }`}
                  >
                    {STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p role="alert" className="text-rose-300 text-sm border-l-2 border-rose-500 pl-3">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div>
              {canDelete && (
                <button type="button" onClick={remove} className={ui.btnDanger} disabled={busy}>
                  <Trash2 size={13} /> Delete
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className={ui.btnGhost}>Cancel</button>
              <button type="submit" className={ui.btn} disabled={busy || (isNew && !assigneeId)}>
                {busy && <Loader2 size={13} className="animate-spin" />}
                {isNew ? "Assign task" : "Save"}
              </button>
            </div>
          </div>
        </form>

        {task && <Comments taskId={task.id} nameOf={nameOf} />}
      </div>
    </div>
  );
}

function Meta({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className="border border-gold/20 px-2 py-1.5">
      <dt className="text-[9px] font-mono uppercase tracking-widest text-gold/70">{label}</dt>
      <dd className={`font-bold capitalize ${danger ? "text-rose-300" : "text-cream"}`}>{value}</dd>
    </div>
  );
}

function Comments({ taskId, nameOf }: { taskId: string; nameOf: (id: string) => string }) {
  const [comments, setComments] = useState<TaskComment[] | null>(null);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    staffFetch<{ comments: TaskComment[] }>(`/api/staff/tasks/${taskId}/comments`)
      .then((d) => setComments(d.comments))
      .catch(() => setComments([]));
  }, [taskId]);

  const post = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { comment } = await staffFetch<{ comment: TaskComment }>(`/api/staff/tasks/${taskId}/comments`, {
        method: "POST",
        body: JSON.stringify({ body }),
      });
      setComments((prev) => [...(prev ?? []), comment]);
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not post.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t-2 border-gold/20 p-5 space-y-3">
      <h3 className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-gold font-bold">
        <MessageSquare size={13} /> Comments
      </h3>
      {comments === null ? (
        <p className="text-cream/40 text-sm">Loading…</p>
      ) : comments.length === 0 ? (
        <p className="text-cream/40 text-sm">No comments yet.</p>
      ) : (
        <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {comments.map((c) => (
            <li key={c.id} className="bg-[#0b0714] border border-gold/15 px-3 py-2">
              <div className="flex justify-between gap-2 text-[11px]">
                <span className="font-bold text-gold">{nameOf(c.authorId)}</span>
                <span className="text-cream/40">{formatDateTime(c.createdAt)}</span>
              </div>
              <p className="text-sm text-cream/85 whitespace-pre-wrap">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={post} className="flex gap-2">
        <input className={ui.input} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add an update or question…" maxLength={2000} />
        <button type="submit" className={ui.btn} disabled={busy || !body.trim()} aria-label="Post comment">
          <Send size={13} />
        </button>
      </form>
      {error && <p className="text-rose-300 text-xs">{error}</p>}
    </div>
  );
}

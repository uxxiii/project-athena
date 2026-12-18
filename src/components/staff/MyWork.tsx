"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, Clock, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";
import type { TaskStatus } from "@/lib/staff/types";
import {
  EVENT_OPTIONS,
  PRIORITY_STYLE,
  STATUS_LABEL,
  eventLabel,
  formatDate,
  isOverdue,
  staffFetch,
  todayLocal,
  ui,
  type MemberLite,
  type StaffMember,
  type StaffTask,
  type WorkLog,
} from "./api";
import { TaskModal } from "./TaskModal";

const COLUMNS: TaskStatus[] = ["todo", "in_progress", "done"];
const PRIORITY_RANK = { urgent: 0, high: 1, medium: 2, low: 3 } as const;

export function MyWork({ me, members }: { me: StaffMember; members: MemberLite[] }) {
  const [tasks, setTasks] = useState<StaffTask[] | null>(null);
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [open, setOpen] = useState<StaffTask | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [t, l] = await Promise.all([
        staffFetch<{ tasks: StaffTask[] }>(`/api/staff/tasks?assignee=${me.id}`),
        staffFetch<{ logs: WorkLog[] }>(`/api/staff/logs?staff=${me.id}`),
      ]);
      setTasks(t.tasks);
      setLogs(l.logs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your work.");
    }
  }, [me.id]);

  useEffect(() => {
    load();
  }, [load]);

  const grouped = useMemo(() => {
    const sorted = [...(tasks ?? [])].sort(
      (a, b) =>
        Number(isOverdue(b)) - Number(isOverdue(a)) ||
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999")
    );
    return Object.fromEntries(COLUMNS.map((s) => [s, sorted.filter((t) => t.status === s)])) as Record<
      TaskStatus,
      StaffTask[]
    >;
  }, [tasks]);

  const setStatus = async (task: StaffTask, status: TaskStatus) => {
    setTasks((prev) => prev?.map((t) => (t.id === task.id ? { ...t, status } : t)) ?? prev);
    try {
      const { task: updated } = await staffFetch<{ task: StaffTask }>(`/api/staff/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setTasks((prev) => prev?.map((t) => (t.id === updated.id ? updated : t)) ?? prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
      load();
    }
  };

  const openCount = (tasks ?? []).filter((t) => t.status !== "done").length;
  const overdueCount = (tasks ?? []).filter(isOverdue).length;
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const hoursThisWeek = logs.filter((l) => l.workDate >= weekAgo).reduce((s, l) => s + l.hours, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Open tasks" value={openCount} />
        <Stat label="Overdue" value={overdueCount} danger={overdueCount > 0} />
        <Stat label="Hours (7 days)" value={Math.round(hoursThisWeek * 10) / 10} />
      </div>

      {error && <p role="alert" className="text-rose-300 text-sm border-l-2 border-rose-500 pl-3">{error}</p>}

      <section className="space-y-3">
        <h2 className={`${ui.heading} text-xl`}>My tasks</h2>
        {tasks === null ? (
          <p className="text-cream/50 text-sm flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading…</p>
        ) : tasks.length === 0 ? (
          <div className={`${ui.panel} p-6 text-cream/60 text-sm`}>Nothing assigned to you yet. New tasks will show up here.</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {COLUMNS.map((col) => (
              <div key={col} className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-gold font-bold px-1">
                  <span>{STATUS_LABEL[col]}</span>
                  <span className="text-cream/40">{grouped[col].length}</span>
                </div>
                {grouped[col].map((t) => (
                  <TaskCard key={t.id} task={t} onOpen={() => setOpen(t)} onStatus={(s) => setStatus(t, s)} />
                ))}
                {grouped[col].length === 0 && <div className="border-2 border-dashed border-gold/15 p-4 text-center text-cream/30 text-xs">Empty</div>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <LogWorkForm tasks={(tasks ?? []).filter((t) => t.status !== "done")} onLogged={(log) => setLogs((p) => [log, ...p])} />
        </div>
        <div className="lg:col-span-3 space-y-3">
          <h2 className={`${ui.heading} text-xl`}>My work log</h2>
          <LogList logs={logs} tasks={tasks ?? []} canDelete={() => true} onDeleted={(id) => setLogs((p) => p.filter((l) => l.id !== id))} />
        </div>
      </section>

      {open && (
        <TaskModal
          me={me}
          members={members}
          task={open}
          onClose={() => setOpen(null)}
          onSaved={(saved) => {
            setOpen(null);
            setTasks((prev) =>
              saved ? prev?.map((t) => (t.id === saved.id ? saved : t)) ?? prev : prev?.filter((t) => t.id !== open.id) ?? prev
            );
          }}
        />
      )}
    </div>
  );
}

export function Stat({ label, value, danger }: { label: string; value: number | string; danger?: boolean }) {
  return (
    <div className={`${ui.panel} px-4 py-3`}>
      <div className="text-[10px] font-mono uppercase tracking-widest text-gold/70 font-bold">{label}</div>
      <div className={`font-heading text-2xl sm:text-3xl font-black ${danger ? "text-rose-300" : "text-cream"}`}>{value}</div>
    </div>
  );
}

function TaskCard({
  task,
  onOpen,
  onStatus,
}: {
  task: StaffTask;
  onOpen: () => void;
  onStatus: (s: TaskStatus) => void;
}) {
  const overdue = isOverdue(task);
  return (
    <div className={`${ui.panel} p-3 space-y-2 ${overdue ? "border-rose-500/60" : ""}`}>
      <button type="button" onClick={onOpen} className="text-left w-full cursor-pointer group">
        <div className="font-bold text-cream group-hover:text-gold transition-colors leading-snug">{task.title}</div>
      </button>
      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono uppercase">
        <span className={`px-1.5 py-0.5 border ${PRIORITY_STYLE[task.priority]}`}>{task.priority}</span>
        <span className="px-1.5 py-0.5 border border-gold/25 text-gold/80">{eventLabel(task.eventSlug)}</span>
        {task.dueDate && (
          <span className={`flex items-center gap-1 ${overdue ? "text-rose-300 font-bold" : "text-cream/50"}`}>
            <CalendarClock size={11} /> {overdue ? "Overdue · " : ""}{formatDate(task.dueDate)}
          </span>
        )}
      </div>
      <select
        aria-label="Change status"
        value={task.status}
        onChange={(e) => onStatus(e.target.value as TaskStatus)}
        className="w-full bg-[#0b0714] border border-gold/20 text-xs text-cream px-2 py-1"
      >
        {COLUMNS.map((s) => (
          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
        ))}
      </select>
    </div>
  );
}

function LogWorkForm({ tasks, onLogged }: { tasks: StaffTask[]; onLogged: (log: WorkLog) => void }) {
  const [summary, setSummary] = useState("");
  const [hours, setHours] = useState("1");
  const [workDate, setWorkDate] = useState(todayLocal());
  const [taskId, setTaskId] = useState("");
  const [eventSlug, setEventSlug] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const { log } = await staffFetch<{ log: WorkLog }>("/api/staff/logs", {
        method: "POST",
        body: JSON.stringify({ summary, hours: Number(hours), workDate, taskId, eventSlug, link }),
      });
      onLogged(log);
      setSummary("");
      setLink("");
      setMsg({ ok: true, text: "Logged. Nice work." });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not log work." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${ui.panel} p-5 space-y-4`}>
      <h2 className={`${ui.heading} text-xl flex items-center gap-2`}><Plus size={18} className="text-gold" /> Log work</h2>
      <div>
        <label className={ui.label} htmlFor="l-summary">What did you do?</label>
        <textarea id="l-summary" className={`${ui.input} min-h-20`} value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={2000} required placeholder="e.g. Designed 3 WSDC promo posts and sent for review" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={ui.label} htmlFor="l-hours">Hours</label>
          <input id="l-hours" type="number" min="0" max="24" step="0.25" className={ui.input} value={hours} onChange={(e) => setHours(e.target.value)} required />
        </div>
        <div>
          <label className={ui.label} htmlFor="l-date">Date</label>
          <input id="l-date" type="date" max={todayLocal()} className={ui.input} value={workDate} onChange={(e) => setWorkDate(e.target.value)} required />
        </div>
      </div>
      <div>
        <label className={ui.label} htmlFor="l-task">Task (optional)</label>
        <select id="l-task" className={ui.input} value={taskId} onChange={(e) => setTaskId(e.target.value)}>
          <option value="">— Not linked to a task —</option>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>
      </div>
      {!taskId && (
        <div>
          <label className={ui.label} htmlFor="l-event">Event (optional)</label>
          <select id="l-event" className={ui.input} value={eventSlug} onChange={(e) => setEventSlug(e.target.value)}>
            <option value="">General</option>
            {EVENT_OPTIONS.map((ev) => (
              <option key={ev.slug} value={ev.slug}>{ev.label}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label className={ui.label} htmlFor="l-link">Link (optional)</label>
        <input id="l-link" type="url" className={ui.input} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://drive.google.com/…" />
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-emerald-300" : "text-rose-300"}`}>{msg.text}</p>}
      <button type="submit" className={`${ui.btn} w-full`} disabled={busy}>
        {busy && <Loader2 size={13} className="animate-spin" />} Save log
      </button>
    </form>
  );
}

export function LogList({
  logs,
  tasks,
  nameOf,
  canDelete,
  onDeleted,
}: {
  logs: WorkLog[];
  tasks: StaffTask[];
  nameOf?: (id: string) => string;
  canDelete: (log: WorkLog) => boolean;
  onDeleted: (id: string) => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  if (logs.length === 0) {
    return <div className={`${ui.panel} p-6 text-cream/60 text-sm`}>No work logged yet.</div>;
  }
  const remove = async (log: WorkLog) => {
    if (!window.confirm("Delete this log entry?")) return;
    setBusyId(log.id);
    try {
      await staffFetch(`/api/staff/logs/${log.id}`, { method: "DELETE" });
      onDeleted(log.id);
    } catch {
      setBusyId(null);
    }
  };
  return (
    <ul className="space-y-2">
      {logs.map((l) => {
        const task = l.taskId ? tasks.find((t) => t.id === l.taskId) : null;
        return (
          <li key={l.id} className={`${ui.panel} shadow-none p-3 flex gap-3`}>
            <div className="shrink-0 w-14 text-center border-r border-gold/20 pr-3">
              <div className="font-heading text-lg font-black text-gold leading-none">{l.hours}</div>
              <div className="text-[9px] font-mono uppercase text-cream/50 flex items-center justify-center gap-0.5"><Clock size={9} />hrs</div>
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-cream/50">
                {nameOf && <span className="font-bold text-gold">{nameOf(l.staffId)}</span>}
                <span>{formatDate(l.workDate)}</span>
                <span className="font-mono uppercase">· {eventLabel(l.eventSlug)}</span>
                {task && <span className="truncate">· {task.title}</span>}
              </div>
              <p className="text-sm text-cream/90 whitespace-pre-wrap break-words">{l.summary}</p>
              {l.link && (
                <a href={l.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-sky-300 hover:underline break-all">
                  <ExternalLink size={11} /> {l.link}
                </a>
              )}
            </div>
            {canDelete(l) && (
              <button type="button" onClick={() => remove(l)} disabled={busyId === l.id} className="self-start text-cream/30 hover:text-rose-300 cursor-pointer" aria-label="Delete log">
                <Trash2 size={14} />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

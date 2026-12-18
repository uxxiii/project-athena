"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Loader2, Plus } from "lucide-react";
import type { TaskStatus } from "@/lib/staff/types";
import {
  EVENT_OPTIONS,
  PRIORITY_STYLE,
  STATUS_LABEL,
  eventLabel,
  formatDate,
  isOverdue,
  staffFetch,
  ui,
  type MemberLite,
  type StaffMember,
  type StaffTask,
} from "./api";
import { TaskModal } from "./TaskModal";

export function TeamBoard({ me, members }: { me: StaffMember; members: MemberLite[] }) {
  const [tasks, setTasks] = useState<StaffTask[] | null>(null);
  const [error, setError] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [personFilter, setPersonFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "open" | TaskStatus>("open");
  const [modal, setModal] = useState<{ task: StaffTask | null; assigneeId?: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const { tasks } = await staffFetch<{ tasks: StaffTask[] }>("/api/staff/tasks");
      setTasks(tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load tasks.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const nameOf = useCallback((id: string) => members.find((m) => m.id === id)?.name ?? "Former member", [members]);

  // People in my scope: everyone for secretariat, my department (+ me) for heads.
  const team = useMemo(
    () =>
      members.filter(
        (m) => m.active && (me.role === "secretariat" || m.department === me.department || m.id === me.id)
      ),
    [members, me]
  );
  const departments = useMemo(() => Array.from(new Set(team.map((m) => m.department))).sort(), [team]);

  const summary = useMemo(() => {
    const all = tasks ?? [];
    return team
      .map((m) => {
        const mine = all.filter((t) => t.assigneeId === m.id);
        return {
          member: m,
          open: mine.filter((t) => t.status !== "done").length,
          overdue: mine.filter(isOverdue).length,
          done: mine.filter((t) => t.status === "done").length,
        };
      })
      .sort((a, b) => b.overdue - a.overdue || b.open - a.open || a.member.name.localeCompare(b.member.name));
  }, [tasks, team]);

  const filtered = useMemo(
    () =>
      (tasks ?? []).filter(
        (t) =>
          (!eventFilter || (eventFilter === "general" ? !t.eventSlug : t.eventSlug === eventFilter)) &&
          (!personFilter || t.assigneeId === personFilter) &&
          (!deptFilter || t.department === deptFilter) &&
          (!statusFilter || (statusFilter === "open" ? t.status !== "done" : t.status === statusFilter))
      ),
    [tasks, eventFilter, personFilter, deptFilter, statusFilter]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`${ui.heading} text-xl`}>
          {me.role === "secretariat" ? "Whole team" : `${me.department} team`}
        </h2>
        <div className="flex flex-wrap gap-2">
          <a href="/api/staff/export?type=tasks" className={ui.btnGhost}><Download size={13} /> Tasks CSV</a>
          <a href="/api/staff/export?type=logs" className={ui.btnGhost}><Download size={13} /> Logs CSV</a>
          <button type="button" className={ui.btn} onClick={() => setModal({ task: null })}>
            <Plus size={14} /> Assign task
          </button>
        </div>
      </div>

      {error && <p role="alert" className="text-rose-300 text-sm border-l-2 border-rose-500 pl-3">{error}</p>}

      {tasks === null ? (
        <p className="text-cream/50 text-sm flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading…</p>
      ) : (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {summary.map(({ member, open, overdue, done }) => (
              <button
                key={member.id}
                type="button"
                onClick={() => setPersonFilter((p) => (p === member.id ? "" : member.id))}
                className={`${ui.panel} p-3 text-left cursor-pointer transition-colors ${
                  personFilter === member.id ? "border-gold" : "hover:border-gold/60"
                }`}
              >
                <div className="font-bold text-cream truncate">{member.name}</div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-gold/70 truncate">{member.title || member.department}</div>
                <div className="mt-2 flex gap-3 text-xs">
                  <span className="text-cream/80"><b className="text-cream">{open}</b> open</span>
                  <span className={overdue ? "text-rose-300 font-bold" : "text-cream/40"}>{overdue} overdue</span>
                  <span className="text-emerald-300/80">{done} done</span>
                </div>
              </button>
            ))}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <FilterSelect label="Event" value={eventFilter} onChange={setEventFilter}>
                <option value="">All events</option>
                {EVENT_OPTIONS.map((e) => <option key={e.slug} value={e.slug}>{e.label}</option>)}
                <option value="general">General</option>
              </FilterSelect>
              {me.role === "secretariat" && (
                <FilterSelect label="Department" value={deptFilter} onChange={setDeptFilter}>
                  <option value="">All departments</option>
                  {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                </FilterSelect>
              )}
              <FilterSelect label="Person" value={personFilter} onChange={setPersonFilter}>
                <option value="">Everyone</option>
                {team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </FilterSelect>
              <FilterSelect label="Status" value={statusFilter} onChange={(v) => setStatusFilter(v as typeof statusFilter)}>
                <option value="open">Open (not done)</option>
                <option value="">All</option>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </FilterSelect>
            </div>

            {filtered.length === 0 ? (
              <div className={`${ui.panel} p-6 text-cream/60 text-sm`}>No tasks match these filters.</div>
            ) : (
              <div className={`${ui.panel} overflow-x-auto`}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[10px] font-mono uppercase tracking-widest text-gold/80 border-b-2 border-gold/20">
                      <th className="px-3 py-2">Task</th>
                      <th className="px-3 py-2">Assignee</th>
                      <th className="px-3 py-2">Event</th>
                      <th className="px-3 py-2">Priority</th>
                      <th className="px-3 py-2">Due</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => {
                      const overdue = isOverdue(t);
                      return (
                        <tr
                          key={t.id}
                          onClick={() => setModal({ task: t })}
                          className="border-b border-gold/10 hover:bg-gold/5 cursor-pointer"
                        >
                          <td className="px-3 py-2 font-bold text-cream max-w-xs truncate">{t.title}</td>
                          <td className="px-3 py-2 text-cream/80 whitespace-nowrap">{nameOf(t.assigneeId)}</td>
                          <td className="px-3 py-2 text-cream/60 whitespace-nowrap">{eventLabel(t.eventSlug)}</td>
                          <td className="px-3 py-2">
                            <span className={`px-1.5 py-0.5 border text-[10px] font-mono uppercase ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                          </td>
                          <td className={`px-3 py-2 whitespace-nowrap ${overdue ? "text-rose-300 font-bold" : "text-cream/60"}`}>
                            {formatDate(t.dueDate)}
                          </td>
                          <td className="px-3 py-2 whitespace-nowrap text-cream/80">{STATUS_LABEL[t.status]}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {modal && (
        <TaskModal
          me={me}
          members={members}
          task={modal.task}
          defaultAssigneeId={modal.assigneeId ?? (personFilter || undefined)}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 bg-[#140b24] border-2 border-gold/25 px-2 py-1">
      <span className="text-[10px] font-mono uppercase tracking-widest text-gold/70 font-bold">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="bg-transparent text-cream text-xs outline-none py-1">
        {children}
      </select>
    </label>
  );
}

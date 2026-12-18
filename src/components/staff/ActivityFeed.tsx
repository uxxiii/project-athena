"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  EVENT_OPTIONS,
  staffFetch,
  ui,
  type MemberLite,
  type StaffMember,
  type StaffTask,
  type WorkLog,
} from "./api";
import { LogList, Stat } from "./MyWork";

export function ActivityFeed({ me, members }: { me: StaffMember; members: MemberLite[] }) {
  const [logs, setLogs] = useState<WorkLog[] | null>(null);
  const [tasks, setTasks] = useState<StaffTask[]>([]);
  const [person, setPerson] = useState("");
  const [eventSlug, setEventSlug] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [l, t] = await Promise.all([
        staffFetch<{ logs: WorkLog[] }>("/api/staff/logs"),
        staffFetch<{ tasks: StaffTask[] }>("/api/staff/tasks"),
      ]);
      setLogs(l.logs);
      setTasks(t.tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load activity.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const nameOf = useCallback((id: string) => members.find((m) => m.id === id)?.name ?? "Former member", [members]);
  const people = useMemo(
    () => Array.from(new Set((logs ?? []).map((l) => l.staffId))).map((id) => ({ id, name: nameOf(id) })),
    [logs, nameOf]
  );

  const filtered = useMemo(
    () =>
      (logs ?? []).filter(
        (l) =>
          (!person || l.staffId === person) &&
          (!eventSlug || (eventSlug === "general" ? !l.eventSlug : l.eventSlug === eventSlug))
      ),
    [logs, person, eventSlug]
  );

  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const recent = filtered.filter((l) => l.workDate >= weekAgo);
  const hours = (list: WorkLog[]) => Math.round(list.reduce((s, l) => s + l.hours, 0) * 10) / 10;

  return (
    <div className="space-y-6">
      <h2 className={`${ui.heading} text-xl`}>Activity</h2>
      {error && <p role="alert" className="text-rose-300 text-sm border-l-2 border-rose-500 pl-3">{error}</p>}

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Entries (7 days)" value={recent.length} />
        <Stat label="Hours (7 days)" value={hours(recent)} />
        <Stat label="Hours (all shown)" value={hours(filtered)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <select aria-label="Filter by person" className={`${ui.input} w-auto`} value={person} onChange={(e) => setPerson(e.target.value)}>
          <option value="">Everyone</option>
          {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select aria-label="Filter by event" className={`${ui.input} w-auto`} value={eventSlug} onChange={(e) => setEventSlug(e.target.value)}>
          <option value="">All events</option>
          {EVENT_OPTIONS.map((e) => <option key={e.slug} value={e.slug}>{e.label}</option>)}
          <option value="general">General</option>
        </select>
      </div>

      {logs === null ? (
        <p className="text-cream/50 text-sm flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading…</p>
      ) : (
        <LogList
          logs={filtered}
          tasks={tasks}
          nameOf={nameOf}
          canDelete={(l) => l.staffId === me.id || me.role === "secretariat"}
          onDeleted={(id) => setLogs((p) => p?.filter((l) => l.id !== id) ?? p)}
        />
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Copy, KeyRound, Loader2, UserPlus, X } from "lucide-react";
import type { StaffRole } from "@/lib/staff/types";
import { staffFetch, ui, type MemberLite, type StaffMember } from "./api";

const ROLE_LABEL: Record<StaffRole, string> = {
  secretariat: "Secretariat",
  head: "USG / Head",
  member: "Member",
};

export function MembersAdmin({
  me,
  members,
  onChange,
}: {
  me: StaffMember;
  members: MemberLite[];
  onChange: () => void;
}) {
  const [reveal, setReveal] = useState<{ name: string; username: string; passcode: string } | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(false);

  const departments = useMemo(() => Array.from(new Set(members.map((m) => m.department))).sort(), [members]);
  const visible = members.filter((m) => showInactive || m.active);

  const patch = async (m: MemberLite, body: Record<string, unknown>) => {
    setBusyId(m.id);
    setError("");
    try {
      const res = await staffFetch<{ member: StaffMember; passcode?: string }>(`/api/staff/members/${m.id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (res.passcode) setReveal({ name: res.member.name, username: res.member.username, passcode: res.passcode });
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={`${ui.heading} text-xl`}>Team members</h2>
        <label className="flex items-center gap-2 text-xs text-cream/70 cursor-pointer">
          <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
          Show deactivated
        </label>
      </div>

      {reveal && <PasscodeReveal {...reveal} onClose={() => setReveal(null)} />}
      {error && <p role="alert" className="text-rose-300 text-sm border-l-2 border-rose-500 pl-3">{error}</p>}

      <AddMemberForm
        departments={departments}
        onCreated={(m, passcode) => {
          setReveal({ name: m.name, username: m.username, passcode });
          onChange();
        }}
      />

      <div className={`${ui.panel} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] font-mono uppercase tracking-widest text-gold/80 border-b-2 border-gold/20">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Username</th>
              <th className="px-3 py-2">Access</th>
              <th className="px-3 py-2">Department</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((m) => {
              const isMe = m.id === me.id;
              const busy = busyId === m.id;
              return (
                <tr key={m.id} className={`border-b border-gold/10 ${m.active ? "" : "opacity-50"}`}>
                  <td className="px-3 py-2">
                    <div className="font-bold text-cream">{m.name}{isMe && <span className="text-gold/70 font-normal"> (you)</span>}</div>
                    <div className="text-[11px] text-cream/50">{m.title}</div>
                  </td>
                  <td className="px-3 py-2 font-mono text-cream/80">{m.username}</td>
                  <td className="px-3 py-2">
                    <select
                      aria-label={`Access level for ${m.name}`}
                      className="bg-[#0b0714] border border-gold/25 text-xs text-cream px-2 py-1"
                      value={m.role}
                      disabled={busy || isMe}
                      onChange={(e) => patch(m, { role: e.target.value })}
                    >
                      {(Object.keys(ROLE_LABEL) as StaffRole[]).map((r) => (
                        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <DepartmentField
                      value={m.department}
                      departments={departments}
                      disabled={busy}
                      onSave={(department) => patch(m, { department })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className={ui.btnGhost}
                        disabled={busy}
                        onClick={() => window.confirm(`Reset ${m.name}'s passcode? Their old one stops working.`) && patch(m, { resetPasscode: true })}
                      >
                        <KeyRound size={12} /> Reset code
                      </button>
                      {!isMe && (
                        <button
                          type="button"
                          className={m.active ? ui.btnDanger : ui.btnGhost}
                          disabled={busy}
                          onClick={() =>
                            (!m.active || window.confirm(`Deactivate ${m.name}? They'll be signed out and can't log in.`)) &&
                            patch(m, { active: !m.active })
                          }
                        >
                          {m.active ? "Deactivate" : "Reactivate"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DepartmentField({
  value,
  departments,
  disabled,
  onSave,
}: {
  value: string;
  departments: string[];
  disabled: boolean;
  onSave: (v: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const listId = "staff-departments";
  return (
    <>
      <input
        aria-label="Department"
        list={listId}
        className="bg-[#0b0714] border border-gold/25 text-xs text-cream px-2 py-1 w-44"
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft.trim() && draft.trim() !== value && onSave(draft.trim())}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      />
      <datalist id={listId}>
        {departments.map((d) => <option key={d} value={d} />)}
      </datalist>
    </>
  );
}

function AddMemberForm({
  departments,
  onCreated,
}: {
  departments: string[];
  onCreated: (m: StaffMember, passcode: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<StaffRole>("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const suggestUsername = (n: string) =>
    (n.trim().split(/\s+/)[0] || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  if (!open) {
    return (
      <button type="button" className={ui.btn} onClick={() => setOpen(true)}>
        <UserPlus size={14} /> Add member
      </button>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await staffFetch<{ member: StaffMember; passcode: string }>("/api/staff/members", {
        method: "POST",
        body: JSON.stringify({ name, username, title, department, role }),
      });
      onCreated(res.member, res.passcode);
      setOpen(false);
      setName("");
      setUsername("");
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add member.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${ui.panel} p-5 space-y-4`}>
      <div className="flex justify-between items-center">
        <h3 className={`${ui.heading} text-lg`}>Add a team member</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-cream/60 hover:text-cream cursor-pointer" aria-label="Close"><X size={16} /></button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label className={ui.label} htmlFor="m-name">Full name</label>
          <input id="m-name" className={ui.input} value={name} required onChange={(e) => {
            setName(e.target.value);
            if (!username || username === suggestUsername(name)) setUsername(suggestUsername(e.target.value));
          }} />
        </div>
        <div>
          <label className={ui.label} htmlFor="m-username">Username</label>
          <input id="m-username" className={`${ui.input} font-mono`} value={username} required pattern="[a-z0-9._\-]{2,32}" onChange={(e) => setUsername(e.target.value.toLowerCase())} />
        </div>
        <div>
          <label className={ui.label} htmlFor="m-title">Title</label>
          <input id="m-title" className={ui.input} value={title} placeholder="e.g. Design Associate" onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className={ui.label} htmlFor="m-dept">Department</label>
          <input id="m-dept" list="staff-departments-add" className={ui.input} value={department} required onChange={(e) => setDepartment(e.target.value)} />
          <datalist id="staff-departments-add">
            {departments.map((d) => <option key={d} value={d} />)}
          </datalist>
        </div>
        <div>
          <label className={ui.label} htmlFor="m-role">Access</label>
          <select id="m-role" className={ui.input} value={role} onChange={(e) => setRole(e.target.value as StaffRole)}>
            {(Object.keys(ROLE_LABEL) as StaffRole[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="text-rose-300 text-sm">{error}</p>}
      <button type="submit" className={ui.btn} disabled={busy}>
        {busy && <Loader2 size={13} className="animate-spin" />} Create & get passcode
      </button>
    </form>
  );
}

function PasscodeReveal({ name, username, passcode, onClose }: { name: string; username: string; passcode: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = `Athena staff dashboard\nLink: ${typeof window !== "undefined" ? window.location.origin : ""}/staff\nUsername: ${username}\nPasscode: ${passcode}`;
  return (
    <div className="bg-emerald-500/10 border-2 border-emerald-400/60 p-4 space-y-2">
      <div className="flex justify-between items-start gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-emerald-300 font-bold">Passcode for {name} — shown once</div>
          <div className="mt-1 text-cream">
            Username <b className="font-mono">{username}</b> · Passcode <b className="font-mono text-lg tracking-widest text-gold">{passcode}</b>
          </div>
        </div>
        <button type="button" onClick={onClose} className="text-cream/60 hover:text-cream cursor-pointer" aria-label="Dismiss"><X size={16} /></button>
      </div>
      <button
        type="button"
        className={ui.btnGhost}
        onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}
      >
        <Copy size={12} /> {copied ? "Copied" : "Copy login message"}
      </button>
    </div>
  );
}

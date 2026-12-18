"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ClipboardList, Loader2, LogOut, Users, UsersRound } from "lucide-react";
import { staffFetch, ui, type MemberLite, type StaffMember } from "@/components/staff/api";
import { MyWork } from "@/components/staff/MyWork";
import { TeamBoard } from "@/components/staff/TeamBoard";
import { ActivityFeed } from "@/components/staff/ActivityFeed";
import { MembersAdmin } from "@/components/staff/MembersAdmin";

type Tab = "mine" | "team" | "activity" | "members";

const ROLE_BADGE: Record<StaffMember["role"], string> = {
  secretariat: "Secretariat",
  head: "USG / Head",
  member: "Member",
};

export default function StaffDashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<StaffMember | null>(null);
  const [members, setMembers] = useState<MemberLite[]>([]);
  const [tab, setTab] = useState<Tab>("mine");
  const [error, setError] = useState("");

  const loadMembers = useCallback(async () => {
    const { members } = await staffFetch<{ members: MemberLite[] }>("/api/staff/members");
    setMembers(members);
  }, []);

  useEffect(() => {
    staffFetch<{ member: StaffMember }>("/api/staff/session")
      .then(async ({ member }) => {
        setMe(member);
        await loadMembers();
      })
      .catch((err) => {
        if (err?.status === 401) router.replace("/staff/login");
        else setError(err instanceof Error ? err.message : "Could not load the dashboard.");
      });
  }, [router, loadMembers]);

  const signOut = async () => {
    await fetch("/api/staff/session", { method: "DELETE" }).catch(() => {});
    router.replace("/staff/login");
  };

  if (!me) {
    return (
      <div className="min-h-screen neo-grid-bg flex items-center justify-center text-cream/60 text-sm gap-2">
        {error ? <span className="text-rose-300">{error}</span> : <><Loader2 size={16} className="animate-spin" /> Loading dashboard…</>}
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode; show: boolean }> = [
    { id: "mine", label: "My work", icon: <ClipboardList size={14} />, show: true },
    { id: "team", label: "Team", icon: <UsersRound size={14} />, show: me.role !== "member" },
    { id: "activity", label: "Activity", icon: <Activity size={14} />, show: me.role !== "member" },
    { id: "members", label: "Members", icon: <Users size={14} />, show: me.role === "secretariat" },
  ];

  return (
    <div className="min-h-screen neo-grid-bg">
      <header className="border-b-2 border-gold/30 bg-[#0b0714]/95 sticky top-0 z-40 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">Project Athena · Staff</div>
            <div className="font-heading font-black uppercase text-cream text-lg leading-tight">
              Hi, {me.name.split(" ")[0]}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs text-cream/80">{me.title || me.department}</div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-gold/70">{ROLE_BADGE[me.role]}</div>
            </div>
            <button type="button" onClick={signOut} className={ui.btnGhost}>
              <LogOut size={13} /> Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 flex gap-1 overflow-x-auto" aria-label="Dashboard sections">
          {tabs.filter((t) => t.show).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 -mb-[2px] whitespace-nowrap cursor-pointer transition-colors ${
                tab === t.id ? "border-gold text-gold" : "border-transparent text-cream/60 hover:text-cream"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {tab === "mine" && <MyWork me={me} members={members} />}
        {tab === "team" && me.role !== "member" && <TeamBoard me={me} members={members} />}
        {tab === "activity" && me.role !== "member" && <ActivityFeed me={me} members={members} />}
        {tab === "members" && me.role === "secretariat" && (
          <MembersAdmin me={me} members={members} onChange={loadMembers} />
        )}
      </main>
    </div>
  );
}

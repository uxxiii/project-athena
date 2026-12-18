"use client";

import type { StaffMember, StaffTask, TaskComment, WorkLog } from "@/lib/staff/types";

export type { StaffMember, StaffTask, TaskComment, WorkLog };

/** Members as non-managers see them (no username/createdAt). */
export type MemberLite = Pick<StaffMember, "id" | "name" | "role" | "department" | "title" | "active"> &
  Partial<Pick<StaffMember, "username" | "createdAt">>;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function staffFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: init?.body ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
  });
  if (res.status === 401 && typeof window !== "undefined" && !url.endsWith("/api/staff/session")) {
    window.location.href = "/staff/login";
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || "Something went wrong.", res.status);
  return data as T;
}

export const EVENT_OPTIONS = [
  { slug: "athena-masterclass", label: "Masterclass" },
  { slug: "athena-wsdc", label: "WSDC 2027" },
  { slug: "athena-summit", label: "Summit 2026" },
  { slug: "mun-picnic", label: "MUN Picnic" },
] as const;

export function eventLabel(slug: string | null): string {
  if (!slug) return "General";
  return EVENT_OPTIONS.find((e) => e.slug === slug)?.label ?? slug;
}

export const STATUS_LABEL: Record<StaffTask["status"], string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export const PRIORITY_STYLE: Record<StaffTask["priority"], string> = {
  low: "border-cream/20 text-cream/60",
  medium: "border-sky-400/50 text-sky-300",
  high: "border-amber-400/60 text-amber-300",
  urgent: "border-rose-500/70 text-rose-300 bg-rose-500/10",
};

export function todayLocal(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function isOverdue(task: Pick<StaffTask, "dueDate" | "status">): boolean {
  return Boolean(task.dueDate && task.status !== "done" && task.dueDate < todayLocal());
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Shared class names so every panel matches the site's neo-brutal look.
export const ui = {
  panel: "bg-[#140b24] border-2 border-gold/30 shadow-[4px_4px_0px_0px_#000]",
  input:
    "w-full bg-[#0b0714] border-2 border-gold/25 focus:border-gold outline-none px-3 py-2 text-sm text-cream placeholder:text-cream/30",
  label: "block text-[10px] font-mono uppercase tracking-widest text-gold/80 font-bold mb-1",
  btn: "inline-flex items-center justify-center gap-2 px-4 py-2 bg-gold text-[#0b0714] border-2 border-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
  btnGhost:
    "inline-flex items-center justify-center gap-2 px-3 py-2 border-2 border-gold/30 hover:border-gold text-cream text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50",
  btnDanger:
    "inline-flex items-center justify-center gap-2 px-3 py-2 border-2 border-rose-500/50 hover:bg-rose-500/15 text-rose-300 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50",
  heading: "font-heading font-black uppercase tracking-tight text-cream",
};

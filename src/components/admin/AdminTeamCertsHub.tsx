"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Mail,
  RefreshCw,
  Copy,
  Check,
  Download,
  ExternalLink,
  Trash2,
  Search,
  Users,
} from "lucide-react";
import type { TeamCertEntry } from "@/lib/team-cert-storage";

const TEAM_CERT_FORM_URL = "https://projectathena.site/summit-team-certs-26";

export function AdminTeamCertsHub() {
  const [entries, setEntries] = useState<TeamCertEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmails, setCopiedEmails] = useState(false);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/team-certs", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
      }
    } catch (err) {
      console.error("Failed to fetch team cert entries:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const roles = useMemo(() => {
    const set = new Set(entries.map((e) => e.role));
    return ["ALL", ...Array.from(set)];
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (roleFilter !== "ALL" && e.role !== roleFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        (e.roleDetail || "").toLowerCase().includes(q)
      );
    });
  }, [entries, search, roleFilter]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(TEAM_CERT_FORM_URL);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyAllEmails = () => {
    const list = filtered.map((e) => e.email).join(", ");
    navigator.clipboard.writeText(list);
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2000);
  };

  const handleExportCsv = () => {
    const header = ["ID", "Name", "Role", "Role Detail", "Email", "Phone", "Submitted At"];
    const rows = filtered.map((e) => [
      e.id,
      e.name,
      e.role,
      e.roleDetail || "",
      e.email,
      e.phone || "",
      e.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "athena-summit-2026-team-cert-emails.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch("/api/team-certs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id }),
      });
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
      }
    } catch (err) {
      console.error("Failed to delete entry:", err);
    }
  };

  return (
    <div className="bg-[#140b24] border-2 border-white/15 p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] space-y-6">
      {/* Header & Shareable Temp Link */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold block">
            Athena Summit 2026 • Certificate Distribution
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl text-cream font-bold flex items-center gap-2 mt-0.5">
            <Users size={24} className="text-gold" />
            OC, CA &amp; Organiser Emails ({entries.length})
          </h2>
          <p className="text-xs text-cream/60 mt-1">
            Share the temp form link below with OCs, CAs, and event organisers to collect their Name, Role, and Email.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gold text-[#0b0714] border-2 border-black text-xs font-mono font-black uppercase shadow-[2px_2px_0px_0px_#000] cursor-pointer"
          >
            {copiedLink ? <Check size={13} /> : <Copy size={13} />}
            <span>{copiedLink ? "Link Copied!" : "Copy Share Link"}</span>
          </button>

          <a
            href="/summit-team-certs-26"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0b0714] text-gold border border-gold/40 hover:border-gold text-xs font-mono font-bold uppercase"
          >
            <ExternalLink size={13} />
            <span>Open Form</span>
          </a>

          <button
            type="button"
            onClick={fetchEntries}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0b0714] text-cream/80 border border-white/20 hover:border-gold/50 text-xs font-mono font-bold uppercase cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Link Banner */}
      <div className="bg-[#0b0714] border border-gold/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
        <span className="text-cream/60">Temp Shareable Link:</span>
        <span className="text-gold font-bold break-all">{TEAM_CERT_FORM_URL}</span>
      </div>

      {/* Search, Filter & Export Actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or role..."
              className="w-full pl-9 pr-3 py-2 bg-[#0b0714] border border-white/20 text-cream text-xs font-mono outline-none focus:border-gold"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-[#0b0714] border border-white/20 text-cream text-xs font-mono outline-none focus:border-gold"
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r === "ALL" ? "All Roles" : r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleCopyAllEmails}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0b0714] text-gold border border-gold/40 hover:border-gold text-xs font-mono font-bold uppercase cursor-pointer disabled:opacity-40"
          >
            {copiedEmails ? <Check size={13} /> : <Mail size={13} />}
            <span>{copiedEmails ? "Copied Emails!" : `Copy Emails (${filtered.length})`}</span>
          </button>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400 text-xs font-mono font-bold uppercase cursor-pointer disabled:opacity-40"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-10 text-center text-xs font-mono text-cream/50">
          Loading submitted team emails...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center border border-dashed border-white/15 text-xs font-mono text-cream/50">
          No submissions yet. Share <span className="text-gold">{TEAM_CERT_FORM_URL}</span> with your OCs, CAs &amp; organisers.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/15 text-[10px] font-mono uppercase tracking-wider text-cream/50">
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Phone</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.03]">
                  <td className="py-3 pr-4 font-bold text-cream">{item.name}</td>
                  <td className="py-3 pr-4">
                    <span className="inline-block px-2 py-0.5 bg-gold/15 border border-gold/40 text-gold font-mono text-[10px] font-bold uppercase">
                      {item.role}
                    </span>
                    {item.roleDetail && (
                      <span className="block text-[11px] text-cream/60 mt-0.5">
                        {item.roleDetail}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-emerald-300">{item.email}</td>
                  <td className="py-3 pr-4 font-mono text-cream/70">{item.phone || "—"}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono text-rose-300 hover:text-rose-200 border border-rose-500/30 hover:border-rose-400 cursor-pointer"
                      title="Delete entry"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

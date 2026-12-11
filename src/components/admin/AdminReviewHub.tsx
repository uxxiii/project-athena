"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Feather,
  RefreshCw,
  Award,
  CheckCircle2,
  Clock,
  Archive,
  Trash2,
  Eye,
  Mail,
  ExternalLink,
  X,
} from "lucide-react";
import type { ReviewSubmission, ReviewStatus } from "@/lib/review-storage";

interface AdminReviewHubProps {
  adminPassword: string;
}

export function AdminReviewHub({ adminPassword }: AdminReviewHubProps) {
  const [submissions, setSubmissions] = useState<ReviewSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");
  const [viewing, setViewing] = useState<ReviewSubmission | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/review?mode=admin&adminPassword=${encodeURIComponent(adminPassword)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
      }
    } catch (err) {
      console.error("Failed to fetch Athena Review submissions:", err);
    } finally {
      setLoading(false);
    }
  }, [adminPassword]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const callAction = async (payload: Record<string, unknown>, successMsg: string) => {
    setBusyId(String(payload.id || "busy"));
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, adminPassword }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.submissions) setSubmissions(data.submissions);
        if (viewing && data.submission && viewing.id === data.submission.id) {
          setViewing(data.submission);
        }
        showToast(successMsg);
      }
    } finally {
      setBusyId(null);
    }
  };

  const filtered = submissions.filter((s) => (filter === "all" ? true : s.status === filter));
  const counts = {
    all: submissions.length,
    pending: submissions.filter((s) => s.status === "pending").length,
    featured: submissions.filter((s) => s.status === "featured").length,
    published: submissions.filter((s) => s.status === "published").length,
    archived: submissions.filter((s) => s.status === "archived").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#140b24] border-2 border-gold/40 p-6 shadow-[6px_6px_0px_0px_#000]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-gold font-bold">
              Editorial Desk • The Athena Review
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-cream uppercase mt-1 flex items-center gap-2.5">
              <Feather size={24} className="text-gold" />
              Submissions &amp; Feature of the Week
            </h2>
            <p className="text-xs text-cream/60 mt-1">
              Review open student submissions, promote one piece as the 7-day Feature of the Week, or publish to the reading archive.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/review"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-bold uppercase border-2 border-gold bg-gold/15 text-gold hover:bg-gold hover:text-[#0b0714] transition-colors"
            >
              <ExternalLink size={14} /> Open /review
            </Link>
            <button
              type="button"
              onClick={fetchSubmissions}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-bold uppercase border-2 border-white/20 bg-[#0b0714] text-cream/80 hover:border-gold hover:text-gold transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10">
          {(["all", "pending", "featured", "published", "archived"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-[11px] font-mono font-bold uppercase border cursor-pointer ${
                filter === tab
                  ? "bg-gold text-[#0b0714] border-black font-black"
                  : "bg-[#0b0714] text-cream/70 border-white/15 hover:border-gold/50"
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        {toast && (
          <div className="mt-4 px-4 py-2.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
            {toast}
          </div>
        )}
      </div>

      {/* Submissions List */}
      {loading ? (
        <div className="bg-[#140b24] border-2 border-white/15 p-10 text-center font-mono text-xs text-cream/50">
          Loading editorial submissions...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#140b24] border-2 border-white/15 p-12 text-center space-y-2">
          <Feather size={28} className="mx-auto text-gold/40" />
          <p className="font-heading text-lg font-bold text-cream/80">No Submissions in This View</p>
          <p className="text-xs font-mono text-cream/50">
            Share <span className="text-gold">https://projectathena.site/review/submit</span> to start receiving essays, reflections, and ideas.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((s) => (
            <div
              key={s.id}
              className={`bg-[#140b24] border-2 p-5 shadow-[5px_5px_0px_0px_#000] space-y-4 ${
                s.status === "featured"
                  ? "border-gold"
                  : s.status === "published"
                    ? "border-emerald-500/40"
                    : "border-white/15"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase">
                    <span
                      className={`px-2 py-0.5 font-black border ${
                        s.status === "featured"
                          ? "bg-gold text-[#0b0714] border-black"
                          : s.status === "published"
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                            : s.status === "archived"
                              ? "bg-white/10 text-cream/50 border-white/20"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/40"
                      }`}
                    >
                      {s.status === "featured" ? "★ Feature of the Week" : s.status}
                    </span>
                    <span className="text-gold font-bold">{s.topic}</span>
                    <span className="text-cream/40">•</span>
                    <span className="text-cream/65">{s.contentType}</span>
                    <span className="text-cream/40">•</span>
                    <span className="text-cream/60">{s.wordCount} words</span>
                  </div>

                  <h3 className="font-heading text-xl font-black text-cream">{s.title}</h3>
                  <p className="text-xs font-mono text-cream/65">
                    By <strong className="text-cream">{s.authorName}</strong> ({s.institution}) •{" "}
                    <span className="text-gold/80">{s.authorEmail}</span>
                  </p>
                  <p className="text-xs text-cream/70 line-clamp-2 pt-1">{s.excerpt}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewing(s)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0b0714] border border-white/20 text-cream hover:border-gold hover:text-gold text-xs font-mono font-bold uppercase cursor-pointer"
                  >
                    <Eye size={13} /> Read Full
                  </button>

                  {s.status !== "featured" && (
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() =>
                        callAction(
                          { action: "set_featured", id: s.id },
                          `"${s.title}" is now the Athena Feature of the Week (7-day spotlight)!`
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-gold text-[#0b0714] border border-black text-xs font-mono font-black uppercase cursor-pointer hover:bg-gold-light"
                    >
                      <Award size={13} /> Feature of the Week
                    </button>
                  )}

                  {s.status !== "published" && s.status !== "featured" && (
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() =>
                        callAction(
                          { action: "set_status", id: s.id, status: "published" },
                          `Published "${s.title}" to The Athena Review archive.`
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold uppercase cursor-pointer"
                    >
                      <CheckCircle2 size={13} /> Publish
                    </button>
                  )}

                  {(s.status === "featured" || s.status === "published") && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() =>
                          callAction(
                            { action: "notify_author", id: s.id },
                            `Sent recognition email to ${s.authorEmail}!`
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-500/15 border border-sky-400/40 text-sky-300 text-xs font-mono font-bold uppercase cursor-pointer"
                      >
                        <Mail size={13} /> Email Author
                      </button>
                      <Link
                        href={`/review/${s.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0b0714] border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold uppercase"
                      >
                        <ExternalLink size={12} /> Live
                      </Link>
                    </>
                  )}

                  {s.status !== "archived" && (
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() =>
                        callAction(
                          { action: "set_status", id: s.id, status: "archived" },
                          `Archived "${s.title}".`
                        )
                      }
                      className="p-1.5 border border-white/15 bg-[#0b0714] text-cream/60 hover:text-amber-300 cursor-pointer"
                      title="Archive"
                    >
                      <Archive size={14} />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busyId === s.id}
                    onClick={() => {
                      if (window.confirm(`Delete submission "${s.title}" permanently?`)) {
                        callAction({ action: "delete", id: s.id }, "Submission deleted.");
                      }
                    }}
                    className="p-1.5 border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Article Preview Modal */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setViewing(null)}
        >
          <div
            className="bg-[#140b24] border-2 border-gold max-w-3xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-gold font-bold">
                  {viewing.topic} • {viewing.contentType} • {viewing.wordCount} words
                </span>
                <h3 className="font-heading text-2xl font-black text-cream mt-1">{viewing.title}</h3>
                <p className="text-xs font-mono text-cream/65 mt-1">
                  {viewing.authorName} ({viewing.institution}) • {viewing.authorEmail}
                </p>
                {viewing.externalDocUrl && (
                  <a
                    href={viewing.externalDocUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-sky-300 hover:underline mt-1"
                  >
                    <ExternalLink size={12} /> Attached Doc Link
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="p-1.5 border border-white/20 text-cream/70 hover:text-gold cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="font-serif text-base sm:text-lg text-cream/90 leading-relaxed whitespace-pre-line bg-[#0b0714] border border-white/10 p-5">
              {viewing.content}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
              <span className="text-[11px] font-mono text-cream/50 inline-flex items-center gap-1">
                <Clock size={12} /> Submitted {new Date(viewing.createdAt).toLocaleString("en-IN")}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    callAction(
                      { action: "set_featured", id: viewing.id },
                      `"${viewing.title}" promoted to Feature of the Week!`
                    )
                  }
                  className="px-4 py-2 bg-gold text-[#0b0714] border-2 border-black text-xs font-mono font-black uppercase cursor-pointer"
                >
                  ★ Set Feature of the Week
                </button>
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  className="px-4 py-2 border border-white/20 text-xs font-mono font-bold uppercase text-cream/75 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

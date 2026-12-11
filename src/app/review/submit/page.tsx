"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Feather,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  User,
  Mail,
  Building2,
  FileText,
  Link2,
} from "lucide-react";
import { REVIEW_TOPICS, REVIEW_CONTENT_TYPES } from "@/lib/review-storage";

export default function SubmitReviewPage() {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [institution, setInstitution] = useState("");
  const [authorBio, setAuthorBio] = useState("");
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState<string>(REVIEW_TOPICS[0]);
  const [contentType, setContentType] = useState<string>(REVIEW_CONTENT_TYPES[0]);
  const [content, setContent] = useState("");
  const [externalDocUrl, setExternalDocUrl] = useState("");
  const [originalityConfirmed, setOriginalityConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (wordCount < 50) {
      setError("Please write or paste at least 50 words for your submission.");
      return;
    }

    if (!originalityConfirmed) {
      setError("Please confirm that this piece is your own original work.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim(),
          institution: institution.trim(),
          authorBio: authorBio.trim(),
          title: title.trim(),
          topic,
          contentType,
          content: content.trim(),
          externalDocUrl: externalDocUrl.trim() || undefined,
          originalityConfirmed: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your piece. Please try again.");
        return;
      }
      setSubmittedId(data.id || "SUBMITTED");
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="min-h-screen bg-[#0b0714] neo-grid-bg text-cream pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="snow-card max-w-xl w-full bg-[#140b24] border-2 border-emerald-500/60 p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000] text-center space-y-5">
          <div className="mx-auto h-16 w-16 bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center">
            <CheckCircle2 size={32} />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold block">
            Submission Received • The Athena Review
          </span>
          <h1 className="font-heading text-3xl font-black uppercase text-cream">
            Thank You, <span className="text-gold">{authorName}</span>
          </h1>
          <p className="text-sm text-cream/75 leading-relaxed">
            Your piece <strong className="text-cream">&ldquo;{title}&rdquo;</strong> ({wordCount} words) has been received by the Project Athena Editorial Board. We&apos;ve also sent a confirmation to <strong className="text-gold font-mono">{authorEmail}</strong>.
          </p>
          <div className="bg-[#0b0714] border border-white/15 px-4 py-3 font-mono text-xs text-cream/70">
            Submission Ref: <span className="text-gold font-bold">{submittedId}</span>
          </div>
          <div className="pt-2">
            <Link
              href="/review"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000]"
            >
              ← Return to The Athena Review
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0714] neo-grid-bg text-cream pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/review"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cream/60 hover:text-gold transition-colors"
        >
          <ArrowLeft size={14} /> Back to The Athena Review
        </Link>

        {/* Header */}
        <div className="snow-card bg-[#140b24] border-2 border-gold/50 p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold text-[#0b0714] border border-black font-mono text-[11px] font-black uppercase mb-3">
            <Feather size={13} /> Open Submissions
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-black uppercase text-cream">
            Submit to <span className="text-gold">The Athena Review</span>
          </h1>
          <p className="text-xs sm:text-sm text-cream/70 mt-2 leading-relaxed">
            Share your essay, opinion piece, reflection, short story, or unconventional argument. Selected submissions are spotlighted on Project Athena for 7 days as the <strong className="text-gold">Athena Feature of the Week</strong>.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#140b24] border-2 border-white/15 p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-5"
        >
          {/* Author Details */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <User size={13} /> Full Name *
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <Mail size={13} /> Email Address *
              </label>
              <input
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm font-mono text-cream outline-none focus:border-gold"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <Building2 size={13} /> School / College / Affiliation
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. St. Michael's High School, Class 11"
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2 block">
                Short One-Line Bio (Optional)
              </label>
              <input
                type="text"
                value={authorBio}
                onChange={(e) => setAuthorBio(e.target.value)}
                placeholder="e.g. High school debater interested in public policy"
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* Piece Metadata */}
          <div className="pt-2 border-t border-white/10 space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <FileText size={13} /> Title of Your Piece *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your article or essay a compelling title"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm font-bold text-cream outline-none focus:border-gold"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2 block">
                  Subject / Theme *
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold"
                >
                  {REVIEW_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2 block">
                  Format *
                </label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold"
                >
                  {REVIEW_CONTENT_TYPES.map((ct) => (
                    <option key={ct} value={ct}>
                      {ct}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-mono uppercase tracking-wider text-gold font-bold">
                  Your Writing *
                </label>
                <span className="text-[11px] font-mono text-cream/60">
                  {wordCount} words • ~{Math.max(1, Math.ceil(wordCount / 200))} min read
                </span>
              </div>
              <textarea
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write or paste your full essay, opinion piece, story, or reflection here. Separate paragraphs with a blank line."
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream leading-relaxed outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cream/70 font-bold mb-2">
                <Link2 size={13} className="text-gold" /> Optional Google Doc / Reference Link
              </label>
              <input
                type="url"
                value={externalDocUrl}
                onChange={(e) => setExternalDocUrl(e.target.value)}
                placeholder="https://docs.google.com/... (optional)"
                className="w-full bg-[#0b0714] border border-white/15 px-4 py-2.5 text-xs font-mono text-cream outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* Originality Confirmation */}
          <div className="bg-[#0b0714] border-2 border-gold/35 p-4">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={originalityConfirmed}
                onChange={(e) => setOriginalityConfirmed(e.target.checked)}
                required
                className="mt-1 h-5 w-5 accent-amber-300 cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-cream/85 leading-relaxed">
                <strong className="text-gold font-mono uppercase text-[11px] tracking-wider block mb-0.5">
                  <ShieldCheck size={13} className="inline mr-1" /> Originality &amp; Publishing Consent *
                </strong>
                I confirm that this submission is my own original writing (not plagiarized) and grant Project Athena permission to publish and feature it on The Athena Review with full author attribution.
              </span>
            </label>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs font-mono text-rose-200">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gold text-[#0b0714] border-2 border-black py-4 text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light disabled:opacity-50 transition-all cursor-pointer"
          >
            {submitting ? "Submitting Your Piece..." : "Submit to The Athena Review →"}
          </button>
        </form>
      </div>
    </div>
  );
}

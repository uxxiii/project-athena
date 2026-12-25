"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Award,
  CheckCircle2,
  Mail,
  User,
  Briefcase,
  Phone,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";

const ROLE_OPTIONS = [
  "OC (Organizing Committee)",
  "CA (Campus Ambassador)",
  "Event Organiser",
  "USG / Secretariat",
  "Logistics & Operations",
  "Media / PR / Design",
];

export default function SummitTeamCertsCollectionPage() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [roleDetail, setRoleDetail] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{
    id: string;
    name: string;
    role: string;
    roleDetail?: string;
    email: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name as it should appear on your certificate.");
      return;
    }
    if (!role.trim()) {
      setError("Please select your role at Athena Summit 2026.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/team-certs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim(),
          roleDetail: roleDetail.trim() || undefined,
          email: email.trim(),
          phone: phone.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your details. Please try again.");
        return;
      }

      setSubmitted(data.entry);
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0b0714] text-cream flex items-center justify-center px-4 py-12 neo-grid-bg">
        <div className="w-full max-w-lg bg-[#140b24] border-2 border-emerald-500/60 p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000] text-center space-y-6">
          <div className="mx-auto h-16 w-16 bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center">
            <CheckCircle2 size={34} />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold block">
              Details Recorded • Athena Summit 2026
            </span>
            <h1 className="font-heading text-3xl font-black uppercase text-cream">
              Thank You, <span className="text-gold">{submitted.name}!</span>
            </h1>
            <p className="text-sm text-cream/75 leading-relaxed">
              Your email has been saved in our database for <strong className="text-cream">Athena Summit 2026</strong> certificate registration &amp; distribution.
            </p>
          </div>

          <div className="bg-[#0b0714] border border-white/15 p-4 text-left font-mono text-xs space-y-2">
            <div className="flex justify-between gap-3">
              <span className="text-cream/50">Reference ID:</span>
              <span className="text-gold font-bold">{submitted.id}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-cream/50">Name on Certificate:</span>
              <span className="text-cream font-bold text-right">{submitted.name}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-cream/50">Role:</span>
              <span className="text-cream font-bold text-right">
                {submitted.role}
                {submitted.roleDetail ? ` — ${submitted.roleDetail}` : ""}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-cream/50">Email:</span>
              <span className="text-emerald-300 font-bold text-right break-all">
                {submitted.email}
              </span>
            </div>
          </div>

          <p className="text-xs text-cream/55 font-mono leading-relaxed">
            Once certificates are issued, you will be able to verify &amp; claim yours via Email OTP using this email address.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0714] text-cream px-4 py-10 sm:py-16 neo-grid-bg">
      <div className="mx-auto max-w-2xl space-y-7">
        {/* Header Card */}
        <div className="bg-[#140b24] border-2 border-gold/50 p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="Project Athena"
                width={44}
                height={44}
                className="border-2 border-gold/60 bg-[#dfd3b8] shadow-[2px_2px_0px_0px_#000]"
              />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-gold font-bold block">
                  Project Athena • Official Registry
                </span>
                <p className="font-heading text-lg font-extrabold uppercase text-cream">
                  Athena Summit 2026
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-gold text-[#0b0714] border-2 border-black font-mono text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
              OC • CA • Organisers
            </span>
          </div>

          <div className="space-y-2 pt-1">
            <h1 className="font-heading text-2xl sm:text-4xl font-black uppercase tracking-tight text-cream">
              Team &amp; Organiser{" "}
              <span className="text-gold">Certificate Email Form</span>
            </h1>
            <p className="text-xs sm:text-sm text-cream/75 leading-relaxed">
              Thank you for helping make <strong className="text-cream">Athena Summit 2026</strong> a success! Please submit your full name, role, and email address below so we can register and distribute your official certificate via our Email OTP portal.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#140b24] border-2 border-white/15 p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000] space-y-6"
        >
          {/* Full Name */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold font-bold">
              <User size={14} /> Full Name (As on Certificate) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="w-full px-4 py-3 bg-[#0b0714] border-2 border-white/20 focus:border-gold text-cream text-sm outline-none transition-colors"
            />
          </div>

          {/* Role Selection */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold font-bold">
              <Briefcase size={14} /> Your Role in Athena Summit 2026 *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROLE_OPTIONS.map((option) => {
                const selected = role === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    className={`px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wide border-2 transition-all cursor-pointer ${
                      selected
                        ? "bg-gold text-[#0b0714] border-black shadow-[3px_3px_0px_0px_#000]"
                        : "bg-[#0b0714] text-cream/80 border-white/15 hover:border-gold/50"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Specific Role / Department (Optional) */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cream/80 font-bold">
              <Sparkles size={14} className="text-gold" /> Specific Role / Department / Campus (Optional)
            </label>
            <input
              type="text"
              value={roleDetail}
              onChange={(e) => setRoleDetail(e.target.value)}
              placeholder="e.g. OC Hospitality, CA — CNLU, Stage Coordinator"
              className="w-full px-4 py-3 bg-[#0b0714] border-2 border-white/15 focus:border-gold text-cream text-sm outline-none transition-colors"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold font-bold">
              <Mail size={14} /> Email Address (For Certificate &amp; OTP) *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full px-4 py-3 bg-[#0b0714] border-2 border-white/20 focus:border-gold text-cream text-sm font-mono outline-none transition-colors"
            />
            <p className="text-[11px] text-cream/55 font-mono">
              Make sure this email is active — you will receive your certificate OTP here.
            </p>
          </div>

          {/* Phone (Optional) */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cream/80 font-bold">
              <Phone size={14} className="text-gold" /> Phone / WhatsApp Number (Optional)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full px-4 py-3 bg-[#0b0714] border-2 border-white/15 focus:border-gold text-cream text-sm font-mono outline-none transition-colors"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-rose-500/15 border border-rose-500/50 text-rose-200 text-xs font-mono">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-gold text-[#0b0714] border-2 border-black font-black text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Submitting Details...</span>
              </>
            ) : (
              <>
                <Award size={18} />
                <span>Submit for Certificate</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

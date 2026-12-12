"use client";

import { useState, useEffect } from "react";
import {
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  MASTERCLASS_FEE,
  getMasterclassLaunchTimeRemaining,
} from "@/lib/pricing";
import type { Registration } from "@/lib/types";

const CLASS_YEAR_PILLS = [
  "Class 5–8",
  "Class 9–10",
  "Class 11–12",
  "1st Year College",
  "2nd Year+ College",
];

const EXPERIENCE_PILLS = [
  { label: "First-Timer (0 MUNs)", value: "First-Timer / Beginner" },
  { label: "1–2 MUNs", value: "1-2 Conferences" },
  { label: "3–5 MUNs", value: "3-5 Conferences" },
  { label: "Veteran (6+)", value: "6+ Conferences (Veteran)" },
];

const DAY4_TRACKS = [
  {
    label: "Indian Committee (Mock Parliament)",
    desc: "Lok Sabha / JPC / Parliamentary Simulation",
  },
  {
    label: "UN Committee",
    desc: "UNSC / UNGA / UNW International Simulation",
  },
];

export function MasterclassRegistrationForm() {
  const [countdown, setCountdown] = useState(() => getMasterclassLaunchTimeRemaining());

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [classYear, setClassYear] = useState("");
  const [institution, setInstitution] = useState("");
  const [munExperience, setMunExperience] = useState("First-Timer / Beginner");
  const [day4Track, setDay4Track] = useState(DAY4_TRACKS[0].label);
  const [preferredCommitteeNote, setPreferredCommitteeNote] = useState("");
  const [reference, setReference] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedReg, setSubmittedReg] = useState<Registration | null>(null);

  useEffect(() => {
    setCountdown(getMasterclassLaunchTimeRemaining());
    const timer = setInterval(() => {
      setCountdown(getMasterclassLaunchTimeRemaining());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!countdown.isOpen) {
      setError("Registrations open on 17th December 2026.");
      return;
    }

    if (!name.trim() || phone.trim().length < 10 || !email.trim() || !classYear.trim() || !institution.trim() || !reference.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!termsAccepted) {
      setError("Please accept the Terms & Conditions checkbox to proceed.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: "athena-masterclass",
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          classYear: classYear.trim(),
          institution: institution.trim(),
          committeePreferences: [day4Track, "", ""],
          munExperience,
          reference: reference.trim(),
          notes: preferredCommitteeNote.trim()
            ? `Day 4 Preference: ${preferredCommitteeNote.trim()}`
            : undefined,
          termsAccepted: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete registration. Please try again.");
        return;
      }

      setSubmittedReg(data.registration);
    } catch {
      setError("Network error while submitting registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!countdown.isOpen) {
    return (
      <div className="snow-card bg-[#140b24] border-2 border-gold/60 p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000] text-center space-y-6">
        <div className="mx-auto h-14 w-14 bg-gold/15 border-2 border-gold text-gold flex items-center justify-center">
          <CalendarClock size={26} />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-gold font-bold block">
            Opening Soon • 17 December 2026
          </span>
          <h3 className="font-heading text-3xl sm:text-4xl font-black uppercase text-cream">
            Registrations Open in
          </h3>
        </div>

        <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
          {[
            { val: countdown.days, label: "Days" },
            { val: countdown.hours, label: "Hours" },
            { val: countdown.minutes, label: "Mins" },
            { val: countdown.seconds, label: "Secs" },
          ].map((box) => (
            <div
              key={box.label}
              className="bg-[#0b0714] border-2 border-gold/40 py-3 px-2 shadow-[3px_3px_0px_0px_#000]"
            >
              <div className="font-heading text-2xl sm:text-3xl font-black text-gold">
                {String(box.val).padStart(2, "0")}
              </div>
              <div className="text-[10px] font-mono uppercase text-cream/60 mt-0.5">
                {box.label}
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-lg mx-auto bg-[#0b0714] border border-white/15 p-4 text-xs font-mono text-cream/75 leading-relaxed space-y-1">
          <p>
            <strong className="text-gold">Fee:</strong> ₹{MASTERCLASS_FEE} per registration (No QR / upfront payment required during registration)
          </p>
          <p className="text-cream/60">
            Payment link will be emailed to registered participants before the Masterclass starts.
          </p>
        </div>
      </div>
    );
  }

  if (submittedReg) {
    return (
      <div className="snow-card bg-[#140b24] border-2 border-emerald-500/60 p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000] text-center space-y-5">
        <div className="mx-auto h-16 w-16 bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center">
          <CheckCircle2 size={32} />
        </div>
        <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold block">
          Seat Registered • Athena Masterclass
        </span>
        <h3 className="font-heading text-3xl font-black uppercase text-cream">
          You&apos;re Registered, <span className="text-gold">{submittedReg.name}!</span>
        </h3>
        <p className="text-sm text-cream/75 max-w-lg mx-auto leading-relaxed">
          Your registration for the 4-day <strong className="text-cream">Athena Masterclass</strong> ({submittedReg.assignedCommittee}) is confirmed. We&apos;ve sent a receipt to{" "}
          <strong className="text-gold font-mono">{submittedReg.email}</strong>.
        </p>
        <div className="bg-[#0b0714] border border-gold/40 px-4 py-3 font-mono text-xs inline-block">
          Registration ID: <span className="text-gold font-black">{submittedReg.id}</span>
        </div>
        <div className="max-w-lg mx-auto bg-gold/10 border border-gold/40 p-4 text-xs text-cream/85 leading-relaxed flex items-start gap-2.5 text-left">
          <Mail size={16} className="text-gold shrink-0 mt-0.5" />
          <span>
            <strong>Payment Reminder:</strong> The official <strong>₹{MASTERCLASS_FEE}</strong> payment link will be sent to your registered email address before the Masterclass begins.
          </span>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="snow-card bg-[#140b24] border-2 border-gold/50 p-6 sm:p-10 shadow-[8px_8px_0px_0px_#000] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold block">
            Athena Masterclass • 4-Day Workshop
          </span>
          <h3 className="font-heading text-2xl sm:text-3xl font-black uppercase text-cream mt-0.5">
            Delegate Registration
          </h3>
        </div>
        <div className="px-4 py-2 bg-[#0b0714] border-2 border-gold text-gold font-mono text-xs font-black uppercase shrink-0">
          Fee: ₹{MASTERCLASS_FEE} (Pay Later via Email Link)
        </div>
      </div>

      {/* Personal Info */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Full Name *"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Phone / WhatsApp Number *"
          type="tel"
          placeholder="10-digit mobile number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Email Address * (Payment link will be sent here)"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="School / College / Institution *"
          placeholder="Your school or university"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          required
        />
      </div>

      {/* Class / Year */}
      <div className="space-y-2">
        <label className="block text-xs font-mono uppercase tracking-wider text-gold font-bold">
          Class / Academic Year *
        </label>
        <div className="flex flex-wrap gap-2">
          {CLASS_YEAR_PILLS.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setClassYear(pill)}
              className={`px-3 py-1.5 text-xs font-mono font-bold border transition-all cursor-pointer ${
                classYear === pill
                  ? "bg-gold text-[#0b0714] border-black font-black"
                  : "bg-[#0b0714] text-cream/75 border-white/15 hover:border-gold/50"
              }`}
            >
              {pill}
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Or type your exact class / year..."
          value={classYear}
          onChange={(e) => setClassYear(e.target.value)}
          required
          className="w-full bg-[#0b0714] border border-white/20 px-4 py-2.5 text-xs font-mono text-cream outline-none focus:border-gold"
        />
      </div>

      {/* MUN Experience */}
      <div className="space-y-2">
        <label className="block text-xs font-mono uppercase tracking-wider text-gold font-bold">
          MUN / Debate Experience *
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {EXPERIENCE_PILLS.map((exp) => (
            <button
              key={exp.value}
              type="button"
              onClick={() => setMunExperience(exp.value)}
              className={`px-3 py-2 text-xs font-mono font-bold border text-center transition-all cursor-pointer ${
                munExperience === exp.value
                  ? "bg-gold text-[#0b0714] border-black font-black"
                  : "bg-[#0b0714] text-cream/75 border-white/15 hover:border-gold/50"
              }`}
            >
              {exp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Day 4 Simulation Track */}
      <div className="space-y-2">
        <label className="block text-xs font-mono uppercase tracking-wider text-gold font-bold">
          Day 4 Mock Simulation Preference *
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          {DAY4_TRACKS.map((track) => (
            <button
              key={track.label}
              type="button"
              onClick={() => setDay4Track(track.label)}
              className={`p-3.5 text-left border-2 transition-all cursor-pointer ${
                day4Track === track.label
                  ? "bg-gold/15 border-gold text-cream"
                  : "bg-[#0b0714] border-white/15 text-cream/75 hover:border-white/30"
              }`}
            >
              <div className="text-xs font-heading font-black uppercase text-gold">
                {track.label}
              </div>
              <div className="text-[11px] font-mono text-cream/60 mt-0.5">{track.desc}</div>
            </button>
          ))}
        </div>
        <input
          type="text"
          placeholder="Optional: Which Indian or UN Committee would you love on Day 4? (e.g. Lok Sabha, UNSC, UNHRC)"
          value={preferredCommitteeNote}
          onChange={(e) => setPreferredCommitteeNote(e.target.value)}
          className="w-full bg-[#0b0714] border border-white/15 px-4 py-2.5 text-xs font-mono text-cream outline-none focus:border-gold"
        />
      </div>

      {/* Reference */}
      <Input
        label="How did you hear about Athena Masterclass? *"
        placeholder="Instagram, Friend, School, WhatsApp..."
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        required
      />

      {/* Terms & Conditions (Mandatory ₹500 Email Link Agreement) */}
      <div className="bg-[#0b0714] border-2 border-gold/45 p-4">
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            required
            className="mt-1 h-5 w-5 accent-amber-300 cursor-pointer shrink-0"
          />
          <span className="text-xs sm:text-sm text-cream/85 leading-relaxed">
            <strong className="text-gold font-mono uppercase text-[11px] tracking-wider block mb-0.5">
              <ShieldCheck size={13} className="inline mr-1" /> Terms &amp; Conditions (Payment Agreement) *
            </strong>
            I agree that the registration fee for the 4-day Athena Masterclass is{" "}
            <strong className="text-gold">₹{MASTERCLASS_FEE}</strong>. No payment is required right now, and I confirm that I will complete the ₹{MASTERCLASS_FEE} payment{" "}
            <strong className="text-cream">before the Masterclass starts</strong> using the official payment link that will be shared on my registered email address.
          </span>
        </label>
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs font-mono text-rose-200">
          <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <Button
        type="submit"
        disabled={submitting}
        size="lg"
        className="w-full bg-gold text-[#0b0714] border-2 border-black font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light py-4 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin mr-2" />
            Submitting Registration...
          </>
        ) : (
          <>
            <span>Complete Masterclass Registration</span>
            <ArrowRight size={16} className="ml-2" />
          </>
        )}
      </Button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Mail,
  ShieldCheck,
  KeyRound,
  Search,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { LorActions } from "@/components/oc/LorActions";

interface UnlockedLor {
  credentialId: string;
  recipientName: string;
  email: string;
  role: string;
  department: string;
  eventTitle: string;
  eventDates: string;
  issueDate: string;
  issuedBy: string;
  pdfUrl: string;
  summary: string;
  verifyUrl: string;
}

export default function OcPortalPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"claim" | "verify">("claim");

  const [emailInput, setEmailInput] = useState("");
  const [step, setStep] = useState<"identify" | "otp" | "unlocked">("identify");
  const [challengeToken, setChallengeToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [recipientPreviewName, setRecipientPreviewName] = useState("");
  const [otp, setOtp] = useState("");
  const [unlockedLors, setUnlockedLors] = useState<UnlockedLor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [verifyInput, setVerifyInput] = useState("");

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!emailInput.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/oc-portal/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp", email: emailInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not find a Letter of Recommendation for that email.");
        return;
      }

      setChallengeToken(data.challengeToken);
      setMaskedEmail(data.maskedEmail);
      setRecipientPreviewName(data.recipientName || "");
      setStep("otp");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/oc-portal/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          challengeToken,
          otp: otp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid or expired verification code.");
        return;
      }

      setUnlockedLors(data.lors || []);
      setStep("unlocked");
    } catch {
      setError("Network error while verifying code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyInput.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/verify-lor/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 bg-[#0b0714] neo-grid-bg text-cream">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-block transform -rotate-1">
            <div className="px-5 py-2 bg-gold border-2 border-black text-[#0b0714] font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] inline-flex items-center gap-2">
              <FileText size={15} />
              <span>OC, Core Team &amp; Secretariat Portal</span>
            </div>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-cream">
            Claim Your Official <span className="text-gold">Letter of Recommendation</span>
          </h1>

          <p className="text-sm sm:text-base text-cream/70 max-w-2xl mx-auto">
            Verify your identity via Email OTP to download your official Project Athena Letter of Recommendation (PDF), add it directly to your LinkedIn profile, or verify a credential ID.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex justify-center">
          <div className="inline-grid grid-cols-2 bg-[#140b24] border-2 border-white/15 p-1 shadow-[4px_4px_0px_0px_#000]">
            <button
              type="button"
              onClick={() => {
                setActiveTab("claim");
                setError("");
              }}
              className={`px-5 py-2.5 text-xs font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "claim"
                  ? "bg-gold text-[#0b0714]"
                  : "text-cream/70 hover:text-cream"
              }`}
            >
              Claim My LOR
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("verify");
                setError("");
              }}
              className={`px-5 py-2.5 text-xs font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "verify"
                  ? "bg-gold text-[#0b0714]"
                  : "text-cream/70 hover:text-cream"
              }`}
            >
              Verify LOR ID
            </button>
          </div>
        </div>

        {/* TAB 1: CLAIM VIA EMAIL OTP */}
        {activeTab === "claim" && (
          <div className="space-y-6">
            {step === "identify" && (
              <form
                onSubmit={handleRequestOtp}
                className="snow-card bg-[#140b24] border-2 border-gold/50 p-6 sm:p-10 shadow-[8px_8px_0px_0px_#000] space-y-6 max-w-2xl mx-auto"
              >
                <div className="flex items-start gap-3 pb-4 border-b border-white/10">
                  <div className="h-11 w-11 bg-[#0b0714] border border-gold/40 text-gold flex items-center justify-center shrink-0">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-cream">
                      Step 1: Verify Your Secretariat / OC Email
                    </h2>
                    <p className="text-xs text-cream/60 mt-1">
                      Enter your registered email address. We&apos;ll send a 6-digit OTP to unlock your Letter of Recommendation &amp; LinkedIn credential.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-gold font-bold mb-2">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. name@gmail.com"
                    className="w-full bg-[#0b0714] border-2 border-white/20 focus:border-gold px-4 py-3.5 text-sm font-mono text-cream placeholder:text-cream/30 outline-none transition-colors"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-mono">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 bg-gold text-[#0b0714] border-2 border-black py-3.5 px-6 text-xs sm:text-sm font-mono font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>
            )}

            {step === "otp" && (
              <form
                onSubmit={handleVerifyOtp}
                className="snow-card bg-[#140b24] border-2 border-gold/50 p-6 sm:p-10 shadow-[8px_8px_0px_0px_#000] space-y-6 max-w-2xl mx-auto"
              >
                <div className="flex items-start gap-3 pb-4 border-b border-white/10">
                  <div className="h-11 w-11 bg-[#0b0714] border border-gold/40 text-gold flex items-center justify-center shrink-0">
                    <KeyRound size={20} />
                  </div>
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-cream">
                      Step 2: Enter 6-Digit Email OTP
                    </h2>
                    <p className="text-xs text-cream/70 mt-1">
                      {recipientPreviewName ? `Hi ${recipientPreviewName}, we` : "We"} sent a 6-digit verification code to{" "}
                      <span className="text-gold font-mono font-bold">{maskedEmail}</span>.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-gold font-bold mb-2">
                    6-Digit OTP Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="••••••"
                    className="w-full bg-[#0b0714] border-2 border-white/20 focus:border-gold px-4 py-4 text-center text-2xl tracking-[0.45em] font-mono font-black text-gold placeholder:text-cream/20 outline-none transition-colors"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-mono">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("identify");
                      setOtp("");
                      setError("");
                    }}
                    className="sm:w-1/3 bg-[#0b0714] text-cream/80 border-2 border-white/20 hover:border-gold py-3.5 px-4 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Change Email
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="sm:w-2/3 inline-flex items-center justify-center gap-2 bg-gold text-[#0b0714] border-2 border-black py-3.5 px-6 text-xs sm:text-sm font-mono font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <RefreshCw size={15} className="animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Unlock My LOR</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {step === "unlocked" && (
              <div className="space-y-6">
                <div className="bg-emerald-500/10 border-2 border-emerald-500/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-emerald-300 text-xs font-mono">
                    <CheckCircle2 size={18} className="shrink-0" />
                    <span>
                      Verified! Unlocked <strong>{unlockedLors.length}</strong> official Letter of Recommendation credential{unlockedLors.length === 1 ? "" : "s"}.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("identify");
                      setIdentifierReset();
                    }}
                    className="text-[11px] font-mono uppercase text-gold hover:underline self-start sm:self-auto cursor-pointer"
                  >
                    Verify Another Account
                  </button>
                </div>

                {unlockedLors.map((lor) => (
                  <div
                    key={lor.credentialId}
                    className="snow-card bg-[#140b24] border-2 border-gold/60 p-5 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 bg-gold text-[#0b0714] border border-black font-mono text-[10px] font-black uppercase">
                            {lor.role}
                          </span>
                          <span className="text-[11px] font-mono text-cream/60">
                            {lor.department} • {lor.eventTitle}
                          </span>
                        </div>
                        <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-cream mt-2">
                          {lor.recipientName}
                        </h3>
                        <p className="text-xs text-cream/70 mt-1 leading-relaxed">
                          {lor.summary}
                        </p>
                      </div>

                      <div className="text-left sm:text-right font-mono text-xs shrink-0">
                        <span className="text-cream/50 block text-[10px] uppercase">Issued On</span>
                        <span className="text-gold font-bold">{lor.issueDate}</span>
                        <Link
                          href={`/verify-lor/${lor.credentialId}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:underline mt-1"
                        >
                          <span>Public Verification Page</span>
                          <ExternalLink size={11} />
                        </Link>
                      </div>
                    </div>

                    {/* Embedded PDF Preview */}
                    <div className="bg-white border-2 border-black overflow-hidden">
                      <iframe
                        src={`${lor.pdfUrl}#view=FitH`}
                        title={`Letter of Recommendation for ${lor.recipientName}`}
                        className="w-full h-[520px] sm:h-[640px]"
                      />
                    </div>

                    <LorActions
                      credentialId={lor.credentialId}
                      recipientName={lor.recipientName}
                      role={lor.role}
                      eventTitle={lor.eventTitle}
                      pdfUrl={lor.pdfUrl}
                      verifyUrl={lor.verifyUrl}
                    />

                    <div className="bg-[#0b0714] border border-white/15 p-3.5 text-[11px] font-mono text-cream/65 leading-relaxed">
                      <strong className="text-gold">Tip for LinkedIn:</strong> Click{" "}
                      <span className="text-cream font-bold">&ldquo;Add LOR to LinkedIn&rdquo;</span>{" "}
                      to add this verified credential under <em>Licenses &amp; Certifications</em> with your public verification URL, or use{" "}
                      <span className="text-cream font-bold">&ldquo;Share on LinkedIn&rdquo;</span>{" "}
                      to post it to your feed!
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PUBLIC VERIFICATION LOOKUP */}
        {activeTab === "verify" && (
          <form
            onSubmit={handleVerifyLookup}
            className="snow-card bg-[#140b24] border-2 border-gold/50 p-6 sm:p-10 shadow-[8px_8px_0px_0px_#000] space-y-6 max-w-2xl mx-auto"
          >
            <div className="flex items-start gap-3 pb-4 border-b border-white/10">
              <div className="h-11 w-11 bg-[#0b0714] border border-gold/40 text-gold flex items-center justify-center shrink-0">
                <Search size={20} />
              </div>
              <div>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-cream">
                  Verify an Official LOR Credential
                </h2>
                <p className="text-xs text-cream/60 mt-1">
                  Enter a Project Athena LOR Credential ID (e.g.{" "}
                  <span className="text-gold font-mono">ATH-LOR-2026-SWARA</span>) to verify its authenticity.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-gold font-bold mb-2">
                LOR Credential ID
              </label>
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="ATH-LOR-2026-..."
                className="w-full bg-[#0b0714] border-2 border-white/20 focus:border-gold px-4 py-3.5 text-sm font-mono uppercase text-cream placeholder:text-cream/30 outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-gold text-[#0b0714] border-2 border-black py-3.5 px-6 text-xs sm:text-sm font-mono font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all cursor-pointer"
            >
              <ShieldCheck size={16} />
              <span>Verify Credential</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );

  function setIdentifierReset() {
    setEmailInput("");
    setOtp("");
    setChallengeToken("");
    setUnlockedLors([]);
    setError("");
  }
}

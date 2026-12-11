"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Award,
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
import { CredentialActions } from "@/components/certificates/CredentialActions";

interface UnlockedCertificate {
  credentialId: string;
  regId: string;
  recipientName: string;
  committeeShort: string;
  committeeName: string;
  award: string;
  category: "winner" | "participation";
  eventTitle: string;
  eventDates: string;
  issueDate: string;
  issuedBy: string;
  collaborators: string;
  imageUrl: string;
  driveDownloadUrl: string;
  verifyUrl: string;
}

export default function CertificatesPortalPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"claim" | "verify">("claim");

  // Claim flow state
  const [identifier, setIdentifier] = useState("");
  const [step, setStep] = useState<"identify" | "otp" | "unlocked">("identify");
  const [challengeToken, setChallengeToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [recipientPreviewName, setRecipientPreviewName] = useState("");
  const [otp, setOtp] = useState("");
  const [unlockedCerts, setUnlockedCerts] = useState<UnlockedCertificate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Public credential lookup state
  const [verifyInput, setVerifyInput] = useState("");

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim()) {
      setError("Please enter your registered Email or Reg ID (e.g. ATH-SUMMIT-111).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/certificates/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp", identifier: identifier.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not find a released certificate for that entry.");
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
      const res = await fetch("/api/certificates/otp", {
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

      setUnlockedCerts(data.certificates || []);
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
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 bg-[#0b0714] neo-grid-bg text-cream">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-block transform -rotate-1">
            <div className="px-5 py-2 bg-gold border-2 border-black text-[#0b0714] font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] inline-flex items-center gap-2">
              <Award size={15} />
              <span>Official Credentials &amp; Certificates</span>
            </div>
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-cream">
            Claim Your <span className="text-gold">Athena Certificate</span>
          </h1>

          <p className="text-sm sm:text-base text-cream/70 max-w-2xl mx-auto leading-relaxed">
            Verify your identity via Email OTP to download your official{" "}
            <strong className="text-cream">Athena Summit 2026</strong> certificate, get your permanent public verification URL, and add your credential directly to LinkedIn.
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 bg-[#140b24] border border-gold/40 text-xs font-mono text-cream/80">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              <strong className="text-gold">Winner &amp; Participation Certificates</strong> are live now for all Athena Summit 2026 delegates
            </span>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex justify-center">
          <div className="inline-flex bg-[#140b24] border-2 border-white/15 p-1 shadow-[4px_4px_0px_0px_#000]">
            <button
              type="button"
              onClick={() => {
                setActiveTab("claim");
                setError("");
              }}
              className={`px-5 py-2.5 text-xs font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "claim"
                  ? "bg-gold text-[#0b0714] border border-black"
                  : "text-cream/70 hover:text-cream"
              }`}
            >
              Claim My Certificate
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("verify");
                setError("");
              }}
              className={`px-5 py-2.5 text-xs font-mono font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "verify"
                  ? "bg-gold text-[#0b0714] border border-black"
                  : "text-cream/70 hover:text-cream"
              }`}
            >
              Verify a Credential ID
            </button>
          </div>
        </div>

        {/* TAB 1: CLAIM VIA EMAIL OTP */}
        {activeTab === "claim" && (
          <>
            {step === "identify" && (
              <form
                onSubmit={handleRequestOtp}
                className="snow-card max-w-xl mx-auto bg-[#140b24] border-2 border-gold/50 p-7 sm:p-9 shadow-[8px_8px_0px_0px_#000] space-y-5"
              >
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <Image
                    src="/logo.png"
                    alt="Project Athena"
                    width={42}
                    height={42}
                    className="border-2 border-gold bg-[#dfd3b8]"
                  />
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold block">
                      Step 1 of 2 • Identity Verification
                    </span>
                    <h2 className="font-heading text-xl font-black text-cream uppercase">
                      Enter Your Registered Email or Reg ID
                    </h2>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                    <Mail size={14} /> Registered Email or Delegate Reg ID
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. name@gmail.com or ATH-SUMMIT-111"
                    required
                    className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3.5 text-sm font-mono text-cream outline-none focus:border-gold transition-colors"
                  />
                  <p className="text-[11px] font-mono text-cream/50 mt-2">
                    We will send a 6-digit one-time verification code to the email address registered with Project Athena.
                  </p>
                </div>

                {error && (
                  <div className="flex items-start gap-2 bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs font-mono text-rose-200 leading-relaxed">
                    <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gold text-[#0b0714] border-2 border-black py-3.5 text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Sending Verification Code...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}

            {step === "otp" && (
              <form
                onSubmit={handleVerifyOtp}
                className="snow-card max-w-xl mx-auto bg-[#140b24] border-2 border-gold/50 p-7 sm:p-9 shadow-[8px_8px_0px_0px_#000] space-y-5"
              >
                <div className="border-b border-white/10 pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block">
                    Step 2 of 2 • Verification Code Sent
                  </span>
                  <h2 className="font-heading text-2xl font-black text-cream uppercase mt-1">
                    Enter 6-Digit Email OTP
                  </h2>
                  <p className="text-xs text-cream/70 mt-1">
                    Hi <strong className="text-cream">{recipientPreviewName}</strong>, we sent a 6-digit code to{" "}
                    <strong className="text-gold font-mono">{maskedEmail}</strong>. Check your inbox (or spam folder).
                  </p>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                    <KeyRound size={14} /> 6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    required
                    className="w-full bg-[#0b0714] border-2 border-gold/60 px-4 py-4 text-center text-2xl font-mono font-black tracking-[0.45em] text-gold outline-none focus:border-gold"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs font-mono text-rose-200">
                    <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-400" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-gold text-[#0b0714] border-2 border-black py-3.5 text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? "Verifying..." : "Unlock My Certificate →"}
                </button>

                <div className="flex items-center justify-between text-xs font-mono pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("identify");
                      setOtp("");
                      setError("");
                    }}
                    className="text-cream/60 hover:text-gold cursor-pointer"
                  >
                    ← Use a different email
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    disabled={loading}
                    className="text-gold hover:underline cursor-pointer"
                  >
                    Resend Code
                  </button>
                </div>
              </form>
            )}

            {step === "unlocked" && (
              <div className="space-y-6">
                <div className="bg-emerald-500/15 border-2 border-emerald-500/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-emerald-300 text-xs sm:text-sm font-mono font-bold">
                    <CheckCircle2 size={18} />
                    <span>Email verified! Your official Project Athena credential is unlocked.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("identify");
                      setIdentifier("");
                      setOtp("");
                      setUnlockedCerts([]);
                    }}
                    className="text-xs font-mono uppercase text-cream/70 hover:text-gold underline cursor-pointer shrink-0"
                  >
                    Claim Another
                  </button>
                </div>

                {unlockedCerts.map((cert) => (
                  <div
                    key={cert.credentialId}
                    className="snow-card bg-[#140b24] border-2 border-gold/60 p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gold text-[#0b0714] border border-black font-mono text-[10px] font-black uppercase tracking-wider">
                          <ShieldCheck size={12} /> {cert.award} • {cert.committeeShort}
                        </span>
                        <h2 className="font-heading text-2xl sm:text-3xl font-black text-cream mt-2">
                          {cert.recipientName}
                        </h2>
                        <p className="text-xs font-mono text-cream/60">
                          {cert.eventTitle} ({cert.eventDates}) • Credential ID:{" "}
                          <strong className="text-gold">{cert.credentialId}</strong>
                        </p>
                      </div>

                      <Link
                        href={`/verify/${cert.credentialId}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0b0714] border-2 border-emerald-500/50 text-emerald-300 hover:border-emerald-400 text-xs font-mono font-bold uppercase shrink-0"
                      >
                        <ExternalLink size={14} /> Public Verify Page
                      </Link>
                    </div>

                    {/* Certificate Preview */}
                    <div className="bg-[#f5efe6] border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_#000]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cert.imageUrl}
                        alt={`Certificate of ${cert.recipientName}`}
                        className="w-full h-auto block"
                      />
                    </div>

                    {/* Download, LinkedIn & Copy Actions */}
                    <CredentialActions
                      credentialId={cert.credentialId}
                      recipientName={cert.recipientName}
                      award={cert.award}
                      committeeShort={cert.committeeShort}
                      eventTitle={cert.eventTitle}
                      imageUrl={cert.imageUrl}
                      verifyUrl={cert.verifyUrl}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB 2: PUBLIC CREDENTIAL VERIFICATION LOOKUP */}
        {activeTab === "verify" && (
          <form
            onSubmit={handleVerifyLookup}
            className="snow-card max-w-xl mx-auto bg-[#140b24] border-2 border-white/20 p-7 sm:p-9 shadow-[8px_8px_0px_0px_#000] space-y-5"
          >
            <div className="border-b border-white/10 pb-4">
              <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold block">
                Public Registry Verification
              </span>
              <h2 className="font-heading text-2xl font-black text-cream uppercase mt-1">
                Verify a Credential ID
              </h2>
              <p className="text-xs text-cream/65 mt-1">
                Admissions officers, institutions, and recruiters can verify any Project Athena certificate using its unique Credential ID.
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <Search size={14} /> Credential ID
              </label>
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="e.g. ATH-2026-SUM-0111"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3.5 text-sm font-mono uppercase text-cream outline-none focus:border-gold"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gold text-[#0b0714] border-2 border-black py-3.5 text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck size={16} />
              <span>Verify Credential →</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

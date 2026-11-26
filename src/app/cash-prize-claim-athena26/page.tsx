"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Trophy,
  Upload,
  CheckCircle2,
  ShieldCheck,
  QrCode,
  Phone,
  User,
  GraduationCap,
  Layers,
  Wallet,
  X,
  AlertCircle,
} from "lucide-react";

const COMMITTEE_OPTIONS = [
  "UNSC — Best Delegate",
  "UNW — Best Delegate",
  "Lok Sabha — Best Delegate",
  "JPC — Best Delegate",
  "IPL — Best Delegate",
  "IP — Best Journalist",
  "IP — Best Photographer",
];

function compressImageToDataUrl(file: File, maxDim = 720, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function CashPrizeClaimFormInner() {
  const searchParams = useSearchParams();

  const [name, setName] = useState("");
  const [committee, setCommittee] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [phone, setPhone] = useState("");
  const [upiId, setUpiId] = useState("");
  const [upiQrImage, setUpiQrImage] = useState("");
  const [qrFileName, setQrFileName] = useState("");
  const [parentConsent, setParentConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedClaimId, setSubmittedClaimId] = useState<string | null>(null);

  useEffect(() => {
    const qName = searchParams.get("name");
    const qCommittee = searchParams.get("committee");
    if (qName) setName(qName);
    if (qCommittee) {
      const matched = COMMITTEE_OPTIONS.find(
        (opt) => opt.toLowerCase() === qCommittee.toLowerCase() || opt.toLowerCase().startsWith(qCommittee.toLowerCase())
      );
      if (matched) setCommittee(matched);
    }
  }, [searchParams]);

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (PNG, JPG, WEBP) for your UPI QR code.");
      return;
    }
    try {
      setError("");
      const compressed = await compressImageToDataUrl(file);
      setUpiQrImage(compressed);
      setQrFileName(file.name);
    } catch {
      setError("Failed to process QR code image. Please try another image.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !committee || !className.trim() || !section.trim() || !phone.trim() || !upiId.trim()) {
      setError("Please complete all required fields before submitting.");
      return;
    }

    if (!upiQrImage) {
      setError("Please upload your UPI QR code image.");
      return;
    }

    if (!parentConsent) {
      setError("Please tick the Parents' Consent confirmation checkbox to submit.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/cash-prize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          committee,
          className: className.trim(),
          section: section.trim(),
          phone: phone.trim(),
          upiId: upiId.trim(),
          upiQrImage,
          parentConsent: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your details. Please try again.");
        return;
      }

      setSubmittedClaimId(data.claim?.id || "SUBMITTED");
    } catch {
      setError("Network error while submitting. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedClaimId) {
    return (
      <div className="min-h-screen neo-grid-bg bg-[#0b0714] text-cream flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-[#140b24] border-2 border-emerald-500/60 p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000000] text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 shadow-[3px_3px_0px_0px_#000]">
            <CheckCircle2 size={32} />
          </div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold">
            Submission Recorded • Athena Summit 2026
          </p>
          <h1 className="font-heading text-3xl font-black uppercase tracking-tight text-cream">
            Prize Claim <span className="text-gold">Received</span>
          </h1>
          <p className="text-sm text-cream/70 leading-relaxed">
            Thank you, <strong className="text-cream">{name}</strong>! Your UPI details and parents&apos; consent for{" "}
            <strong className="text-gold">{committee}</strong> have been securely submitted to the Project Athena Secretariat for cash prize disbursement.
          </p>
          <div className="bg-[#0b0714] border border-white/15 px-4 py-3 font-mono text-xs text-cream/70">
            Reference ID: <span className="text-gold font-bold">{submittedClaimId}</span>
          </div>
          <p className="text-[11px] font-mono text-cream/45">
            You may safely close this page. Our finance team will process your payout shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neo-grid-bg bg-[#0b0714] text-cream py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header Card */}
        <div className="bg-[#140b24] border-2 border-gold/50 p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000000] mb-6">
          <div className="flex items-center gap-4">
            <Image
              src="/logo.jpeg"
              alt="Project Athena"
              width={52}
              height={52}
              className="border-2 border-gold shadow-[3px_3px_0px_0px_#000]"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gold/15 border border-gold/40 text-gold text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">
                <Trophy size={11} /> Private Winner Disbursement Form
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-black uppercase tracking-tight text-cream leading-tight">
                Athena Summit <span className="text-gold">Cash Prize Claim</span>
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-cream/65 mt-4 leading-relaxed">
            Congratulations on winning at <strong className="text-cream">Athena Summit 2026</strong>! Please fill in your details and upload your UPI QR code accurately so the Secretariat can transfer your cash prize.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#140b24] border-2 border-white/15 p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000000] space-y-5"
        >
          {/* Full Name */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
              <User size={13} /> Full Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
              className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold transition-colors"
            />
          </div>

          {/* Committee */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
              <Trophy size={13} /> Committee &amp; Award Category <span className="text-rose-400">*</span>
            </label>
            <select
              value={committee}
              onChange={(e) => setCommittee(e.target.value)}
              required
              className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold transition-colors"
            >
              <option value="">Select your committee...</option>
              {COMMITTEE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Class & Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <GraduationCap size={13} /> Class / Year <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="e.g. Class 11 / 1st Year"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold transition-colors"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <Layers size={13} /> Section <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="e.g. A / B / N/A"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm text-cream outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>

          {/* Phone Number & UPI ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <Phone size={13} /> Phone Number <span className="text-rose-400">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm font-mono text-cream outline-none focus:border-gold transition-colors"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
                <Wallet size={13} /> UPI ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. name@okaxis / 9876543210@ybl"
                required
                className="w-full bg-[#0b0714] border-2 border-white/20 px-4 py-3 text-sm font-mono text-cream outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>

          {/* UPI QR Code Image Holder */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-gold font-bold mb-2">
              <QrCode size={13} /> UPI QR Code Image <span className="text-rose-400">*</span>
            </label>

            {upiQrImage ? (
              <div className="bg-[#0b0714] border-2 border-gold/50 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative h-40 w-40 shrink-0 bg-white p-1.5 border-2 border-gold">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={upiQrImage}
                    alt="Uploaded UPI QR Preview"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <p className="text-xs font-mono text-emerald-400 font-bold flex items-center justify-center sm:justify-start gap-1.5">
                    <CheckCircle2 size={14} /> QR Code Uploaded
                  </p>
                  <p className="text-[11px] font-mono text-cream/60 break-all">{qrFileName}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setUpiQrImage("");
                      setQrFileName("");
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-mono font-bold uppercase border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <X size={12} /> Remove &amp; Re-upload
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/25 bg-[#0b0714] hover:border-gold/70 hover:bg-gold/5 transition-colors p-8 cursor-pointer text-center">
                <Upload size={26} className="text-gold mb-2" />
                <span className="text-sm font-bold text-cream">
                  Click to upload UPI QR Code Image
                </span>
                <span className="text-[11px] font-mono text-cream/50 mt-1">
                  PNG, JPG, or WEBP (GPay, PhonePe, Paytm, BHIM, or Bank QR)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Parents' Consent Tick Mark */}
          <div className="bg-[#0b0714] border-2 border-gold/35 p-4">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={parentConsent}
                onChange={(e) => setParentConsent(e.target.checked)}
                required
                className="mt-1 h-5 w-5 accent-amber-400 cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-cream/85 leading-relaxed">
                <strong className="text-gold font-mono uppercase text-[11px] tracking-wider block mb-0.5 flex items-center gap-1">
                  <ShieldCheck size={13} className="inline" /> Parents&apos; Consent Confirmation *
                </strong>
                I confirm that my parent / legal guardian has been informed and explicitly consents to Project Athena transferring my cash prize directly to the UPI ID / UPI QR code submitted in this form.
              </span>
            </label>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs font-mono text-rose-300">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gold py-4 text-sm font-black uppercase tracking-wider text-[#0b0714] border-2 border-black hover:bg-gold-light disabled:opacity-50 transition-all shadow-[4px_4px_0px_0px_#000000] cursor-pointer"
          >
            {submitting ? "Submitting Details..." : "Submit Cash Prize Claim →"}
          </button>

          <p className="text-[10px] font-mono text-center text-cream/40 uppercase tracking-wider">
            Private Link • Project Athena Secretariat Finance
          </p>
        </form>
      </div>
    </div>
  );
}

export default function CashPrizeClaimPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0b0714] flex items-center justify-center text-cream/60 font-mono text-xs">
          Loading Cash Prize Claim Form...
        </div>
      }
    >
      <CashPrizeClaimFormInner />
    </Suspense>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  RefreshCw,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  ShieldCheck,
  QrCode,
  Download,
  ExternalLink,
  Trash2,
  X,
  Phone,
  Wallet,
} from "lucide-react";
import type { CashPrizeClaim } from "@/lib/cash-prize-storage";

interface AdminCashPrizeHubProps {
  adminPassword: string;
}

const PRIVATE_FORM_URL = "https://projectathena.site/cash-prize-claim-athena26";

export function AdminCashPrizeHub({ adminPassword }: AdminCashPrizeHubProps) {
  const [claims, setClaims] = useState<CashPrizeClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedQr, setSelectedQr] = useState<CashPrizeClaim | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/cash-prize?adminPassword=${encodeURIComponent(adminPassword)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setClaims(data.claims || []);
      }
    } catch (err) {
      console.error("Failed to fetch cash prize claims:", err);
    } finally {
      setLoading(false);
    }
  }, [adminPassword]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  const handleCopyUpi = (claim: CashPrizeClaim) => {
    navigator.clipboard.writeText(claim.upiId);
    setCopiedId(claim.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyPrivateLink = () => {
    navigator.clipboard.writeText(PRIVATE_FORM_URL);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleToggleStatus = async (claim: CashPrizeClaim) => {
    const nextStatus: "pending" | "paid" = claim.status === "paid" ? "pending" : "paid";
    setUpdatingId(claim.id);
    try {
      const res = await fetch("/api/cash-prize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          adminPassword,
          id: claim.id,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setClaims(data.claims || []);
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (claim: CashPrizeClaim) => {
    if (!window.confirm(`Delete cash prize claim from ${claim.name} (${claim.committee})?`)) {
      return;
    }
    setUpdatingId(claim.id);
    try {
      const res = await fetch("/api/cash-prize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          adminPassword,
          id: claim.id,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setClaims(data.claims || []);
      }
    } catch (err) {
      console.error("Failed to delete claim:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const paidCount = claims.filter((c) => c.status === "paid").length;
  const pendingCount = claims.filter((c) => c.status !== "paid").length;

  return (
    <div className="space-y-6">
      {/* Header & Private Link Bar */}
      <div className="bg-[#140b24] border-2 border-gold/40 p-6 shadow-[6px_6px_0px_0px_#000000]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-gold font-bold">
              Secretariat Finance • Winner Payouts
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-black text-cream uppercase mt-1 flex items-center gap-2.5">
              <Trophy size={24} className="text-gold" />
              Cash Prize Claims
            </h2>
            <p className="text-xs text-cream/60 mt-1">
              Submitted bank/UPI payout forms from Best Delegates, Best Journalist, and Best Photographer.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPrivateLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-bold uppercase border-2 border-gold bg-gold/15 text-gold hover:bg-gold hover:text-[#0b0714] transition-colors cursor-pointer"
            >
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              {copiedLink ? "Link Copied!" : "Copy Private Form Link"}
            </button>

            <a
              href="/cash-prize-claim-athena26"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-bold uppercase border-2 border-white/20 bg-[#0b0714] text-cream/80 hover:border-gold hover:text-gold transition-colors"
            >
              <ExternalLink size={14} /> Open Form
            </a>

            <button
              type="button"
              onClick={fetchClaims}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-bold uppercase border-2 border-white/20 bg-[#0b0714] text-cream/80 hover:border-gold hover:text-gold transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {/* KPI Pills */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/10">
          <div className="bg-[#0b0714] border border-white/15 p-3">
            <div className="text-[10px] font-mono uppercase text-cream/50">Total Submitted</div>
            <div className="font-heading text-2xl font-black text-cream mt-0.5">{claims.length}</div>
          </div>
          <div className="bg-[#0b0714] border border-amber-500/30 p-3">
            <div className="text-[10px] font-mono uppercase text-amber-300/80">Pending Payout</div>
            <div className="font-heading text-2xl font-black text-amber-300 mt-0.5">{pendingCount}</div>
          </div>
          <div className="bg-[#0b0714] border border-emerald-500/30 p-3">
            <div className="text-[10px] font-mono uppercase text-emerald-300/80">Paid Out</div>
            <div className="font-heading text-2xl font-black text-emerald-300 mt-0.5">{paidCount}</div>
          </div>
        </div>
      </div>

      {/* Submissions List */}
      {loading ? (
        <div className="bg-[#140b24] border-2 border-white/15 p-12 text-center font-mono text-xs text-cream/50">
          Loading submitted cash prize claims...
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-[#140b24] border-2 border-white/15 p-12 text-center space-y-2 shadow-[6px_6px_0px_0px_#000000]">
          <Trophy size={30} className="mx-auto text-gold/40" />
          <p className="font-heading text-lg font-bold text-cream/80">No Cash Prize Claims Yet</p>
          <p className="text-xs font-mono text-cream/50 max-w-md mx-auto">
            Once winners submit their details through the private link, their UPI IDs, QR codes, and parents&apos; consent confirmations will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className={`bg-[#140b24] border-2 p-5 shadow-[6px_6px_0px_0px_#000000] space-y-4 ${
                claim.status === "paid" ? "border-emerald-500/50" : "border-white/15"
              }`}
            >
              {/* Top Row */}
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-gold/15 border border-gold/40 text-gold">
                      {claim.committee}
                    </span>
                    <span className="text-[10px] font-mono text-cream/40">{claim.id}</span>
                  </div>
                  <h3 className="font-heading text-xl font-black text-cream mt-1.5">
                    {claim.name}
                  </h3>
                  <p className="text-xs font-mono text-cream/60">
                    Class: <strong className="text-cream">{claim.className}</strong> • Section:{" "}
                    <strong className="text-cream">{claim.section}</strong>
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase border shrink-0 ${
                    claim.status === "paid"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/40"
                  }`}
                >
                  {claim.status === "paid" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                  {claim.status === "paid" ? "Paid" : "Pending"}
                </span>
              </div>

              {/* Details + QR Preview */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 space-y-2.5 text-xs font-mono">
                  <div className="bg-[#0b0714] border border-white/10 p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase text-cream/45 flex items-center gap-1">
                        <Wallet size={11} className="text-gold" /> UPI ID
                      </span>
                      <span className="text-gold font-bold break-all block mt-0.5">
                        {claim.upiId}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyUpi(claim)}
                      className="px-2 py-1 text-[10px] font-bold uppercase border border-gold/40 bg-gold/10 text-gold hover:bg-gold hover:text-[#0b0714] shrink-0 cursor-pointer"
                    >
                      {copiedId === claim.id ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <div className="bg-[#0b0714] border border-white/10 p-2.5">
                    <span className="text-[10px] uppercase text-cream/45 flex items-center gap-1">
                      <Phone size={11} className="text-gold" /> Phone Number
                    </span>
                    <span className="text-cream font-bold block mt-0.5">{claim.phone}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                    <ShieldCheck size={14} />
                    <span>Parents&apos; Consent Confirmed</span>
                  </div>

                  <div className="text-[10px] text-cream/40">
                    Submitted: {new Date(claim.createdAt).toLocaleString("en-IN")}
                    {claim.paidAt && (
                      <span className="block text-emerald-400/80">
                        Paid: {new Date(claim.paidAt).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                {/* QR Thumbnail */}
                <button
                  type="button"
                  onClick={() => setSelectedQr(claim)}
                  className="group relative w-full sm:w-36 h-40 bg-white border-2 border-gold/60 p-1.5 shrink-0 cursor-pointer overflow-hidden"
                  title="Click to enlarge QR code"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={claim.upiQrImage}
                    alt={`${claim.name} UPI QR`}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-black/80 text-gold text-[10px] font-mono font-bold uppercase py-1 flex items-center justify-center gap-1 opacity-90 group-hover:opacity-100">
                    <QrCode size={11} /> Enlarge QR
                  </div>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  disabled={updatingId === claim.id}
                  onClick={() => handleToggleStatus(claim)}
                  className={`flex-1 py-2 px-3 text-xs font-mono font-bold uppercase border-2 transition-colors cursor-pointer disabled:opacity-50 ${
                    claim.status === "paid"
                      ? "bg-[#0b0714] border-white/20 text-cream/70 hover:border-amber-400 hover:text-amber-300"
                      : "bg-emerald-500 text-[#0b0714] border-black hover:bg-emerald-400 shadow-[3px_3px_0px_0px_#000]"
                  }`}
                >
                  {claim.status === "paid" ? "Mark as Pending" : "✓ Mark Cash Prize Paid"}
                </button>

                <button
                  type="button"
                  disabled={updatingId === claim.id}
                  onClick={() => handleDelete(claim)}
                  className="p-2 border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  title="Delete claim"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full-Size QR Modal */}
      {selectedQr && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setSelectedQr(null)}
        >
          <div
            className="bg-[#140b24] border-2 border-gold max-w-md w-full p-6 shadow-[8px_8px_0px_0px_#000] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-gold font-bold">
                  {selectedQr.committee}
                </span>
                <h3 className="font-heading text-xl font-black text-cream">{selectedQr.name}</h3>
                <p className="text-xs font-mono text-gold mt-0.5">{selectedQr.upiId}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQr(null)}
                className="p-1.5 border border-white/20 text-cream/70 hover:text-gold cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-white p-3 border-2 border-gold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedQr.upiQrImage}
                alt={`${selectedQr.name} UPI QR`}
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
            </div>

            <div className="flex gap-2">
              <a
                href={selectedQr.upiQrImage}
                download={`${selectedQr.name.replace(/\s+/g, "_")}_UPI_QR.jpg`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-gold text-[#0b0714] border-2 border-black py-2.5 text-xs font-mono font-black uppercase hover:bg-gold-light"
              >
                <Download size={14} /> Download QR
              </a>
              <button
                type="button"
                onClick={() => setSelectedQr(null)}
                className="px-4 py-2.5 border-2 border-white/20 text-xs font-mono font-bold uppercase text-cream/80 hover:border-gold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

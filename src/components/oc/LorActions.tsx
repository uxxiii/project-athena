"use client";

import { useState } from "react";
import { Download, Copy, Check, ExternalLink, Share2 } from "lucide-react";

function LinkedInIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

interface LorActionsProps {
  credentialId: string;
  recipientName: string;
  role: string;
  eventTitle: string;
  pdfUrl: string;
  verifyUrl: string;
}

export function LorActions({
  credentialId,
  recipientName,
  role,
  eventTitle,
  pdfUrl,
  verifyUrl,
}: LorActionsProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const credName = `Letter of Recommendation — ${role} (${eventTitle})`;
  const linkedInCertUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    credName
  )}&organizationName=${encodeURIComponent(
    "Project Athena"
  )}&issueYear=2026&issueMonth=12&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(credentialId)}`;

  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    verifyUrl
  )}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(credentialId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const downloadFileName = `LOR_${recipientName.replace(/\s+/g, "_")}_Project_Athena.pdf`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={pdfUrl}
          download={downloadFileName}
          className="inline-flex items-center justify-center gap-2 bg-gold text-[#0b0714] border-2 border-black py-3 px-4 text-xs font-mono font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:bg-gold-light transition-all"
        >
          <Download size={15} />
          <span>Download LOR (PDF)</span>
        </a>

        <a
          href={linkedInCertUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#0a66c2] text-white border-2 border-black py-3 px-4 text-xs font-mono font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:bg-[#004182] transition-all"
        >
          <LinkedInIcon size={15} />
          <span>Add LOR to LinkedIn</span>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <a
          href={linkedInShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 bg-[#0b0714] text-sky-300 border-2 border-sky-400/40 hover:border-sky-300 py-2.5 px-3 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors"
        >
          <ExternalLink size={13} />
          <span>Share on LinkedIn</span>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-1.5 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold py-2.5 px-3 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          {copiedLink ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
          <span>{copiedLink ? "Link Copied!" : "Copy Verify Link"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyId}
          className="inline-flex items-center justify-center gap-1.5 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold py-2.5 px-3 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          {copiedId ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          <span>{copiedId ? "ID Copied!" : `ID: ${credentialId}`}</span>
        </button>
      </div>
    </div>
  );
}

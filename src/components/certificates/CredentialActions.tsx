"use client";

import { useState } from "react";
import { Download, Copy, Check, ExternalLink, Share2 } from "lucide-react";

interface CredentialActionsProps {
  credentialId: string;
  recipientName: string;
  award: string;
  committeeShort: string;
  eventTitle: string;
  imageUrl: string;
  verifyUrl: string;
}

export function CredentialActions({
  credentialId,
  recipientName,
  award,
  committeeShort,
  eventTitle,
  imageUrl,
  verifyUrl,
}: CredentialActionsProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const certName = `${award} — ${committeeShort} (${eventTitle})`;
  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    certName
  )}&organizationName=${encodeURIComponent(
    "Project Athena"
  )}&issueYear=2026&issueMonth=11&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(credentialId)}`;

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

  const downloadFileName = `Athena_Summit_2026_${award.replace(/\s+/g, "_")}_${recipientName.replace(/\s+/g, "_")}.jpg`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <a
          href={imageUrl}
          download={downloadFileName}
          className="inline-flex items-center justify-center gap-2 bg-gold text-[#0b0714] border-2 border-black py-3 px-4 text-xs font-mono font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:bg-gold-light transition-all"
        >
          <Download size={15} />
          <span>Download Certificate</span>
        </a>

        <a
          href={linkedInUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-[#0a66c2] text-white border-2 border-black py-3 px-4 text-xs font-mono font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:bg-[#004182] transition-all"
        >
          <ExternalLink size={15} />
          <span>Add to LinkedIn</span>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-2 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold py-2.5 px-4 text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          {copiedLink ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
          <span>{copiedLink ? "Verification Link Copied!" : "Copy Verification Link"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyId}
          className="inline-flex items-center justify-center gap-2 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold py-2.5 px-4 text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          {copiedId ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          <span>{copiedId ? "Credential ID Copied!" : `Copy ID: ${credentialId}`}</span>
        </button>
      </div>
    </div>
  );
}

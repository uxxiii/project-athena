import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  Award,
  Calendar,
  Building2,
  CheckCircle2,
  ArrowLeft,
  BadgeCheck,
} from "lucide-react";
import { findCertificateByCredentialId } from "@/data/certificates";
import { CredentialActions } from "@/components/certificates/CredentialActions";

interface VerifyPageProps {
  params: Promise<{ credentialId: string }>;
}

export async function generateMetadata({ params }: VerifyPageProps) {
  const { credentialId } = await params;
  const cert = findCertificateByCredentialId(credentialId);
  if (!cert) {
    return { title: "Credential Not Found | Project Athena" };
  }
  return {
    title: `Verified Credential: ${cert.recipientName} — ${cert.award} (${cert.committeeShort}) | Project Athena`,
    description: `Official verified credential issued by Project Athena to ${cert.recipientName} for ${cert.award} in ${cert.committeeName} at ${cert.eventTitle}.`,
  };
}

export default async function VerifyCredentialPage({ params }: VerifyPageProps) {
  const { credentialId } = await params;
  const cert = findCertificateByCredentialId(credentialId);

  if (!cert) {
    notFound();
  }

  const verifyUrl = `https://projectathena.site/verify/${cert.credentialId}`;

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 bg-[#0b0714] neo-grid-bg text-cream">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          href="/certificates"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cream/60 hover:text-gold transition-colors"
        >
          <ArrowLeft size={14} /> Back to Certificate Portal
        </Link>

        {/* Verified Top Banner */}
        <div className="snow-card bg-[#140b24] border-2 border-emerald-500/60 p-5 sm:p-6 shadow-[6px_6px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 bg-emerald-500/15 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center shrink-0">
              <ShieldCheck size={26} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-400 font-black">
                  Officially Verified Credential
                </span>
                <CheckCircle2 size={14} className="text-emerald-400" />
              </div>
              <p className="text-xs sm:text-sm text-cream/75 mt-0.5">
                This certificate is authentic and directly recorded in the{" "}
                <strong className="text-cream">Project Athena</strong> official registry.
              </p>
            </div>
          </div>

          <div className="bg-[#0b0714] border border-emerald-500/40 px-3.5 py-2 font-mono text-xs shrink-0">
            <span className="text-cream/50 block text-[10px] uppercase">Credential ID</span>
            <span className="text-gold font-black">{cert.credentialId}</span>
          </div>
        </div>

        {/* Main 2-Column Credential Display */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: High-Res Certificate Image */}
          <div className="lg:col-span-7 bg-[#140b24] border-2 border-gold/50 p-3 sm:p-4 shadow-[8px_8px_0px_0px_#000]">
            <div className="bg-[#f5efe6] border-2 border-black overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cert.imageUrl}
                alt={`Official Certificate of ${cert.recipientName}`}
                className="w-full h-auto block"
              />
            </div>
          </div>

          {/* Right: Coursera-style Issuing Metadata & Actions */}
          <div className="lg:col-span-5 space-y-5">
            <div className="snow-card bg-[#140b24] border-2 border-white/15 p-6 shadow-[6px_6px_0px_0px_#000] space-y-5">
              {/* Issuer Header */}
              <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <Image
                  src="/logo.png"
                  alt="Project Athena"
                  width={44}
                  height={44}
                  className="border-2 border-gold bg-[#dfd3b8] shadow-[2px_2px_0px_0px_#000]"
                />
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold block">
                    Issued By
                  </span>
                  <span className="font-heading text-lg font-black text-cream uppercase flex items-center gap-1.5">
                    {cert.issuedBy}
                    <BadgeCheck size={16} className="text-emerald-400" />
                  </span>
                </div>
              </div>

              {/* Recipient & Award */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-cream/50">
                  Awarded To
                </span>
                <h1 className="font-heading text-3xl font-black text-cream leading-tight">
                  {cert.recipientName}
                </h1>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold text-[#0b0714] border-2 border-black font-mono text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] mt-2">
                  <Award size={14} />
                  <span>
                    {cert.award} • {cert.committeeShort}
                  </span>
                </div>
              </div>

              {/* Credential Ledger */}
              <div className="space-y-3 pt-2 border-t border-white/10 text-xs font-mono">
                <div className="flex items-start gap-2.5">
                  <Building2 size={15} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-cream/45 uppercase text-[10px] block">Event &amp; Committee</span>
                    <span className="text-cream font-bold block">{cert.eventTitle}</span>
                    <span className="text-cream/70 block">{cert.committeeName}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar size={15} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="text-cream/45 uppercase text-[10px] block">Event Dates &amp; Issue Status</span>
                    <span className="text-cream font-bold block">{cert.eventDates}</span>
                    <span className="text-emerald-400 block">Status: Active • Does Not Expire</span>
                  </div>
                </div>

                <div className="bg-[#0b0714] border border-white/10 p-3 text-[11px] text-cream/70 leading-relaxed">
                  <span className="text-gold uppercase text-[10px] font-bold block mb-1">
                    Collaborating Institutions &amp; Signatories
                  </span>
                  {cert.collaborators}
                  <span className="block mt-1.5 text-cream/55">
                    Signatories: Dr. Md. Safiullah (Director, CIILE CNLU) • Devpreeti Mukherji (Founder, Athena Summit) • Dr. Sanjiv Chaurasia (MLA, Digha) • Mr. Afzal Imam (Former Mayor of Patna)
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 border-t border-white/10">
                <CredentialActions
                  credentialId={cert.credentialId}
                  recipientName={cert.recipientName}
                  award={cert.award}
                  committeeShort={cert.committeeShort}
                  eventTitle={cert.eventTitle}
                  imageUrl={cert.imageUrl}
                  verifyUrl={verifyUrl}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

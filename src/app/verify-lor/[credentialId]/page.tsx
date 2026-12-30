import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  FileText,
  Calendar,
  Building2,
  CheckCircle2,
  ArrowLeft,
  BadgeCheck,
} from "lucide-react";
import { findOcLorByCredentialId } from "@/data/oc-lors";
import { LorActions } from "@/components/oc/LorActions";

interface VerifyLorPageProps {
  params: Promise<{ credentialId: string }>;
}

export async function generateMetadata({ params }: VerifyLorPageProps) {
  const { credentialId } = await params;
  const lor = findOcLorByCredentialId(credentialId);
  if (!lor) {
    return { title: "LOR Credential Not Found | Project Athena" };
  }
  return {
    title: `Verified LOR: ${lor.recipientName} — ${lor.role} | Project Athena`,
    description: `Official Letter of Recommendation issued by Project Athena to ${lor.recipientName} (${lor.role}, ${lor.eventTitle}).`,
  };
}

export default async function VerifyLorPage({ params }: VerifyLorPageProps) {
  const { credentialId } = await params;
  const lor = findOcLorByCredentialId(credentialId);

  if (!lor) {
    notFound();
  }

  const verifyUrl = `https://projectathena.site/verify-lor/${lor.credentialId}`;

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 bg-[#0b0714] neo-grid-bg text-cream">
      <div className="max-w-6xl mx-auto space-y-6">
        <Link
          href="/oc-portal"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cream/60 hover:text-gold transition-colors"
        >
          <ArrowLeft size={14} /> Back to OC &amp; Secretariat Portal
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
                  Officially Verified Letter of Recommendation
                </span>
                <CheckCircle2 size={14} className="text-emerald-400" />
              </div>
              <p className="text-xs sm:text-sm text-cream/75 mt-0.5">
                This Letter of Recommendation is authentic and issued directly by{" "}
                <strong className="text-cream">Project Athena</strong>.
              </p>
            </div>
          </div>

          <div className="bg-[#0b0714] border border-emerald-500/40 px-3.5 py-2 font-mono text-xs shrink-0">
            <span className="text-cream/50 block text-[10px] uppercase">Credential ID</span>
            <span className="text-gold font-black">{lor.credentialId}</span>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: PDF Viewer */}
          <div className="lg:col-span-7 bg-[#140b24] border-2 border-gold/50 p-3 sm:p-4 shadow-[8px_8px_0px_0px_#000]">
            <div className="bg-white border-2 border-black overflow-hidden">
              <iframe
                src={`${lor.pdfUrl}#view=FitH`}
                title={`Official Letter of Recommendation for ${lor.recipientName}`}
                className="w-full h-[560px] sm:h-[680px]"
              />
            </div>
          </div>

          {/* Right: Issuing Metadata & Actions */}
          <div className="lg:col-span-5 space-y-5">
            <div className="snow-card bg-[#140b24] border-2 border-white/15 p-6 shadow-[6px_6px_0px_0px_#000] space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <Image
                  src="/logo.png"
                  alt="Project Athena"
                  width={44}
                  height={44}
                  className="border-2 border-gold/60 bg-[#dfd3b8] shrink-0"
                />
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold font-bold block">
                    Issued By
                  </span>
                  <h2 className="font-heading text-xl font-extrabold text-cream">
                    Project Athena
                  </h2>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cream/50 block">
                    Recipient
                  </span>
                  <p className="font-heading text-2xl sm:text-3xl font-black text-cream mt-0.5">
                    {lor.recipientName}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#0b0714] border border-white/15 p-3">
                    <span className="text-[10px] font-mono uppercase text-cream/50 block">
                      Role
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-gold flex items-center gap-1.5 mt-1">
                      <FileText size={14} className="shrink-0" />
                      {lor.role}
                    </span>
                  </div>

                  <div className="bg-[#0b0714] border border-white/15 p-3">
                    <span className="text-[10px] font-mono uppercase text-cream/50 block">
                      Department
                    </span>
                    <span className="text-xs font-bold text-cream flex items-center gap-1.5 mt-1">
                      <BadgeCheck size={14} className="text-gold shrink-0" />
                      {lor.department}
                    </span>
                  </div>
                </div>

                <div className="bg-[#0b0714] border border-white/15 p-3.5 space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <Calendar size={14} className="text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-cream/50 block text-[10px] font-mono uppercase">
                        Event &amp; Issue Date
                      </span>
                      <span className="text-cream font-semibold">
                        {lor.eventTitle} ({lor.eventDates}) • Issued {lor.issueDate}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-2 border-t border-white/10">
                    <Building2 size={14} className="text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-cream/50 block text-[10px] font-mono uppercase">
                        Signed &amp; Recommended By
                      </span>
                      <span className="text-cream/85">{lor.issuedBy}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-cream/70 leading-relaxed bg-[#0b0714] border border-white/10 p-3.5">
                  {lor.summary}
                </p>
              </div>

              <LorActions
                credentialId={lor.credentialId}
                recipientName={lor.recipientName}
                role={lor.role}
                eventTitle={lor.eventTitle}
                pdfUrl={lor.pdfUrl}
                verifyUrl={verifyUrl}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

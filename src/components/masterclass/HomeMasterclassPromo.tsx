"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Award, Trophy, BookOpen } from "lucide-react";

export function HomeMasterclassPromo() {
  return (
    <section className="py-14 lg:py-20 bg-[#0b0714] border-b-2 border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="snow-card bg-gradient-to-br from-[#0e225c] via-[#13296b] to-[#091640] border-2 border-[#ddf225] p-7 sm:p-10 lg:p-12 shadow-[8px_8px_0px_0px_#000000] relative overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-block transform -rotate-1 px-3.5 py-1 bg-[#ddf225] text-[#091438] border-2 border-[#091438] font-mono text-[11px] font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_#091438]">
                  DAI × Athena MUN
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#091438] text-[#ddf225] border border-[#ddf225]/50 font-mono text-[11px] font-bold uppercase">
                  <Calendar size={12} /> 17–20 December 2026
                </span>
                <span className="px-2.5 py-1 bg-emerald-400 text-[#0b0714] border border-black font-mono text-[10px] font-black uppercase">
                  Registrations Open Now
                </span>
              </div>

              <div>
                <h2 className="font-heading text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-[1.03]">
                  Athena <span className="text-[#ddf225]">Masterclass</span>
                </h2>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-200 font-bold mt-2">
                  4 Days. Zero to Best Delegate. • MUN + Youth Parliament Workshop
                </p>
              </div>

              <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed max-w-2xl">
                In collaboration with <strong className="text-white">Delegate Affairs India</strong> — learn from <strong className="text-[#ddf225]">Oxford &amp; Harvard MUN champions</strong> (averaging <strong className="text-white">80+ MUNs per trainer</strong>) across 4 intensive days culminating in a Day 4 Mock Parliament / UN Committee with real cash prizes.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/events/athena-masterclass#register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#ddf225] text-[#091438] border-2 border-[#091438] font-black text-xs sm:text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_#091438] hover:translate-y-[-2px] transition-all"
                >
                  <span>Register Now · ₹500</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/events/athena-masterclass"
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-[#091438] text-white border-2 border-sky-300/35 hover:border-[#ddf225] hover:text-[#ddf225] font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <span>View 4-Day Curriculum</span>
                </Link>
              </div>
            </div>

            {/* Right Highlight Cards (Matching Carousel Slides 2–4) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="bg-[#091438] border-2 border-[#ddf225]/60 p-4 flex items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#000]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#ddf225] font-bold block">
                    Learn From Champions
                  </span>
                  <span className="font-heading text-lg font-black text-white uppercase">
                    Oxford &amp; Harvard MUN Champions
                  </span>
                </div>
                <div className="text-right shrink-0 border-l border-white/15 pl-4">
                  <span className="font-heading text-3xl font-black text-[#ddf225] block leading-none">
                    80+
                  </span>
                  <span className="text-[9px] font-mono uppercase text-sky-200">
                    MUNs / Trainer
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-[#091438]/90 border border-sky-300/25 p-3">
                  <BookOpen size={16} className="text-[#ddf225] mx-auto mb-1" />
                  <span className="text-[10px] font-mono font-bold text-white uppercase block">
                    Matter Files &amp; Guides
                  </span>
                </div>
                <div className="bg-[#091438]/90 border border-sky-300/25 p-3">
                  <Trophy size={16} className="text-[#ddf225] mx-auto mb-1" />
                  <span className="text-[10px] font-mono font-bold text-white uppercase block">
                    Day 4 Cash Prizes
                  </span>
                </div>
                <div className="bg-[#091438]/90 border border-sky-300/25 p-3">
                  <Award size={16} className="text-[#ddf225] mx-auto mb-1" />
                  <span className="text-[10px] font-mono font-bold text-white uppercase block">
                    Report Card &amp; Mentor
                  </span>
                </div>
              </div>

              <p className="text-[11px] font-mono text-sky-200/75 text-center">
                No QR payment required now • ₹500 link emailed before Day 1
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

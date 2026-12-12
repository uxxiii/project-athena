"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TeamSection } from "@/components/events/TeamSection";
import { events } from "@/data/events";
import { Compass, ArrowRight, Mail, GraduationCap, Calendar, ChevronsUpDown, Check } from "lucide-react";

const TEAM_EVENTS = [
  { slug: "athena-summit", label: "Athena Summit 2026", tag: "14 Members", date: "20–21 Nov 2026" },
  { slug: "athena-masterclass", label: "Athena Masterclass", tag: "17–20 Dec", date: "17–20 Dec 2026" },
  { slug: "athena-wsdc", label: "Athena WSDC 2027", tag: "Jan 2027", date: "January 2027" },
  { slug: "mun-picnic", label: "Athena MUN Picnic", tag: "Oct 2026", date: "11 Oct 2026" },
];

export default function TeamsPage() {
  const [selectedSlug, setSelectedSlug] = useState<string>("athena-summit");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const event = events.find((e) => e.slug === selectedSlug) || events[0];
  const activeMeta = TEAM_EVENTS.find((t) => t.slug === selectedSlug) || TEAM_EVENTS[0];

  return (
    <div className="pt-32 sm:pt-40 pb-24 relative overflow-hidden neo-grid-bg">
      {/* Corner Architectural Brackets */}
      <div className="absolute top-0 left-0 w-32 sm:w-44 h-32 sm:h-44 border-l-2 border-t-2 border-white/15 pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 sm:w-44 h-32 sm:h-44 border-r-2 border-t-2 border-white/15 pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 relative z-10">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10 space-y-4 max-w-3xl mx-auto"
        >
          <div className="inline-block transform -rotate-1">
            <div className="px-5 py-2 bg-gold border-2 border-black text-[#0b0714] font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000]">
              Leadership, Secretariat &amp; USGs
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold uppercase tracking-tight text-cream">
            The Team Behind <span className="text-gold">Project Athena</span>
          </h1>

          <p className="text-cream/75 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed font-normal pt-1">
            A collective of student organizers, debaters, USGs, and advisors dedicated to procedural excellence, substantive debate, and impactful events.
          </p>

          {/* Event Switcher Dropdown (Matches Admin Event Switcher) */}
          <div className="pt-2 flex justify-center">
            <div className="relative w-full max-w-xs text-left">
              <button
                type="button"
                onClick={() => setDropdownOpen((p) => !p)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-[#140b24] border-2 border-gold/60 hover:border-gold text-cream shadow-[4px_4px_0px_0px_#000] cursor-pointer transition-all"
              >
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold block">
                    Viewing Event Team
                  </span>
                  <span className="font-heading text-sm font-black uppercase text-cream">
                    {activeMeta.label}
                  </span>
                </div>
                <ChevronsUpDown size={16} className="text-gold shrink-0" />
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-[#140b24] border-2 border-gold shadow-[6px_6px_0px_0px_#000] p-1.5 space-y-1">
                  {TEAM_EVENTS.map((item) => {
                    const isSelected = item.slug === selectedSlug;
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => {
                          setSelectedSlug(item.slug);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-left border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-gold/15 border-gold text-cream"
                            : "border-transparent hover:bg-white/5 text-cream/80"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-heading font-extrabold uppercase">
                            {item.label}
                          </div>
                          <div className="text-[10px] font-mono text-cream/55">
                            {item.date}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase bg-[#0b0714] border border-white/15 text-gold">
                            {item.tag}
                          </span>
                          {isSelected && <Check size={13} className="text-gold" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Metric Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3 text-xs font-mono font-bold">
            <span className="inline-flex items-center gap-1.5 bg-[#140b24] px-4 py-2 border-2 border-white/15 shadow-[3px_3px_0px_0px_#000000] text-cream/90">
              <GraduationCap size={14} className="text-gold" />
              <span>{event.team.length} Team Members</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#140b24] px-4 py-2 border-2 border-white/15 shadow-[3px_3px_0px_0px_#000000] text-cream/90">
              <Compass size={14} className="text-gold" />
              <span>{activeMeta.label}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#140b24] px-4 py-2 border-2 border-white/15 shadow-[3px_3px_0px_0px_#000000] text-cream/90">
              <Calendar size={14} className="text-gold" />
              <span>{activeMeta.date}</span>
            </span>
          </div>
        </motion.div>

        {/* Team Showcase */}
        <TeamSection team={event.team} eventLabel={activeMeta.label} />

        {/* Closing Callout Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-20 max-w-4xl mx-auto bg-[#140b24] border-2 border-white/20 p-8 sm:p-12 text-center shadow-[6px_6px_0px_0px_#000000] relative"
        >
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="inline-block transform -rotate-1">
              <span className="px-4 py-1.5 bg-gold border border-black text-[#0b0714] font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
                Direct Secretariat Communication
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold uppercase text-cream tracking-tight">
              Connect With the Secretariat
            </h2>

            <p className="text-xs sm:text-sm text-cream/70 leading-relaxed font-sans max-w-lg mx-auto">
              Have questions about Athena Masterclass, Athena WSDC 2027, or institutional partnerships? Our Secretariat is always accessible.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <a href="mailto:project.athena03@gmail.com">
                <button className="px-7 py-3.5 bg-gold text-[#0b0714] font-extrabold text-xs uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center gap-2 cursor-pointer">
                  <Mail size={14} />
                  <span>Write to Secretariat</span>
                </button>
              </a>

              <Link href="/events/athena-masterclass">
                <button className="px-7 py-3.5 bg-[#0b0714] text-cream font-bold text-xs uppercase tracking-wider border-2 border-white/25 shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] hover:border-gold hover:text-gold hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center gap-2 cursor-pointer">
                  <span>Explore Athena Masterclass</span>
                  <ArrowRight size={14} />
                </button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Globe,
  Users,
  Award,
  Gavel,
  Quote,
  Calendar,
  BookOpen,
  MessageSquare,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HomeSponsorSection } from "@/components/sponsors/HomeSponsorSection";
import { HomeReviewSpotlight } from "@/components/review/HomeReviewSpotlight";

function InstagramIcon({ size = 15, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const wsdcHighlights = [
  {
    number: "01",
    tag: "Virtual Arena",
    icon: Globe,
    title: "100% Online Championship",
    desc: "Compete seamlessly from anywhere in the country with structured virtual debate rooms, live pairings, and zero travel barriers.",
  },
  {
    number: "02",
    tag: "WSDC Rules",
    icon: MessageSquare,
    title: "World Schools Format",
    desc: "Authentic WSDC structure featuring substantive speeches, strategic Points of Information (POIs), and sharp reply speeches.",
  },
  {
    number: "03",
    tag: "Motions",
    icon: BookOpen,
    title: "Prepared & Impromptu Rounds",
    desc: "A rigorous balance of researched prepared motions and high-pressure impromptu rounds built to test both preparation and instinct.",
  },
  {
    number: "04",
    tag: "Adjudication",
    icon: Trophy,
    title: "Expert Tab & Feedback",
    desc: "Transparent tabulation, actionable oral adjudications from seasoned debaters, and championship awards for top teams & speakers.",
  },
];

const pillars = [
  {
    number: "01",
    icon: Globe,
    title: "Accessible Online & Offline Forums",
    desc: "From flagship summits in Patna to our upcoming online World Schools championship, built for serious debate and constructive discourse.",
  },
  {
    number: "02",
    icon: Users,
    title: "Diverse Student Delegations",
    desc: "Welcoming school and college debaters, speakers, and youth leaders from across Bihar and India to a unified competitive floor.",
  },
  {
    number: "03",
    icon: Award,
    title: "Clear Procedures & Adjudication",
    desc: "Structured rules, transparent scoring rubrics, and an experienced adjudication core focused on real growth and feedback.",
  },
  {
    number: "04",
    icon: Gavel,
    title: "Legacy Driven By Impact",
    desc: "Carrying forward the Project Athena legacy — uniting competitive excellence with 100% direct social remittance to verified NGOs.",
  },
];

const IMPACT_SLIDES = [
  {
    tag: "Childhood Education",
    title: "Breaking Barriers Through Learning Kits",
    desc: "Direct supply of school bags, textbooks, uniforms, and after-school academic tuition for underprivileged children in local shelters.",
    stat: "100%",
    statLabel: "Event Profits To NGOs",
    badges: ["School Supplies", "After-School Tuition", "Scholarships"],
  },
  {
    tag: "Rehabilitation",
    title: "Women's Empowerment & Self-Reliance",
    desc: "Supporting survivors of domestic hardship and marginalized women with vocational tailoring equipment, psychological counseling, and startup toolkits.",
    stat: "₹0",
    statLabel: "Intermediary Overhead",
    badges: ["Vocational Toolkits", "Trauma Counseling", "Micro-Enterprise"],
  },
  {
    tag: "Grassroots Voice",
    title: "Diplomacy Connected to Real World Impact",
    desc: "Every speech, debate, and resolution at Project Athena translates directly into funded grassroots intervention across verified partner NGO chapters.",
    stat: "500+",
    statLabel: "Lives Impacted Direct",
    badges: ["Audited Remittance", "Grassroots Outreach", "Verified Impact"],
  },
];

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [nyCountdown, setNyCountdown] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isNewYear: boolean;
  } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const target = new Date("2027-01-01T00:00:00+05:30").getTime();
    let firedSalvo = false;
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setNyCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isNewYear: true });
        if (!firedSalvo) {
          firedSalvo = true;
          window.dispatchEvent(new Event("athena:launch-fireworks"));
        }
        return;
      }
      setNyCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isNewYear: false,
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused || !isPlaying) {
      videoRef.current.muted = false;
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="relative min-h-screen text-cream overflow-hidden">
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 1 — HERO (Athena WSDC 2027 + Project Athena Legacy)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative flex items-center justify-center pt-28 sm:pt-36 pb-20 sm:pb-28 border-b-2 border-white/10 bg-[#0b0714] overflow-hidden min-h-[90vh] neo-grid-bg">
        {/* Subtle Architectural Corner Brackets + 3D 2027 Watermark */}
        <div className="absolute top-0 left-0 w-32 sm:w-44 h-32 sm:h-44 border-l-2 border-t-2 border-white/15 pointer-events-none" />
        <div className="absolute top-0 right-0 w-32 sm:w-44 h-32 sm:h-44 border-r-2 border-t-2 border-white/15 pointer-events-none" />
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-8 right-6 font-heading text-[7rem] sm:text-[11rem] font-black leading-none text-3d-gold opacity-[0.07] tracking-tighter newyear-3d-float"
        >
          2027
        </div>

        {/* Ambient background curves */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
          <svg className="w-full h-full" viewBox="0 0 1200 600" fill="none">
            <path
              d="M-50 120 Q50 60 150 120 T350 120 Q450 60 550 120"
              stroke="#dfd3b8"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M700 80 Q800 20 900 80 T1100 80"
              stroke="#ffffff"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="300" cy="480" r="3" fill="#dfd3b8" />
            <circle cx="950" cy="100" r="3" fill="#ffffff" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 w-full z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-12 items-center">
            {/* Left Column Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left space-y-7"
            >
              {/* Punchy Sticker Badge */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <div className="inline-block transform -rotate-1">
                  <div className="px-5 py-2 bg-gold border-2 border-black text-[#0b0714] font-black text-xs sm:text-sm uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000]">
                    Athena WSDC 2027 • Online
                  </div>
                </div>
                <span className="px-3 py-1.5 bg-emerald-600/90 text-white border-2 border-black font-mono text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
                  January 2027 · Registrations Open Soon
                </span>
                <span className="px-3 py-1.5 bg-[#1f1238] text-gold border-2 border-gold/60 font-mono text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] newyear-3d-float">
                  ✦ New Year 2027
                </span>
              </div>

              {/* Bold Outfit Display Headline */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.04] text-cream">
                Think You Can{" "}
                <span className="text-gold block mt-1">
                  Hold The Floor?
                </span>
              </h1>

              {/* Readable, Comfortable Body Sizing */}
              <p className="text-base sm:text-lg lg:text-xl text-cream/80 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Prove it in January at <strong className="text-gold">Athena WSDC 2027</strong> — Project Athena&apos;s <strong className="text-cream">100% online World Schools Debating Championship</strong> featuring prepared &amp; impromptu rounds, expert adjudication, and our signature legacy of 100% NGO impact.
              </p>

              {/* Grounded Motto */}
              <p className="text-lg sm:text-xl text-cream/90 font-bold italic">
                &ldquo;We debate, therefore we lead.&rdquo;
              </p>

              {/* Live New Year 2027 Countdown (Auto-fires fireworks at midnight) */}
              {nyCountdown && (
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-3 bg-[#140b24]/95 border-2 border-gold/55 px-4 py-3 shadow-[5px_5px_0px_0px_#000]">
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-gold font-black">
                    {nyCountdown.isNewYear ? "✦ Happy New Year 2027!" : "✦ Countdown to 2027"}
                  </span>
                  {!nyCountdown.isNewYear && (
                    <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-black text-cream tabular-nums">
                      <span className="bg-[#0b0714] border border-gold/40 px-2.5 py-1 text-3d-gold">
                        {String(nyCountdown.days).padStart(2, "0")}d
                      </span>
                      <span className="text-gold/60">:</span>
                      <span className="bg-[#0b0714] border border-gold/40 px-2.5 py-1">
                        {String(nyCountdown.hours).padStart(2, "0")}h
                      </span>
                      <span className="text-gold/60">:</span>
                      <span className="bg-[#0b0714] border border-gold/40 px-2.5 py-1">
                        {String(nyCountdown.minutes).padStart(2, "0")}m
                      </span>
                      <span className="text-gold/60">:</span>
                      <span className="bg-[#0b0714] border border-gold/40 px-2.5 py-1 text-3d-gold">
                        {String(nyCountdown.seconds).padStart(2, "0")}s
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Tactile Buttons */}
              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link href="/events/athena-wsdc" className="w-full sm:w-auto">
                  <button className="w-full sm:w-auto px-8 py-4 text-sm sm:text-base font-black uppercase tracking-wider bg-gold text-[#0b0714] border-2 border-black shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-2 cursor-pointer">
                    <span>Explore Athena WSDC 2027</span>
                    <ArrowRight size={18} />
                  </button>
                </Link>

                <Link href="/events" className="w-full sm:w-auto">
                  <button className="w-full sm:w-auto px-7 py-4 text-sm sm:text-base font-bold uppercase tracking-wider bg-[#140b24] text-gold border-2 border-gold/50 shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] hover:border-gold hover:bg-gold/10 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-2 cursor-pointer">
                    <span>All Events &amp; Archive</span>
                  </button>
                </Link>
              </div>
            </motion.div>

            {/* Right Column: Legacy Reel Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex justify-center items-center w-full"
            >
              <div className="snow-card w-full aspect-video bg-black border-4 border-black shadow-[6px_6px_0px_0px_#000000] sm:shadow-[8px_8px_0px_0px_#000000] overflow-hidden relative group">
                <video
                  ref={videoRef}
                  src="/summit-reel.mp4"
                  autoPlay
                  loop
                  muted={!isPlaying}
                  controls={isPlaying}
                  playsInline
                  onPause={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  className="w-full h-full object-cover"
                />

                {!isPlaying && (
                  <div
                    onClick={togglePlay}
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40 flex flex-col justify-between p-4 sm:p-5 cursor-pointer transition-opacity duration-300"
                  >
                    <div className="flex items-center justify-end w-full">
                      <a
                        href="https://www.instagram.com/athena.summit/"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white hover:bg-gold text-black border-2 border-black px-2.5 py-1 font-mono font-bold text-[10px] sm:text-xs shadow-[2px_2px_0px_0px_#000000] flex items-center gap-1.5 transition-colors"
                      >
                        <InstagramIcon size={12} />
                        <span>@athena.summit</span>
                      </a>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/95 group-hover:bg-gold border-4 border-black rounded-full flex items-center justify-center text-black transition-all shadow-[4px_4px_0px_0px_#000000] group-hover:scale-110 active:scale-95">
                        <svg className="w-8 h-8 sm:w-10 sm:h-10 ml-1 text-black" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full pointer-events-none">
                      <div className="bg-white border-2 border-black px-3 py-1.5 text-black font-extrabold uppercase text-xs sm:text-sm shadow-[2px_2px_0px_0px_#000000]">
                        Athena Legacy Reel
                      </div>
                      <div className="bg-black/90 border border-white/20 px-2.5 py-1 text-gold font-mono font-bold text-[10px] uppercase shadow-[2px_2px_0px_0px_#000000] flex items-center gap-1">
                        <span>Click to Play</span>
                        <ArrowRight size={12} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Crisp Champagne Gold New Year Marquee Divider */}
        <div className="absolute bottom-0 left-0 right-0 newyear-marquee-strip pointer-events-none" />
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 2 — STATS STRIP (Athena WSDC 2027 & Legacy)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-10 border-b-2 border-white/10 bg-[#120a1f] relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-center">
            <div className="snow-card p-4 border-2 border-white/10 bg-[#180e29] shadow-[3px_3px_0px_0px_#000000]">
              <p className="font-heading text-3xl sm:text-5xl font-black text-gold">
                WSDC
              </p>
              <p className="text-xs uppercase tracking-wider font-mono font-bold text-cream/70 mt-1">
                World Schools Format
              </p>
            </div>

            <div className="snow-card p-4 border-2 border-white/10 bg-[#180e29] shadow-[3px_3px_0px_0px_#000000]">
              <p className="font-heading text-3xl sm:text-5xl font-black text-cream">
                Online
              </p>
              <p className="text-xs uppercase tracking-wider font-mono font-bold text-cream/70 mt-1">
                Virtual Championship
              </p>
            </div>

            <div className="snow-card p-4 border-2 border-white/10 bg-[#180e29] shadow-[3px_3px_0px_0px_#000000]">
              <p className="font-heading text-3xl sm:text-5xl font-black text-gold">
                100%
              </p>
              <p className="text-xs uppercase tracking-wider font-mono font-bold text-cream/70 mt-1">
                NGO Remittance
              </p>
            </div>

            <div className="snow-card p-4 border-2 border-white/10 bg-[#180e29] shadow-[3px_3px_0px_0px_#000000]">
              <p className="font-heading text-3xl sm:text-5xl font-black text-cream">
                Jan 2027
              </p>
              <p className="text-xs uppercase tracking-wider font-mono font-bold text-cream/70 mt-1">
                Registrations Open Soon
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 3 — ATHENA WSDC 2027 SPOTLIGHT (Replaces Summit Committees)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="wsdc" className="py-20 lg:py-24 bg-[#0b0714] relative border-b-2 border-white/10 neo-grid-bg">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12 space-y-3">
            <div className="inline-block transform -rotate-1">
              <div className="px-5 py-2 bg-gold border-2 border-black text-[#0b0714] font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[3px_3px_0px_0px_#000000]">
                <Calendar size={14} />
                <span>Next Chapter • January 2027</span>
              </div>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-cream">
              Athena <span className="text-gold">WSDC 2027</span>
            </h2>

            <p className="text-sm sm:text-base text-cream/70 max-w-2xl mx-auto font-normal">
              Following the success of Athena Summit 2026, Project Athena steps into the World Schools Debating Championship arena — completely online and open to debaters ready to hold the floor.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wsdcHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="snow-card bg-[#140b24] border-2 border-white/15 hover:border-gold/70 p-6 shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] hover:-translate-y-1 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-purple-dark text-gold text-[10px] font-mono font-bold uppercase tracking-wider border border-gold/30">
                        {item.tag}
                      </span>
                      <div className="h-9 w-9 bg-[#0b0714] border border-white/20 flex items-center justify-center text-gold group-hover:border-gold transition-colors">
                        <Icon size={17} />
                      </div>
                    </div>

                    <h3 className="text-xl font-extrabold text-cream group-hover:text-gold transition-colors uppercase tracking-tight">
                      {item.title}
                    </h3>

                    <p className="text-xs text-cream/70 leading-relaxed font-sans">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/10 text-[10px] font-mono uppercase tracking-widest text-gold/80 font-bold">
                    Phase {item.number} • WSDC 2027
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link href="/events/athena-wsdc">
              <Button size="md" className="shadow-[4px_4px_0px_0px_#000000] text-xs font-extrabold uppercase px-8 py-3.5">
                <span>View Athena WSDC 2027 Details</span>
                <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 3B — THE ATHENA REVIEW SPOTLIGHT (Feature of the Week)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <HomeReviewSpotlight />

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 4 — STORIES OF IMPACT (Project Athena Legacy)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-20 lg:py-24 bg-[#120a1f] relative overflow-hidden border-b-2 border-white/10">
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <Image
            src="/girl-illustration.png"
            alt=""
            fill
            className="object-cover object-[70%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#120a1f] via-[#120a1f]/90 50% to-[#120a1f]/50" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-block transform -rotate-1">
                <div className="px-6 py-2.5 bg-gold border-2 border-black text-[#0b0714] font-black text-xs sm:text-sm uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000]">
                  Stories of Impact
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs uppercase font-mono tracking-[0.2em] text-gold font-bold block">
                  {IMPACT_SLIDES[currentSlide].tag}
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-cream leading-tight">
                  {IMPACT_SLIDES[currentSlide].title}
                </h2>
                <p className="text-base text-cream/75 leading-relaxed font-normal max-w-xl">
                  {IMPACT_SLIDES[currentSlide].desc}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {IMPACT_SLIDES[currentSlide].badges.map((b) => (
                  <div
                    key={b}
                    className="px-3 py-1.5 bg-[#140b24] border border-white/20 text-cream/80 text-xs font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_#000000]"
                  >
                    {b}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/donate">
                  <Button size="md" className="shadow-[3px_3px_0px_0px_#000000] text-xs font-bold uppercase">
                    <span>Support The Fundraiser</span>
                    <ArrowRight size={14} />
                  </Button>
                </Link>
                <span className="text-xs text-cream/60 font-mono font-bold uppercase bg-white/5 px-3 py-2 border border-white/10">
                  100% Direct Remittance
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 text-center lg:text-right space-y-3">
              <div className="snow-card p-8 border-2 border-white/20 bg-[#0b0714] shadow-[6px_6px_0px_0px_#000000] inline-block w-full">
                <div className="text-7xl sm:text-8xl lg:text-[7.5rem] font-black text-gold font-heading leading-none drop-shadow-lg">
                  {IMPACT_SLIDES[currentSlide].stat}
                </div>
                <div className="text-base sm:text-lg font-bold text-cream uppercase tracking-wider font-sans mt-2">
                  {IMPACT_SLIDES[currentSlide].statLabel}
                </div>
                <div className="text-xs text-cream/50 font-mono mt-1">
                  Verified Local NGO Beneficiary Chapters
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10">
            <div className="relative h-2.5 bg-[#0b0714] border border-white/20 mb-3">
              <div
                className="absolute top-0 bottom-0 bg-gold transition-all duration-200"
                style={{
                  left: `${(currentSlide / IMPACT_SLIDES.length) * 100}%`,
                  width: `${100 / IMPACT_SLIDES.length}%`,
                }}
              />
              <div className="absolute inset-0 flex">
                {IMPACT_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className="flex-1 h-full cursor-pointer"
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center text-xs font-mono font-bold text-cream/60 uppercase tracking-wider">
              <span>
                {currentSlide + 1} / {IMPACT_SLIDES.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentSlide((prev) =>
                      prev === 0 ? IMPACT_SLIDES.length - 1 : prev - 1
                    )
                  }
                  className="px-2.5 py-1 bg-[#140b24] border border-white/20 hover:border-gold hover:text-gold transition-colors cursor-pointer"
                >
                  PREV
                </button>
                <button
                  onClick={() =>
                    setCurrentSlide((prev) =>
                      prev === IMPACT_SLIDES.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="px-2.5 py-1 bg-[#140b24] border border-white/20 hover:border-gold hover:text-gold transition-colors cursor-pointer"
                >
                  NEXT
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 5 — PILLARS OF EXCELLENCE
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-20 lg:py-24 bg-[#0b0714] relative border-b-2 border-white/10 neo-grid-bg">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-14 space-y-3">
            <div className="inline-block transform -rotate-1">
              <div className="px-5 py-2 bg-gold border-2 border-black text-[#0b0714] font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000]">
                Pillars of Excellence
              </div>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-cream">
              Built For <span className="text-gold">Real Debate &amp; Leadership</span>
            </h2>

            <p className="text-sm sm:text-base text-cream/70 max-w-xl mx-auto font-normal">
              Structured formats, transparent adjudication, and a growing community of student debaters carrying the Project Athena legacy forward.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="snow-card bg-[#140b24] border-2 border-white/15 hover:border-gold/60 p-6 shadow-[4px_4px_0px_0px_#000000] hover:shadow-[6px_6px_0px_0px_#000000] hover:-translate-y-1 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="px-2.5 py-1 bg-gold text-[#0b0714] border border-black font-black text-xs shadow-[1px_1px_0px_0px_#000]">
                      {item.number}
                    </span>
                    <div className="h-9 w-9 bg-purple-dark border border-white/20 flex items-center justify-center text-gold group-hover:border-gold transition-all">
                      <item.icon size={18} />
                    </div>
                  </div>

                  <h3 className="text-lg font-extrabold text-cream group-hover:text-gold transition-colors uppercase tracking-tight mb-2">
                    {item.title}
                  </h3>

                  <p className="text-xs text-cream/65 leading-relaxed font-sans font-light">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 6 — SPONSORSHIP & BRAND PARTNERSHIPS
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <HomeSponsorSection />

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 7 — EDITORIAL MOTTO
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-16 bg-[#120a1f] border-b-2 border-white/10 relative">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-3">
          <Quote size={32} className="mx-auto text-gold/80" />
          <blockquote className="font-heading text-xl sm:text-2xl text-cream font-bold italic leading-relaxed">
            &ldquo;When young people learn to articulate, negotiate, and listen, diplomacy leaves the textbook and becomes action.&rdquo;
          </blockquote>
          <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-cream/50">
            Project Athena • Carrying The Legacy Forward
          </p>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          SECTION 8 — GRAND CTA FINALE (Athena WSDC 2027)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-20 lg:py-24 bg-[#0b0714] relative neo-grid-bg">
        <div className="max-w-4xl mx-auto px-6">
          <div className="snow-card bg-[#140b24] border-2 border-gold/50 p-8 sm:p-14 text-center shadow-[6px_6px_0px_0px_#000000] relative overflow-hidden">
            <div className="relative z-10 space-y-5 max-w-xl mx-auto">
              <div className="inline-block transform -rotate-1">
                <span className="px-4 py-1.5 bg-gold border border-black text-[#0b0714] font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
                  World Schools Championship
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-cream leading-tight">
                Athena WSDC 2027 <br />
                <span className="text-gold">Prove it in January.</span>
              </h2>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#0b0714] border border-gold/40 text-xs font-mono text-cream/90 shadow-[2px_2px_0px_0px_#000]">
                <Globe size={13} className="text-gold shrink-0" />
                <span>100% Online Championship • World Schools Format • Registrations Open Soon</span>
              </div>

              <p className="text-cream/70 text-sm font-normal max-w-md mx-auto pt-1">
                Ready to take the floor? Explore the format and stay tuned for registration opening announcements.
              </p>

              <div className="pt-2">
                <Link href="/events/athena-wsdc">
                  <button className="px-9 py-4 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_#000000] hover:bg-gold-light hover:shadow-[6px_6px_0px_0px_#000000] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center gap-2 cursor-pointer">
                    <span>Explore Athena WSDC 2027</span>
                    <ArrowRight size={16} />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

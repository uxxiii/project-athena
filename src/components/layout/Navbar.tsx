"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  Globe,
  Calendar,
  Trophy,
  Award,
  Users,
  Handshake,
  Info,
  Mail,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface DropdownItem {
  href: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  badge?: string;
}

const EVENTS_ITEMS: DropdownItem[] = [
  {
    href: "/events/athena-wsdc",
    label: "Athena WSDC 2027",
    desc: "Online World Schools Championship • Jan 2027",
    icon: Globe,
    badge: "Upcoming",
  },
  {
    href: "/events/athena-masterclass",
    label: "Athena Masterclass",
    desc: "DAI × Athena • 17–20 Dec 4-Day Intensive (Closed)",
    icon: Award,
  },
  {
    href: "/events",
    label: "All Events & Archive",
    desc: "Masterclass, WSDC, Summit 2026 & Picnic",
    icon: Calendar,
  },
  {
    href: "/scorecard",
    label: "Summit Scorecard",
    desc: "Official Athena Summit 2026 overall standings",
    icon: Trophy,
    badge: "Live",
  },
  {
    href: "/certificates",
    label: "Certificates & Verify",
    desc: "Claim via Email OTP & verify credentials",
    icon: Award,
  },
];

const COMMUNITY_ITEMS: DropdownItem[] = [
  {
    href: "/about",
    label: "About Athena",
    desc: "Our mission, story & student-led vision",
    icon: Info,
  },
  {
    href: "/teams",
    label: "Secretariat & Teams",
    desc: "Meet the leaders behind Project Athena",
    icon: Users,
  },
  {
    href: "/sponsors",
    label: "Sponsors & Partners",
    desc: "Institutions & brands backing our vision",
    icon: Handshake,
  },
  {
    href: "/contact",
    label: "Contact Us",
    desc: "Reach the Secretariat for queries & collabs",
    icon: Mail,
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"events" | "community" | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isEventsActive =
    pathname?.startsWith("/events") ||
    pathname?.startsWith("/scorecard") ||
    pathname?.startsWith("/certificates") ||
    pathname?.startsWith("/verify");

  const isCommunityActive =
    pathname === "/about" ||
    pathname === "/teams" ||
    pathname === "/sponsors" ||
    pathname === "/contact";

  const isReviewActive = pathname?.startsWith("/review");
  const isDonateActive = pathname === "/donate";

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-2 sm:top-3 left-0 right-0 z-50 px-3 sm:px-6 transition-all duration-300 pointer-events-none"
    >
      <div
        ref={navRef}
        className="mx-auto max-w-7xl border-2 border-white/20 bg-[#120a1f]/95 backdrop-blur-xl shadow-[4px_4px_0px_0px_#000000] transition-all duration-200 pointer-events-auto"
      >
        <nav className="flex items-center justify-between h-16 sm:h-20 px-4 sm:px-6">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative flex items-center justify-center">
              {/* 3D Metallic Gold New Year Starlight Crest on Logo */}
              <svg
                viewBox="0 0 32 32"
                className="w-5 h-5 absolute -top-2.5 -right-2.5 z-10 pointer-events-none newyear-3d-spin drop-shadow-[0_0_8px_rgba(250,204,21,0.85)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="navStar3d" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="50%" stopColor="#dfd3b8" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                </defs>
                <polygon points="16,2 19.5,12.5 30,16 19.5,19.5 16,30 12.5,19.5 2,16 12.5,12.5" fill="url(#navStar3d)" />
              </svg>
              <Image
                src="/logo.png"
                alt="Project Athena"
                width={40}
                height={40}
                className="rounded-none border-2 border-gold/60 bg-[#dfd3b8] shadow-[2px_2px_0px_0px_#000000] group-hover:scale-105 transition-transform duration-200"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-cream group-hover:text-gold transition-colors font-sans uppercase">
                Project <span className="text-gold">Athena</span>
              </span>
              <span className="text-[9px] tracking-[0.2em] text-cream/50 uppercase font-mono font-bold -mt-0.5">
                Diplomacy For All
              </span>
            </div>
          </Link>

          {/* Streamlined Desktop Nav (4 Clean Groups) */}
          <div className="hidden lg:flex items-center space-x-1.5">
            {/* 1. Events & Programs Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("events")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "events" ? null : "events")}
                className={cn(
                  "px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-150 flex items-center gap-1.5 border-2 cursor-pointer",
                  isEventsActive
                    ? "bg-gold text-[#0b0714] border-black shadow-[2px_2px_0px_0px_#000000]"
                    : "text-cream/85 border-transparent hover:border-white/25 hover:bg-white/5 hover:text-white"
                )}
              >
                <span>Events &amp; Portal</span>
                <ChevronDown
                  size={13}
                  className={cn("transition-transform", openMenu === "events" && "rotate-180")}
                />
              </button>

              {openMenu === "events" && (
                <div className="absolute left-0 top-full pt-2 w-80 z-50">
                  <div className="bg-[#140b24] border-2 border-gold/60 shadow-[6px_6px_0px_0px_#000000] p-2 space-y-1">
                    {EVENTS_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className={cn(
                            "flex items-start gap-3 p-2.5 border transition-all",
                            active
                              ? "bg-gold/15 border-gold text-cream"
                              : "border-transparent hover:bg-white/5 hover:border-white/15 text-cream/85"
                          )}
                        >
                          <div className="h-8 w-8 bg-[#0b0714] border border-gold/40 text-gold flex items-center justify-center shrink-0 mt-0.5">
                            <Icon size={15} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold uppercase tracking-wide text-cream">
                                {item.label}
                              </span>
                              {item.badge && (
                                <span className="px-1.5 py-0.5 text-[9px] font-mono font-black uppercase bg-gold text-[#0b0714] border border-black">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-cream/55 block mt-0.5 leading-snug">
                              {item.desc}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 2. The Athena Review (Direct Top-Level Link) */}
            <Link
              href="/review"
              aria-current={isReviewActive ? "page" : undefined}
              className={cn(
                "px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-150 flex items-center gap-1.5 border-2",
                isReviewActive
                  ? "bg-gold text-[#0b0714] border-black shadow-[2px_2px_0px_0px_#000000]"
                  : "text-cream/85 border-transparent hover:border-white/25 hover:bg-white/5 hover:text-white"
              )}
            >
              <span>The Review</span>
              <span
                className={cn(
                  "text-[9px] font-mono uppercase px-1.5 py-0.5 font-black border",
                  isReviewActive
                    ? "bg-purple-deep text-gold border-black"
                    : "bg-gold text-[#0b0714] border-black"
                )}
              >
                New
              </span>
            </Link>

            {/* 3. Fundraiser (Direct Top-Level Link) */}
            <Link
              href="/donate"
              aria-current={isDonateActive ? "page" : undefined}
              className={cn(
                "px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-150 flex items-center gap-1.5 border-2",
                isDonateActive
                  ? "bg-gold text-[#0b0714] border-black shadow-[2px_2px_0px_0px_#000000]"
                  : "text-cream/85 border-transparent hover:border-white/25 hover:bg-white/5 hover:text-white"
              )}
            >
              <span>Fundraiser</span>
            </Link>

            {/* 4. Community Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu("community")}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "community" ? null : "community")}
                className={cn(
                  "px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-150 flex items-center gap-1.5 border-2 cursor-pointer",
                  isCommunityActive
                    ? "bg-gold text-[#0b0714] border-black shadow-[2px_2px_0px_0px_#000000]"
                    : "text-cream/85 border-transparent hover:border-white/25 hover:bg-white/5 hover:text-white"
                )}
              >
                <span>Community</span>
                <ChevronDown
                  size={13}
                  className={cn("transition-transform", openMenu === "community" && "rotate-180")}
                />
              </button>

              {openMenu === "community" && (
                <div className="absolute right-0 top-full pt-2 w-72 z-50">
                  <div className="bg-[#140b24] border-2 border-gold/60 shadow-[6px_6px_0px_0px_#000000] p-2 space-y-1">
                    {COMMUNITY_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className={cn(
                            "flex items-start gap-3 p-2.5 border transition-all",
                            active
                              ? "bg-gold/15 border-gold text-cream"
                              : "border-transparent hover:bg-white/5 hover:border-white/15 text-cream/85"
                          )}
                        >
                          <div className="h-8 w-8 bg-[#0b0714] border border-gold/40 text-gold flex items-center justify-center shrink-0 mt-0.5">
                            <Icon size={15} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-extrabold uppercase tracking-wide text-cream block">
                              {item.label}
                            </span>
                            <span className="text-[11px] text-cream/55 block mt-0.5 leading-snug">
                              {item.desc}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary CTA & Mobile Trigger */}
          <div className="flex items-center space-x-3 shrink-0">
            <Link href="/events/athena-wsdc" className="hidden sm:inline-flex">
              <Button
                size="sm"
                className="font-extrabold text-xs uppercase px-4 sm:px-5 py-2 shadow-[3px_3px_0px_0px_#000000] hover:shadow-[5px_5px_0px_0px_#000000] flex items-center gap-1.5"
              >
                <span>WSDC 2027</span>
                <ArrowRight size={14} />
              </Button>
            </Link>

            <button
              className="lg:hidden flex items-center gap-2 px-3 py-2 text-cream hover:text-white bg-purple-dark border-2 border-white/20 shadow-[2px_2px_0px_0px_#000000] transition-all cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              <span className="font-bold text-xs uppercase font-mono">Menu</span>
            </button>
          </div>
        </nav>
        <div className="newyear-gold-line w-full" />

        {/* Grouped Mobile Drawer */}
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="lg:hidden border-t-2 border-white/15 bg-[#120a1f] px-4 py-4 max-h-[80vh] overflow-y-auto space-y-4"
          >
            {/* Events & Portal Group */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold px-1 block">
                Events &amp; Portal
              </span>
              {EVENTS_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border flex items-center justify-between",
                    pathname === item.href
                      ? "bg-gold text-[#0b0714] border-black"
                      : "text-cream/85 border-white/10 bg-[#0b0714]"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {item.label}
                    {item.badge && (
                      <span className="text-[9px] font-mono bg-gold text-[#0b0714] px-1.5 py-0.5 border border-black font-black">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <ArrowRight size={13} />
                </Link>
              ))}
            </div>

            {/* Editorial & Mission Group */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold px-1 block">
                Editorial &amp; Impact
              </span>
              <Link
                href="/review"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border flex items-center justify-between",
                  isReviewActive
                    ? "bg-gold text-[#0b0714] border-black"
                    : "text-cream/85 border-white/10 bg-[#0b0714]"
                )}
              >
                <span className="flex items-center gap-2">
                  The Athena Review
                  <span className="text-[9px] font-mono bg-gold text-[#0b0714] px-1.5 py-0.5 border border-black font-black">
                    New
                  </span>
                </span>
                <ArrowRight size={13} />
              </Link>
              <Link
                href="/donate"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border flex items-center justify-between",
                  isDonateActive
                    ? "bg-gold text-[#0b0714] border-black"
                    : "text-cream/85 border-white/10 bg-[#0b0714]"
                )}
              >
                <span>Fundraiser</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            {/* Community Group */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold px-1 block">
                Community
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {COMMUNITY_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "px-3 py-2 text-[11px] font-bold uppercase tracking-wider border text-center",
                      pathname === item.href
                        ? "bg-gold text-[#0b0714] border-black"
                        : "text-cream/80 border-white/10 bg-[#0b0714]"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.header>
  );
}

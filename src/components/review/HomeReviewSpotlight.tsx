"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Feather, Award, ArrowRight, Clock } from "lucide-react";

interface FeaturedPiece {
  slug: string;
  title: string;
  authorName: string;
  institution: string;
  topic: string;
  contentType: string;
  excerpt: string;
  readingTimeMinutes: number;
}

export function HomeReviewSpotlight() {
  const [featured, setFeatured] = useState<FeaturedPiece | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch("/api/review", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!ignore && data?.featured) {
          setFeatured(data.featured);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section className="py-16 lg:py-20 bg-[#120a1f] border-b-2 border-white/10 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="snow-card bg-[#140b24] border-2 border-gold/50 p-7 sm:p-10 shadow-[6px_6px_0px_0px_#000000]">
          {featured ? (
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold text-[#0b0714] border-2 border-black font-mono text-[11px] font-black uppercase shadow-[2px_2px_0px_0px_#000]">
                    <Award size={13} /> Athena Feature of the Week
                  </span>
                  <span className="px-2.5 py-1 bg-[#0b0714] border border-gold/40 text-gold font-mono text-[11px] font-bold uppercase">
                    {featured.topic}
                  </span>
                </div>

                <h2 className="font-heading text-2xl sm:text-4xl font-black text-cream leading-tight">
                  {featured.title}
                </h2>

                <p className="font-serif text-base sm:text-lg text-cream/80 leading-relaxed line-clamp-3">
                  {featured.excerpt}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-cream/65">
                  <span>
                    By <strong className="text-cream">{featured.authorName}</strong> ({featured.institution})
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Clock size={12} /> {featured.readingTimeMinutes} min read
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3">
                <Link
                  href={`/review/${featured.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-xs uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all"
                >
                  <span>Read Featured Piece</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/review/submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold font-mono font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <Feather size={14} /> Submit Your Perspective
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-gold text-[#0b0714] border-2 border-black font-mono text-[11px] font-black uppercase shadow-[2px_2px_0px_0px_#000]">
                  <Feather size={13} /> The Athena Review • Open Platform
                </div>
                <h2 className="font-heading text-2xl sm:text-4xl font-black uppercase text-cream leading-tight">
                  Have an idea worth debating?{" "}
                  <span className="text-gold">Get Featured for a Week.</span>
                </h2>
                <p className="text-sm text-cream/75 leading-relaxed">
                  Submit original essays, opinions, stories, reflections, or unconventional arguments. Each week, our editorial board selects the <strong className="text-gold">Athena Feature of the Week</strong> for a 7-day spotlight on Project Athena.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <Link
                  href="/review/submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-xs uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all"
                >
                  <span>Submit Your Piece</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/review"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold font-mono font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Explore The Review
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

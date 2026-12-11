"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Feather,
  ArrowRight,
  Clock,
  BookOpen,
  Award,
  MessageSquare,
  Globe,
  Scale,
  TrendingUp,
  Landmark,
  Cpu,
  PenTool,
  Flame,
  Calendar,
} from "lucide-react";
import { REVIEW_TOPICS } from "@/lib/review-storage";

interface PublicArticle {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  institution: string;
  authorBio: string;
  topic: string;
  contentType: string;
  excerpt: string;
  wordCount: number;
  readingTimeMinutes: number;
  status: "published" | "featured";
  featuredAt?: string;
  featuredUntil?: string;
  publishedAt?: string;
  createdAt: string;
}

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Open Submissions",
    desc: "Submit original pieces of writing — opinion articles, argumentative essays, personal reflections, short stories, research articles, and thought-provoking ideas.",
  },
  {
    step: "02",
    title: "Editorial Selection",
    desc: "The Athena editorial team reviews every piece based on originality, clarity, creativity, strength of argument, and overall quality of expression.",
  },
  {
    step: "03",
    title: "Feature of the Week",
    desc: "The most compelling submission is selected as the official Athena Feature of the Week.",
  },
  {
    step: "04",
    title: "7-Day Website Spotlight",
    desc: "The selected piece is published on the official Project Athena website and receives a dedicated spotlight for seven full days.",
  },
  {
    step: "05",
    title: "Community Recognition",
    desc: "Selected contributors receive official recognition from Project Athena and have their perspective showcased across our wider student community.",
  },
];

const TOPIC_CARDS = [
  { icon: Globe, label: "Politics, governance and international relations." },
  { icon: Scale, label: "Philosophy, ethics and social questions." },
  { icon: TrendingUp, label: "Economics, business and public policy." },
  { icon: Landmark, label: "History, culture and literature." },
  { icon: Cpu, label: "Science, technology and innovation." },
  { icon: PenTool, label: "Personal experiences, reflections and creative writing." },
  { icon: Flame, label: "Unconventional ideas, unpopular opinions and arguments worth debating." },
];

export default function AthenaReviewPage() {
  const [featured, setFeatured] = useState<PublicArticle | null>(null);
  const [published, setPublished] = useState<PublicArticle[]>([]);
  const [activeTopic, setActiveTopic] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    fetch("/api/review", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!ignore && data) {
          setFeatured(data.featured || null);
          setPublished(data.published || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const filteredArchive = useMemo(() => {
    return published.filter((a) => {
      if (activeTopic === "All") return true;
      return a.topic === activeTopic;
    });
  }, [published, activeTopic]);

  return (
    <div className="min-h-screen bg-[#0b0714] text-cream neo-grid-bg pt-28 pb-24">
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          1. HERO — THE ATHENA REVIEW MANIFESTO
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="px-4 sm:px-6 pb-16 border-b-2 border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="snow-card bg-[#140b24] border-2 border-gold/50 p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000000]">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gold text-[#0b0714] border-2 border-black font-mono text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
                <Feather size={13} /> The Athena Review
              </span>
              <span className="px-3 py-1 bg-[#0b0714] border border-white/20 text-cream/75 font-mono text-[11px] uppercase tracking-wider">
                Open Submissions Live
              </span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-cream leading-[1.05]">
              An open platform for{" "}
              <span className="text-gold">ideas, perspectives &amp; expression</span>{" "}
              by young minds.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-cream/80 max-w-3xl leading-relaxed">
              <strong className="text-gold">The Athena Review</strong> is an initiative by Project Athena inviting students and young individuals to submit their ideas, opinions, arguments, stories, essays, and reflections on subjects that matter to them. Meaningful conversations should not be limited to classrooms, competitions, or formal debating platforms — everyone has a perspective worth hearing.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/review/submit"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light hover:-translate-y-0.5 transition-all"
              >
                <span>Submit Your Piece</span>
                <ArrowRight size={16} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0b0714] text-cream border-2 border-white/20 hover:border-gold hover:text-gold font-bold text-sm uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] transition-colors"
              >
                <span>How It Works</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          2. FEATURE OF THE WEEK (7-DAY WEBSITE SPOTLIGHT)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="px-4 sm:px-6 py-16 border-b-2 border-white/10 bg-[#120a1f]">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-gold font-bold">
                7-Day Website Spotlight
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-black uppercase text-cream mt-1">
                Athena <span className="text-gold">Feature of the Week</span>
              </h2>
            </div>
            <Link
              href="/review/submit"
              className="text-xs font-mono font-bold uppercase text-gold hover:underline inline-flex items-center gap-1"
            >
              Pitch for next week <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="bg-[#140b24] border-2 border-white/15 p-10 text-center font-mono text-xs text-cream/50">
              Loading Feature of the Week...
            </div>
          ) : featured ? (
            <Link
              href={`/review/${featured.slug}`}
              className="snow-card block bg-[#140b24] border-2 border-gold p-7 sm:p-10 shadow-[8px_8px_0px_0px_#000] hover:-translate-y-1 transition-all group"
            >
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold text-[#0b0714] border border-black font-mono text-[11px] font-black uppercase">
                  <Award size={13} /> Feature of the Week
                </span>
                <span className="px-2.5 py-1 bg-[#0b0714] border border-gold/40 text-gold font-mono text-[11px] font-bold uppercase">
                  {featured.topic}
                </span>
                <span className="px-2.5 py-1 bg-[#0b0714] border border-white/15 text-cream/70 font-mono text-[11px]">
                  {featured.contentType}
                </span>
              </div>

              <h3 className="font-heading text-3xl sm:text-4xl font-black text-cream group-hover:text-gold transition-colors leading-tight">
                {featured.title}
              </h3>

              <p className="mt-4 font-serif text-lg sm:text-xl text-cream/80 leading-relaxed max-w-4xl">
                {featured.excerpt}
              </p>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-cream/70">
                  <span>
                    By <strong className="text-cream">{featured.authorName}</strong> ({featured.institution})
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Clock size={13} /> {featured.readingTimeMinutes} min read
                  </span>
                  <span className="inline-flex items-center gap-1 text-cream/50">
                    <Calendar size={13} /> {new Date(featured.featuredAt || featured.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-black uppercase text-gold group-hover:translate-x-1 transition-transform">
                  Read Full Piece <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ) : (
            <div className="snow-card bg-[#140b24] border-2 border-gold/40 p-8 sm:p-10 shadow-[6px_6px_0px_0px_#000] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold/15 border border-gold/40 text-gold font-mono text-[11px] font-bold uppercase">
                  Inaugural Issue Open
                </span>
                <h3 className="font-heading text-2xl sm:text-3xl font-black text-cream">
                  Be the First Athena Feature of the Week
                </h3>
                <p className="text-sm text-cream/70 leading-relaxed">
                  Submissions are officially open! The first piece selected by our editorial board will be published right here and spotlighted across Project Athena for seven days.
                </p>
              </div>
              <Link
                href="/review/submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-xs uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light shrink-0"
              >
                <span>Submit Now</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          3. PUBLISHED ARCHIVE (Shown whenever pieces are published)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {published.length > 0 && (
        <section className="px-4 sm:px-6 py-16 border-b-2 border-white/10">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-gold font-bold">
                  Published Reading Room
                </span>
                <h2 className="font-heading text-3xl sm:text-4xl font-black uppercase text-cream mt-1">
                  Explore <span className="text-gold">The Archive</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {["All", ...REVIEW_TOPICS].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setActiveTopic(topic)}
                    className={`px-3 py-1.5 text-[11px] font-mono font-bold uppercase border transition-colors cursor-pointer ${
                      activeTopic === topic
                        ? "bg-gold text-[#0b0714] border-black font-black"
                        : "bg-[#140b24] text-cream/70 border-white/15 hover:border-gold/50"
                    }`}
                  >
                    {topic === "All" ? "All Topics" : topic.split(",")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArchive.map((article) => (
                <Link
                  key={article.id}
                  href={`/review/${article.slug}`}
                  className="snow-card bg-[#140b24] border-2 border-white/15 hover:border-gold/60 p-6 shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase">
                      <span className="px-2 py-0.5 bg-purple-dark border border-gold/30 text-gold font-bold truncate">
                        {article.contentType}
                      </span>
                      <span className="text-cream/50 shrink-0">{article.readingTimeMinutes} min read</span>
                    </div>
                    <h3 className="font-heading text-xl font-extrabold text-cream group-hover:text-gold transition-colors leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-xs text-cream/70 leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cream/70 truncate pr-2">
                      {article.authorName}
                    </span>
                    <span className="text-gold font-bold shrink-0 inline-flex items-center gap-1">
                      Read <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          4. HOW IT WORKS (5 STEPS)
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section id="how-it-works" className="px-4 sm:px-6 py-16 border-b-2 border-white/10">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-gold font-bold">
              Editorial Process
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-black uppercase text-cream">
              How <span className="text-gold">It Works</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="snow-card bg-[#140b24] border-2 border-white/15 p-5 shadow-[4px_4px_0px_0px_#000] space-y-3"
              >
                <span className="inline-block px-2.5 py-1 bg-gold text-[#0b0714] border border-black font-mono text-xs font-black">
                  {item.step}
                </span>
                <h3 className="font-heading text-lg font-extrabold text-cream uppercase leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs text-cream/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          5. WHAT CAN YOU SUBMIT + OUR PHILOSOPHY
         ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="px-4 sm:px-6 py-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
          {/* What Can You Submit */}
          <div className="lg:col-span-7 bg-[#140b24] border-2 border-white/15 p-7 sm:p-9 shadow-[6px_6px_0px_0px_#000] space-y-5">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-gold font-bold">
                No Rigid Thematic Restrictions
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-black uppercase text-cream mt-1">
                What Can You Submit?
              </h2>
            </div>

            <div className="space-y-3">
              {TOPIC_CARDS.map((t) => {
                const Icon = t.icon;
                return (
                  <div
                    key={t.label}
                    className="flex items-start gap-3 p-3 bg-[#0b0714] border border-white/10"
                  >
                    <div className="h-8 w-8 bg-gold/15 border border-gold/40 text-gold flex items-center justify-center shrink-0">
                      <Icon size={15} />
                    </div>
                    <p className="text-sm text-cream/85 leading-relaxed pt-0.5">{t.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Our Philosophy */}
          <div className="lg:col-span-5 snow-card bg-[#140b24] border-2 border-gold/50 p-7 sm:p-9 shadow-[6px_6px_0px_0px_#000] space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold text-[#0b0714] border border-black font-mono text-xs font-black uppercase">
              <MessageSquare size={13} /> Our Philosophy
            </div>

            <h2 className="font-heading text-2xl sm:text-3xl font-black uppercase text-cream leading-tight">
              What matters is the <span className="text-gold">thought behind it.</span>
            </h2>

            <div className="space-y-4 text-sm text-cream/80 leading-relaxed">
              <p>
                We don&apos;t want this to become another writing competition where people submit essays simply to win something.
              </p>
              <p>
                We want to build an intellectual community where young people are encouraged to think independently, question established ideas, disagree constructively, and express themselves without unnecessary restrictions.
              </p>
              <p className="font-serif italic text-lg text-gold border-l-2 border-gold pl-4">
                &ldquo;An idea does not have to be popular to deserve consideration. An argument does not have to be conventional to be meaningful.&rdquo;
              </p>
            </div>

            <div className="pt-3">
              <Link
                href="/review/submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-xs uppercase tracking-wider shadow-[4px_4px_0px_0px_#000] hover:bg-gold-light transition-all"
              >
                <BookOpen size={15} />
                <span>Submit To The Athena Review →</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

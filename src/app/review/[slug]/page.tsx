import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Clock, Calendar, Feather } from "lucide-react";
import { readReviewStore } from "@/lib/review-storage";

export const dynamic = "force-dynamic";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params;
  const store = await readReviewStore();
  const article = store.submissions.find(
    (s) => s.slug === slug && (s.status === "featured" || s.status === "published")
  );
  if (!article) return { title: "Article Not Found | The Athena Review" };
  return {
    title: `${article.title} — ${article.authorName} | The Athena Review`,
    description: article.excerpt,
  };
}

export default async function ReviewArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const store = await readReviewStore();
  const article = store.submissions.find(
    (s) => s.slug === slug && (s.status === "featured" || s.status === "published")
  );

  if (!article) notFound();

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#0b0714] neo-grid-bg text-cream pt-28 pb-24 px-4 sm:px-6">
      <article className="max-w-3xl mx-auto space-y-8">
        <Link
          href="/review"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cream/60 hover:text-gold transition-colors"
        >
          <ArrowLeft size={14} /> Back to The Athena Review
        </Link>

        {/* Article Header */}
        <header className="snow-card bg-[#140b24] border-2 border-gold/50 p-7 sm:p-10 shadow-[8px_8px_0px_0px_#000] space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {article.status === "featured" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold text-[#0b0714] border border-black font-mono text-[11px] font-black uppercase">
                <Award size={13} /> Athena Feature of the Week
              </span>
            )}
            <span className="px-2.5 py-1 bg-[#0b0714] border border-gold/40 text-gold font-mono text-[11px] font-bold uppercase">
              {article.topic}
            </span>
            <span className="px-2.5 py-1 bg-[#0b0714] border border-white/15 text-cream/70 font-mono text-[11px]">
              {article.contentType}
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-black text-cream leading-[1.1]">
            {article.title}
          </h1>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <div>
              <span className="text-cream font-bold text-sm block">{article.authorName}</span>
              <span className="text-cream/60">{article.institution}</span>
            </div>

            <div className="flex items-center gap-4 text-cream/60">
              <span className="inline-flex items-center gap-1 text-gold">
                <Clock size={13} /> {article.readingTimeMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={13} />{" "}
                {new Date(article.publishedAt || article.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </header>

        {/* Long-Form Editorial Body */}
        <div className="bg-[#140b24] border-2 border-white/15 p-7 sm:p-12 shadow-[6px_6px_0px_0px_#000] space-y-6">
          {paragraphs.map((para, i) => (
            <p
              key={i}
              className={`font-serif text-lg sm:text-xl text-cream/90 leading-[1.85] whitespace-pre-line ${
                i === 0
                  ? "first-letter:text-5xl first-letter:font-bold first-letter:text-gold first-letter:mr-2 first-letter:float-left first-letter:leading-none"
                  : ""
              }`}
            >
              {para}
            </p>
          ))}
        </div>

        {/* Author Card & CTA */}
        <footer className="bg-[#140b24] border-2 border-gold/40 p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
              About The Contributor
            </span>
            <h2 className="font-heading text-xl font-black text-cream">{article.authorName}</h2>
            <p className="text-xs font-mono text-cream/65">{article.institution}</p>
            {article.authorBio && (
              <p className="text-xs text-cream/75 mt-1 max-w-md leading-relaxed">
                {article.authorBio}
              </p>
            )}
          </div>

          <Link
            href="/review/submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-gold text-[#0b0714] border-2 border-black font-extrabold text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:bg-gold-light shrink-0"
          >
            <Feather size={14} /> Submit Your Piece →
          </Link>
        </footer>
      </article>
    </div>
  );
}

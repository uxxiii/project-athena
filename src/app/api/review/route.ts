import { NextResponse } from "next/server";
import { ADMIN_MASTER_PASSWORD } from "@/lib/scorecard-storage";
import {
  readReviewStore,
  writeReviewStore,
  slugifyTitle,
  type ReviewSubmission,
  type ReviewStatus,
} from "@/lib/review-storage";

export const dynamic = "force-dynamic";

function sanitizePublicSubmission(s: ReviewSubmission) {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    authorName: s.authorName,
    institution: s.institution,
    authorBio: s.authorBio,
    topic: s.topic,
    contentType: s.contentType,
    excerpt: s.excerpt,
    content: s.content,
    wordCount: s.wordCount,
    readingTimeMinutes: s.readingTimeMinutes,
    status: s.status,
    featuredAt: s.featuredAt,
    featuredUntil: s.featuredUntil,
    publishedAt: s.publishedAt,
    createdAt: s.createdAt,
  };
}

async function sendReviewEmail(to: string, subject: string, html: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Project Athena <official@projectathena.site>";
  if (!apiKey) return { ok: true };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
    });
    return { ok: res.ok };
  } catch {
    return { ok: false };
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "public";
    const adminPassword = searchParams.get("adminPassword") || "";
    const slug = searchParams.get("slug") || "";

    const store = await readReviewStore();

    if (mode === "admin") {
      if (adminPassword !== ADMIN_MASTER_PASSWORD) {
        return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 });
      }
      return NextResponse.json({
        submissions: store.submissions,
        updatedAt: store.updatedAt,
      });
    }

    if (slug) {
      const found = store.submissions.find(
        (s) => s.slug === slug && (s.status === "featured" || s.status === "published")
      );
      if (!found) {
        return NextResponse.json({ error: "Article not found" }, { status: 404 });
      }
      return NextResponse.json({ article: sanitizePublicSubmission(found) });
    }

    const featured = store.submissions.find((s) => s.status === "featured") || null;
    const published = store.submissions
      .filter((s) => s.status === "published" || s.status === "featured")
      .sort(
        (a, b) =>
          new Date(b.publishedAt || b.createdAt).getTime() -
          new Date(a.publishedAt || a.createdAt).getTime()
      );

    return NextResponse.json({
      featured: featured ? sanitizePublicSubmission(featured) : null,
      published: published.map(sanitizePublicSubmission),
      updatedAt: store.updatedAt,
    });
  } catch (error) {
    console.error("GET /api/review error:", error);
    return NextResponse.json({ error: "Failed to load The Athena Review" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body as { action?: string };
    const store = await readReviewStore();
    const now = new Date().toISOString();

    // Admin Actions
    if (
      action === "set_featured" ||
      action === "set_status" ||
      action === "edit" ||
      action === "delete" ||
      action === "notify_author"
    ) {
      if (body.adminPassword !== ADMIN_MASTER_PASSWORD) {
        return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 });
      }

      const id = String(body.id || "");
      const target = store.submissions.find((s) => s.id === id);

      if (action === "delete") {
        store.submissions = store.submissions.filter((s) => s.id !== id);
        await writeReviewStore(store);
        return NextResponse.json({ success: true, submissions: store.submissions });
      }

      if (!target) {
        return NextResponse.json({ error: "Submission not found" }, { status: 404 });
      }

      if (action === "set_featured") {
        // Demote previous featured piece to published archive
        for (const s of store.submissions) {
          if (s.status === "featured" && s.id !== target.id) {
            s.status = "published";
          }
        }
        target.status = "featured";
        target.featuredAt = now;
        target.featuredUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        if (!target.publishedAt) target.publishedAt = now;
        target.updatedAt = now;
        await writeReviewStore(store);
        return NextResponse.json({ success: true, submission: target, submissions: store.submissions });
      }

      if (action === "set_status") {
        const nextStatus = body.status as ReviewStatus;
        if (!["pending", "published", "featured", "archived"].includes(nextStatus)) {
          return NextResponse.json({ error: "Invalid status" }, { status: 400 });
        }
        target.status = nextStatus;
        if (nextStatus === "published" && !target.publishedAt) {
          target.publishedAt = now;
        }
        target.updatedAt = now;
        await writeReviewStore(store);
        return NextResponse.json({ success: true, submission: target, submissions: store.submissions });
      }

      if (action === "edit") {
        if (typeof body.title === "string" && body.title.trim()) target.title = body.title.trim();
        if (typeof body.excerpt === "string") target.excerpt = body.excerpt.trim();
        if (typeof body.topic === "string" && body.topic.trim()) target.topic = body.topic.trim();
        if (typeof body.contentType === "string" && body.contentType.trim()) target.contentType = body.contentType.trim();
        if (typeof body.content === "string" && body.content.trim()) {
          target.content = body.content.trim();
          const words = target.content.split(/\s+/).filter(Boolean).length;
          target.wordCount = words;
          target.readingTimeMinutes = Math.max(1, Math.ceil(words / 200));
        }
        target.updatedAt = now;
        await writeReviewStore(store);
        return NextResponse.json({ success: true, submission: target, submissions: store.submissions });
      }

      if (action === "notify_author") {
        const isFeatured = target.status === "featured";
        const articleUrl = `https://projectathena.site/review/${target.slug}`;
        const subject = isFeatured
          ? `Congratulations! You're the Athena Feature of the Week — "${target.title}"`
          : `Published on The Athena Review — "${target.title}"`;
        const html = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0714; color: #f7f3ec; padding: 32px 16px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #140b24; border: 2px solid #dfd3b8; padding: 28px;">
    <p style="margin: 0 0 8px; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #dfd3b8; font-weight: 700;">
      The Athena Review • Editorial Recognition
    </p>
    <h1 style="margin: 0 0 14px; font-size: 24px; color: #f7f3ec;">
      ${isFeatured ? "Selected as Athena Feature of the Week!" : "Your Piece Is Now Published!"}
    </h1>
    <p style="margin: 0 0 14px; font-size: 14px; color: #dfd8cc; line-height: 1.65;">
      Hi <strong>${target.authorName}</strong>,<br /><br />
      We are thrilled to share that your submission, <strong>&ldquo;${target.title}&rdquo;</strong>, has been ${
          isFeatured
            ? "selected by the Project Athena Editorial Board as the <strong>Athena Feature of the Week</strong> and is now spotlighted on our official website for the next 7 days!"
            : "published in <strong>The Athena Review</strong> on the official Project Athena website!"
        }
    </p>
    <div style="margin: 22px 0; text-align: center;">
      <a href="${articleUrl}" style="display: inline-block; background-color: #dfd3b8; color: #0b0714; font-weight: 800; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; text-decoration: none; padding: 14px 26px; border: 2px solid #000000;">
        Read &amp; Share Your Piece →
      </a>
    </div>
    <p style="margin: 18px 0 0; font-size: 12px; color: #9c8f7e; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 12px;">
      Warm regards,<br /><strong style="color: #f7f3ec;">The Athena Review Editorial Board</strong> • Project Athena
    </p>
  </div>
</div>`.trim();

        const text = `Hi ${target.authorName},\n\nYour piece "${target.title}" has been ${
          isFeatured ? "selected as the Athena Feature of the Week (7-day website spotlight)" : "published on The Athena Review"
        }!\n\nRead and share it here: ${articleUrl}\n\nWarm regards,\nThe Athena Review Editorial Board`;

        const mailRes = await sendReviewEmail(target.authorEmail, subject, html, text);
        return NextResponse.json({ success: mailRes.ok });
      }
    }

    // Public Submission
    const {
      title,
      authorName,
      authorEmail,
      institution,
      authorBio,
      topic,
      contentType,
      content,
      externalDocUrl,
      originalityConfirmed,
    } = body;

    if (!title?.trim() || !authorName?.trim() || !authorEmail?.trim() || !topic?.trim() || !contentType?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Please complete all required fields including your writing." },
        { status: 400 }
      );
    }

    if (originalityConfirmed !== true) {
      return NextResponse.json(
        { error: "Please confirm that this submission is your original work." },
        { status: 400 }
      );
    }

    const cleanContent = String(content).trim();
    const words = cleanContent.split(/\s+/).filter(Boolean).length;
    if (words < 50) {
      return NextResponse.json(
        { error: "Please submit at least 50 words so our editorial board can properly review your piece." },
        { status: 400 }
      );
    }

    const plainExcerpt =
      cleanContent.replace(/\s+/g, " ").slice(0, 210).trim() +
      (cleanContent.length > 210 ? "..." : "");

    const submission: ReviewSubmission = {
      id: `REV-${String(store.submissions.length + 1).padStart(3, "0")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      slug: slugifyTitle(String(title)),
      title: String(title).trim(),
      authorName: String(authorName).trim(),
      authorEmail: String(authorEmail).trim().toLowerCase(),
      institution: String(institution || "").trim() || "Independent Contributor",
      authorBio: String(authorBio || "").trim(),
      topic: String(topic).trim(),
      contentType: String(contentType).trim(),
      excerpt: plainExcerpt,
      content: cleanContent,
      externalDocUrl: externalDocUrl ? String(externalDocUrl).trim() : undefined,
      wordCount: words,
      readingTimeMinutes: Math.max(1, Math.ceil(words / 200)),
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    store.submissions.unshift(submission);
    await writeReviewStore(store);

    // Send confirmation email (best-effort)
    sendReviewEmail(
      submission.authorEmail,
      `Submission Received — The Athena Review ("${submission.title}")`,
      `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#0b0714; color:#f7f3ec; padding:28px 16px;"><div style="max-width:560px; margin:0 auto; background:#140b24; border:2px solid #dfd3b8; padding:24px;"><p style="font-size:11px; letter-spacing:0.2em; text-transform:uppercase; color:#dfd3b8; font-weight:700; margin:0 0 8px;">The Athena Review • Submission Confirmed</p><h2 style="margin:0 0 12px;">Thank you, ${submission.authorName}!</h2><p style="font-size:14px; color:#dfd8cc; line-height:1.6;">We have received your ${submission.contentType.toLowerCase()} titled <strong>&ldquo;${submission.title}&rdquo;</strong> (${submission.wordCount} words) under <strong>${submission.topic}</strong>.</p><p style="font-size:13px; color:#b7ab9a; line-height:1.6;">Our editorial board reviews submissions based on originality, clarity, creativity, and strength of argument. If selected as the <strong>Athena Feature of the Week</strong> or for our published archive, we will notify you at this email.</p><p style="font-size:12px; color:#9c8f7e; margin-top:18px;">Reference ID: <strong style="color:#dfd3b8;">${submission.id}</strong><br/>Project Athena Editorial Board</p></div></div>`,
      `Thank you, ${submission.authorName}! We received your submission "${submission.title}" (${submission.id}) for The Athena Review. Our editorial board will review it and reach out if selected.`
    ).catch(() => {});

    return NextResponse.json({
      success: true,
      id: submission.id,
      slug: submission.slug,
    });
  } catch (error) {
    console.error("POST /api/review error:", error);
    return NextResponse.json({ error: "Failed to process submission" }, { status: 500 });
  }
}

import { promises as fs } from "fs";
import path from "path";
import { supabase, supabaseConfig } from "@/lib/supabase-client";

const DATA_DIR = path.join(process.cwd(), "data");
const REVIEW_FILE = path.join(DATA_DIR, "athena-review.json");
const REVIEW_ROW_ID = 999997;

export type ReviewStatus = "pending" | "published" | "featured" | "archived";

export const REVIEW_TOPICS = [
  "Politics, Governance & IR",
  "Philosophy, Ethics & Society",
  "Economics, Business & Public Policy",
  "History, Culture & Literature",
  "Science, Technology & Innovation",
  "Personal Reflections & Creative Writing",
  "Unconventional Ideas & Unpopular Opinions",
] as const;

export const REVIEW_CONTENT_TYPES = [
  "Opinion Article",
  "Argumentative Essay",
  "Personal Reflection",
  "Short Story / Creative Writing",
  "Research-Based Article",
  "Thought-Provoking Idea",
] as const;

export interface ReviewSubmission {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  authorEmail: string;
  institution: string;
  authorBio: string;
  topic: string;
  contentType: string;
  excerpt: string;
  content: string;
  externalDocUrl?: string;
  wordCount: number;
  readingTimeMinutes: number;
  status: ReviewStatus;
  featuredAt?: string;
  featuredUntil?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewStore {
  submissions: ReviewSubmission[];
  updatedAt: string;
}

function normalizeStore(raw: unknown): ReviewStore {
  if (!raw || typeof raw !== "object") {
    return { submissions: [], updatedAt: new Date().toISOString() };
  }
  const obj = raw as Partial<ReviewStore>;
  const submissions = Array.isArray(obj.submissions) ? obj.submissions : [];
  return {
    submissions,
    updatedAt: obj.updatedAt || new Date().toISOString(),
  };
}

async function readLocalStore(): Promise<ReviewStore | null> {
  try {
    const raw = await fs.readFile(REVIEW_FILE, "utf-8");
    return normalizeStore(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeLocalStore(store: ReviewStore): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(REVIEW_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem on Vercel serverless
  }
}

export async function readReviewStore(): Promise<ReviewStore> {
  if (supabaseConfig.enabled && supabase) {
    try {
      const client = supabase as unknown as {
        from: (table: string) => {
          select: (cols: string) => {
            eq: (col: string, val: unknown) => {
              single: () => Promise<{ data: Record<string, unknown> | null; error: unknown }>;
            };
          };
        };
      };

      const res = await client
        .from("registrations")
        .select("id, portfolio_preferences")
        .eq("id", REVIEW_ROW_ID)
        .single();

      if (!res.error && res.data && res.data.portfolio_preferences) {
        const parsed =
          typeof res.data.portfolio_preferences === "string"
            ? JSON.parse(res.data.portfolio_preferences)
            : res.data.portfolio_preferences;
        const store = normalizeStore(parsed);
        writeLocalStore(store).catch(() => {});
        return store;
      }
    } catch (err) {
      console.warn("Supabase review read fallback:", err);
    }
  }

  const local = await readLocalStore();
  return local ?? { submissions: [], updatedAt: new Date().toISOString() };
}

export async function writeReviewStore(store: ReviewStore): Promise<ReviewStore> {
  store.updatedAt = new Date().toISOString();
  await writeLocalStore(store);

  if (supabaseConfig.enabled && supabase) {
    try {
      const client = supabase as unknown as {
        from: (table: string) => {
          upsert: (
            rows: Array<Record<string, unknown>>,
            options: { onConflict: string; ignoreDuplicates: boolean }
          ) => Promise<{ error: unknown }>;
        };
      };

      const row: Record<string, unknown> = {
        id: REVIEW_ROW_ID,
        event_slug: "athena-review",
        name: "__ATHENA_REVIEW_STORE__",
        phone: "0000000000",
        email: "review@projectathena.site",
        class_year: "SYSTEM",
        institution: "Project Athena Editorial Board",
        committee_preferences: ["", "", ""],
        portfolio_preferences: store,
        mun_experience: "SYSTEM",
        reference: "SYSTEM",
        payment_screenshot: null,
        is_unsc_registration: false,
        unsc_delegate: null,
        unsc_delegate_portfolio_preferences: null,
        created_at: store.updatedAt,
        status: "rejected",
      };

      const { error } = await client
        .from("registrations")
        .upsert([row], { onConflict: "id", ignoreDuplicates: false });

      if (error) {
        console.error("Supabase review upsert error:", error);
      }
    } catch (err) {
      console.error("Supabase review write error:", err);
    }
  }

  return store;
}

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || "piece"}-${suffix}`;
}

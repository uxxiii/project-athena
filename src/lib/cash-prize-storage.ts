import { promises as fs } from "fs";
import path from "path";
import { supabase, supabaseConfig } from "@/lib/supabase-client";

const DATA_DIR = path.join(process.cwd(), "data");
const CASH_PRIZE_FILE = path.join(DATA_DIR, "cash-prize-claims.json");
const CASH_PRIZE_ROW_ID = 999998;

export interface CashPrizeClaim {
  id: string;
  name: string;
  className: string;
  section: string;
  phone: string;
  committee: string;
  upiId: string;
  upiQrImage: string;
  parentConsent: boolean;
  status: "pending" | "paid";
  paidAt?: string;
  createdAt: string;
}

export interface CashPrizeStore {
  claims: CashPrizeClaim[];
  updatedAt: string;
}

function normalizeStore(raw: unknown): CashPrizeStore {
  if (!raw || typeof raw !== "object") {
    return { claims: [], updatedAt: new Date().toISOString() };
  }
  const obj = raw as Partial<CashPrizeStore>;
  const claims = Array.isArray(obj.claims) ? obj.claims : [];
  return {
    claims,
    updatedAt: obj.updatedAt || new Date().toISOString(),
  };
}

async function readLocalStore(): Promise<CashPrizeStore | null> {
  try {
    const raw = await fs.readFile(CASH_PRIZE_FILE, "utf-8");
    return normalizeStore(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeLocalStore(store: CashPrizeStore): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CASH_PRIZE_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem on Vercel serverless
  }
}

export async function readCashPrizeStore(): Promise<CashPrizeStore> {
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
        .eq("id", CASH_PRIZE_ROW_ID)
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
      console.warn("Supabase cash prize read fallback:", err);
    }
  }

  const local = await readLocalStore();
  return local ?? { claims: [], updatedAt: new Date().toISOString() };
}

export async function writeCashPrizeStore(store: CashPrizeStore): Promise<CashPrizeStore> {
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
        id: CASH_PRIZE_ROW_ID,
        event_slug: "cash-prize-claims",
        name: "__CASH_PRIZE_CLAIMS_STATE__",
        phone: "0000000000",
        email: "cash-prize@projectathena.site",
        class_year: "SYSTEM",
        institution: "Project Athena Secretariat",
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
        console.error("Supabase cash prize upsert error:", error);
      }
    } catch (err) {
      console.error("Supabase cash prize write error:", err);
    }
  }

  return store;
}

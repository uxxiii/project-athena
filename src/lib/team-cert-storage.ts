import { promises as fs } from "fs";
import path from "path";
import { supabase, supabaseConfig } from "@/lib/supabase-client";

const DATA_DIR = path.join(process.cwd(), "data");
const TEAM_CERTS_FILE = path.join(DATA_DIR, "team-cert-emails.json");
const TEAM_CERTS_ROW_ID = 999996;

export interface TeamCertEntry {
  id: string;
  name: string;
  role: string;
  roleDetail?: string;
  email: string;
  phone?: string;
  createdAt: string;
}

export interface TeamCertStore {
  entries: TeamCertEntry[];
  updatedAt: string;
}

function normalizeStore(raw: unknown): TeamCertStore {
  if (!raw || typeof raw !== "object") {
    return { entries: [], updatedAt: new Date().toISOString() };
  }
  const obj = raw as Partial<TeamCertStore>;
  const entries = Array.isArray(obj.entries) ? obj.entries : [];
  return {
    entries,
    updatedAt: obj.updatedAt || new Date().toISOString(),
  };
}

async function readLocalStore(): Promise<TeamCertStore | null> {
  try {
    const raw = await fs.readFile(TEAM_CERTS_FILE, "utf-8");
    return normalizeStore(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeLocalStore(store: TeamCertStore): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(TEAM_CERTS_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem on serverless
  }
}

export async function readTeamCertStore(): Promise<TeamCertStore> {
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
        .eq("id", TEAM_CERTS_ROW_ID)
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
      console.warn("Supabase team-certs read fallback:", err);
    }
  }

  const local = await readLocalStore();
  return local ?? { entries: [], updatedAt: new Date().toISOString() };
}

export async function writeTeamCertStore(store: TeamCertStore): Promise<TeamCertStore> {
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
        id: TEAM_CERTS_ROW_ID,
        event_slug: "team-cert-emails",
        name: "__TEAM_CERT_EMAILS_STATE__",
        phone: "0000000000",
        email: "team-certs@projectathena.site",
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
        console.error("Supabase team-certs upsert error:", error);
      }
    } catch (err) {
      console.error("Supabase team-certs write error:", err);
    }
  }

  return store;
}

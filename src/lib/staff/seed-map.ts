import type { StaffRole } from "./types.ts";

const SECRETARIAT_TITLES = new Set([
  "founder",
  "president",
  "secretary general",
  "director general",
  "chief advisor",
  "advisor",
]);

export interface SeedMember {
  username: string;
  name: string;
  role: StaffRole;
  department: string;
  title: string;
}

export function mapTeamToStaff(team: Array<{ name: string; role: string }>): SeedMember[] {
  const used = new Map<string, number>();
  return team.map(({ name, role }) => {
    const base = (name.trim().split(/\s+/)[0] || "member").toLowerCase().replace(/[^a-z0-9]/g, "") || "member";
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    const username = n === 1 ? base : `${base}${n}`;
    const isSecretariat = SECRETARIAT_TITLES.has(role.trim().toLowerCase());
    const department = isSecretariat
      ? "Secretariat"
      : role.replace(/^USG\s+/i, "").replace(/^Head of\s+/i, "").trim() || "General";
    return {
      username,
      name: name.trim(),
      role: isSecretariat ? "secretariat" : "head",
      department,
      title: role.trim(),
    };
  });
}

// Seeds staff accounts for the Athena Summit 2026 team and prints one-time passcodes.
// Usage: npm run staff:seed   (requires the 20261218_staff_dashboard.sql migration)
import { existsSync } from "fs";
import { events } from "../src/data/events";
import { generatePasscode, hashPasscode } from "../src/lib/auth/crypto";
import { mapTeamToStaff } from "../src/lib/staff/seed-map";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

async function main() {
  const { createMember, getMemberByUsername } = await import("../src/lib/staff/db");
  const summit = events.find((e) => e.slug === "athena-summit");
  if (!summit) throw new Error("athena-summit event not found in src/data/events.ts");

  const seeds = mapTeamToStaff(summit.team.map((m) => ({ name: m.name, role: m.role })));
  const created: Array<{ name: string; username: string; passcode: string; role: string; department: string }> = [];

  for (const seed of seeds) {
    if (await getMemberByUsername(seed.username)) continue;
    const passcode = generatePasscode();
    await createMember({ ...seed, passcodeHash: hashPasscode(passcode) });
    created.push({ name: seed.name, username: seed.username, passcode, role: seed.role, department: seed.department });
  }

  console.log(`${created.length} created, ${seeds.length - created.length} already existed.\n`);
  if (created.length) {
    console.log("Share each passcode privately — they are not stored in readable form.\n");
    console.table(created);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

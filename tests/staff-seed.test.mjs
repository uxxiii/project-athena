import { test } from "node:test";
import assert from "node:assert/strict";
import { mapTeamToStaff } from "../src/lib/staff/seed-map.ts";

test("leadership and advisors map to secretariat", () => {
  const out = mapTeamToStaff([
    { name: "Aparna Sharma", role: "President" },
    { name: "Siddhant Gautam", role: "Chief Advisor" },
    { name: "Swara Sinha", role: "Advisor" },
  ]);
  assert.deepEqual(
    out.map((m) => [m.username, m.role, m.department, m.title]),
    [
      ["aparna", "secretariat", "Secretariat", "President"],
      ["siddhant", "secretariat", "Secretariat", "Chief Advisor"],
      ["swara", "secretariat", "Secretariat", "Advisor"],
    ]
  );
});

test("USGs and heads map to head with department from title", () => {
  const out = mapTeamToStaff([
    { name: "Mangalam", role: "USG Technology" },
    { name: "Jigyasa Singh", role: "USG Outreach & Sponsorship" },
    { name: "Syed Afnan Ahmad Salik", role: "Head of Campus Ambassadors" },
  ]);
  assert.deepEqual(
    out.map((m) => [m.username, m.role, m.department]),
    [
      ["mangalam", "head", "Technology"],
      ["jigyasa", "head", "Outreach & Sponsorship"],
      ["syed", "head", "Campus Ambassadors"],
    ]
  );
});

test("username collisions get a numeric suffix", () => {
  const out = mapTeamToStaff([
    { name: "Aarav Singh", role: "USG Finance" },
    { name: "Aarav Jha", role: "USG Logistics" },
  ]);
  assert.deepEqual(out.map((m) => m.username), ["aarav", "aarav2"]);
});

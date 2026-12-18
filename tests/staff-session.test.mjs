import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  STAFF_COOKIE,
  createStaffSessionCookie,
  resolveSessionWith,
} from "../src/lib/staff/session.ts";

beforeEach(() => {
  process.env.SESSION_SECRET = "staff-secret";
});

const member = {
  id: "m1",
  username: "aparna",
  name: "Aparna",
  role: "secretariat",
  department: "Secretariat",
  title: "President",
  active: true,
  createdAt: "2026-12-18T00:00:00Z",
  passcodeHash: "scrypt$aaaa$bbbb",
};

function req(cookie) {
  return new Request("http://localhost/api/staff/tasks", cookie ? { headers: { cookie } } : {});
}

test("resolves the member for a valid staff cookie", async () => {
  const pair = createStaffSessionCookie(member).split(";")[0];
  assert.ok(pair.startsWith(`${STAFF_COOKIE}=`));
  const got = await resolveSessionWith(req(pair), async (id) => (id === "m1" ? member : null));
  assert.equal(got?.id, "m1");
});

test("returns null for a deactivated member even with a valid cookie", async () => {
  const pair = createStaffSessionCookie(member).split(";")[0];
  const got = await resolveSessionWith(req(pair), async () => ({ ...member, active: false }));
  assert.equal(got, null);
});

test("returns null when the member no longer exists", async () => {
  const pair = createStaffSessionCookie(member).split(";")[0];
  assert.equal(await resolveSessionWith(req(pair), async () => null), null);
});

test("returns null without a cookie or with a forged one, without calling the loader", async () => {
  let calls = 0;
  const loader = async () => {
    calls++;
    return member;
  };
  assert.equal(await resolveSessionWith(req(), loader), null);
  assert.equal(await resolveSessionWith(req(`${STAFF_COOKIE}=x.y`), loader), null);
  assert.equal(calls, 0);
});

test("an admin cookie is not accepted as a staff session", async () => {
  const { createAdminCookie } = await import("../src/lib/auth/admin.ts");
  const adminPair = createAdminCookie().split(";")[0].replace("athena_admin", STAFF_COOKIE);
  assert.equal(await resolveSessionWith(req(adminPair), async () => member), null);
});

test("resetting the passcode revokes existing sessions", async () => {
  const pair = createStaffSessionCookie(member).split(";")[0];
  const afterReset = { ...member, passcodeHash: "scrypt$cccc$dddd" };
  assert.equal(await resolveSessionWith(req(pair), async () => afterReset), null);
});

test("resolved member never exposes the passcode hash", async () => {
  const pair = createStaffSessionCookie(member).split(";")[0];
  const got = await resolveSessionWith(req(pair), async () => member);
  assert.equal(got?.id, "m1");
  assert.equal("passcodeHash" in got, false);
});

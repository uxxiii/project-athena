import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_COOKIE,
  checkAdminPassword,
  createAdminCookie,
  isAdminRequest,
  readCookie,
} from "../src/lib/auth/admin.ts";

beforeEach(() => {
  process.env.ADMIN_PASSWORD = "correct horse";
  process.env.SESSION_SECRET = "s3cret";
});

function requestWithCookie(cookie) {
  return new Request("http://localhost/api/admin/x", cookie ? { headers: { cookie } } : {});
}

test("checkAdminPassword accepts only the env password", () => {
  assert.equal(checkAdminPassword("correct horse"), true);
  assert.equal(checkAdminPassword("wrong"), false);
  assert.equal(checkAdminPassword(""), false);
});

test("checkAdminPassword fails closed when ADMIN_PASSWORD is unset", () => {
  delete process.env.ADMIN_PASSWORD;
  assert.equal(checkAdminPassword(""), false);
  assert.equal(checkAdminPassword("undefined"), false);
});

test("isAdminRequest accepts a request carrying a fresh admin cookie", () => {
  const setCookie = createAdminCookie();
  assert.ok(setCookie.startsWith(`${ADMIN_COOKIE}=`));
  assert.match(setCookie, /HttpOnly/);
  const pair = setCookie.split(";")[0];
  assert.equal(isAdminRequest(requestWithCookie(`theme=dark; ${pair}`)), true);
});

test("isAdminRequest rejects missing, forged, or wrong-secret cookies", () => {
  assert.equal(isAdminRequest(requestWithCookie()), false);
  assert.equal(isAdminRequest(requestWithCookie(`${ADMIN_COOKIE}=abc.def`)), false);
  const pair = createAdminCookie().split(";")[0];
  process.env.SESSION_SECRET = "rotated";
  assert.equal(isAdminRequest(requestWithCookie(pair)), false);
});

test("isAdminRequest rejects when SESSION_SECRET is unset", () => {
  const pair = createAdminCookie().split(";")[0];
  delete process.env.SESSION_SECRET;
  assert.equal(isAdminRequest(requestWithCookie(pair)), false);
});

test("readCookie parses a cookie header", () => {
  assert.equal(readCookie("a=1; b=two%20words", "b"), "two words");
  assert.equal(readCookie(null, "b"), undefined);
});

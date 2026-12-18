import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hashPasscode,
  verifyPasscode,
  signToken,
  verifyToken,
  generatePasscode,
} from "../src/lib/auth/crypto.ts";

const SECRET = "test-secret-abc";

test("verifyPasscode accepts the original passcode", () => {
  const stored = hashPasscode("ABCD2345");
  assert.match(stored, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  assert.equal(verifyPasscode("ABCD2345", stored), true);
});

test("verifyPasscode rejects a wrong passcode", () => {
  const stored = hashPasscode("ABCD2345");
  assert.equal(verifyPasscode("ABCD2346", stored), false);
});

test("verifyPasscode returns false for a malformed stored hash", () => {
  assert.equal(verifyPasscode("x", "garbage"), false);
  assert.equal(verifyPasscode("x", "scrypt$zz$zz"), false);
});

test("signToken/verifyToken round-trips the payload", () => {
  const token = signToken({ sub: "u1", role: "head" }, SECRET, 60);
  const payload = verifyToken(token, SECRET);
  assert.equal(payload.sub, "u1");
  assert.equal(payload.role, "head");
});

test("verifyToken rejects a tampered token", () => {
  const token = signToken({ sub: "u1" }, SECRET, 60);
  const i = 5;
  const flipped = token.slice(0, i) + (token[i] === "A" ? "B" : "A") + token.slice(i + 1);
  assert.equal(verifyToken(flipped, SECRET), null);
  assert.equal(verifyToken(token, "other-secret"), null);
});

test("verifyToken rejects an expired token", () => {
  const token = signToken({ sub: "u1" }, SECRET, 10, 0);
  assert.equal(verifyToken(token, SECRET, 9_000)?.sub, "u1");
  assert.equal(verifyToken(token, SECRET, 11_000), null);
});

test("verifyToken returns null for missing or junk input", () => {
  assert.equal(verifyToken(undefined, SECRET), null);
  assert.equal(verifyToken("", SECRET), null);
  assert.equal(verifyToken("not.a.token.at.all", SECRET), null);
});

test("generatePasscode uses 8 unambiguous characters", () => {
  for (let i = 0; i < 50; i++) {
    assert.match(generatePasscode(), /^[A-HJKMNP-Z2-9]{8}$/);
  }
});

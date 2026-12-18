import { test } from "node:test";
import assert from "node:assert/strict";
import { createThrottle } from "../src/lib/auth/throttle.ts";

test("locks a key after max failures within the window", () => {
  const t = createThrottle(3, 1000);
  for (let i = 0; i < 3; i++) {
    assert.equal(t.isLocked("ip1", 0), false);
    t.fail("ip1", 0);
  }
  assert.equal(t.isLocked("ip1", 10), true);
  assert.equal(t.isLocked("ip2", 10), false);
});

test("unlocks after the window passes", () => {
  const t = createThrottle(2, 1000);
  t.fail("k", 0);
  t.fail("k", 0);
  assert.equal(t.isLocked("k", 999), true);
  assert.equal(t.isLocked("k", 1001), false);
});

test("success clears the failure count", () => {
  const t = createThrottle(2, 1000);
  t.fail("k", 0);
  t.reset("k");
  t.fail("k", 0);
  assert.equal(t.isLocked("k", 1), false);
});

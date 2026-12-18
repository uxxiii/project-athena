import { test } from "node:test";
import assert from "node:assert/strict";
import { initialEventSlug } from "../src/lib/staff/ui-helpers.ts";

test("new task defaults to the upcoming event", () => {
  assert.equal(initialEventSlug(null), "athena-wsdc");
});

test("existing General task (null event) stays General", () => {
  assert.equal(initialEventSlug({ eventSlug: null }), "");
});

test("existing task keeps its event", () => {
  assert.equal(initialEventSlug({ eventSlug: "athena-summit" }), "athena-summit");
});

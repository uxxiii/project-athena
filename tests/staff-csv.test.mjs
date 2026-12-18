import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv } from "../src/lib/staff/csv.ts";

test("toCsv writes header plus one line per row with CRLF", () => {
  const out = toCsv(["a", "b"], [
    [1, "x"],
    [2, "y"],
    [3, "z"],
  ]);
  assert.equal(out, "a,b\r\n1,x\r\n2,y\r\n3,z\r\n");
});

test("toCsv quotes commas, quotes and newlines", () => {
  const out = toCsv(["title"], [["Hello, world"], ['Say "hi"'], ["line1\nline2"]]);
  assert.equal(out, 'title\r\n"Hello, world"\r\n"Say ""hi"""\r\n"line1\nline2"\r\n');
});

test("toCsv renders null as empty", () => {
  assert.equal(toCsv(["a", "b"], [[null, "x"]]), "a,b\r\n,x\r\n");
});

test("toCsv neutralises spreadsheet formula injection", () => {
  assert.equal(toCsv(["a"], [["=HYPERLINK(1)"]]), "a\r\n'=HYPERLINK(1)\r\n");
});

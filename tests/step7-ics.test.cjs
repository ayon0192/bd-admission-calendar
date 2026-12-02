"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const js = fs.readFileSync(path.join(__dirname, "../assets/js/main-shell.js"), "utf8");

test("legacy ICS generator, per-event controls and bulk export are removed", () => {
  for (const token of [
    "ICS-LOGIC-START", "buildIcsEvent", "buildIcsCalendar", "downloadIcsFile",
    "icsButtonHtml", "data-ics-id", "data-ics-bulk", "data-offset"
  ]) assert.ok(!js.includes(token), "legacy ICS reference remains: " + token);
  assert.doesNotMatch(js, /\.ics\b/i);
});

test("profile reminder area no longer contains calendar-file or offset controls", () => {
  const start = js.indexOf("function remindersHtml(){");
  const end = js.indexOf("\nfunction dataHtml(){", start);
  assert.ok(start >= 0 && end > start);
  const html = js.slice(start, end);
  assert.match(html, /ব্যক্তিগত রিমাইন্ডার চালু নেই/);
  assert.doesNotMatch(html, /checkbox|data-offset|\.ics|data-ics-/i);
});

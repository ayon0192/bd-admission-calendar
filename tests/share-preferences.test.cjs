"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { TextEncoder, TextDecoder } = require("node:util");
const app = fs.readFileSync(path.join(__dirname, "../assets/js/main-shell.js"), "utf8");
const start = app.indexOf("/* ==== SHARE-STATE-START ==== */");
const end = app.indexOf("/* ==== SHARE-STATE-END ==== */", start);
assert.ok(start >= 0 && end > start, "share codec block must exist");
const source = app.slice(start, end + "/* ==== SHARE-STATE-END ==== */".length);
const S = vm.runInNewContext(source + ";({encodeShareToken,decodeShareToken,normalizeSharedPreferences})", {
  TextEncoder, TextDecoder,
  btoa: value => Buffer.from(value, "binary").toString("base64"),
  atob: value => Buffer.from(value, "base64").toString("binary")
});
const plain = value => JSON.parse(JSON.stringify(value));
const catalog = {
  groups: ["general_public_university", "engineering_university"],
  universities: ["DU", "RU"],
  cycles: ["DU-2026-27", "RU-2026-27"],
  units: ["DU-SCI-2026-27", "RU-A-2026-27"],
  eventTypes: ["application_deadline", "admission_test"],
  offsets: [10080, 4320, 1440, 180]
};
function snapshot() {
  return {
    version: 1, theme: "dark", onboarding: { done: true, step: 3 },
    targets: { groupIds: ["general_public_university"], universityIds: ["DU"], unitIds: ["DU-SCI-2026-27"], eventTypeIds: ["admission_test"] },
    calendar: {
      view: "month", onlyMyTargets: false, showPast: true, showTentative: true,
      search: "ঢাকা বিজ্ঞান", filters: { universityIds: ["DU"], unitIds: ["DU-SCI-2026-27"], eventTypeIds: ["admission_test"] }
    },
    reminders: {
      offsetsMinutes: [4320, 180],
      filters: { institutionGroupIds: ["general_public_university"], universityIds: ["DU"], cycleIds: ["DU-2026-27"], unitIds: ["DU-SCI-2026-27"], eventTypeIds: ["application_deadline"] }
    }
  };
}
test("share token round-trips Bengali preferences through URL-safe UTF-8 Base64", () => {
  const token = S.encodeShareToken(snapshot());
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(plain(S.decodeShareToken(token)), snapshot());
});
test("shared preferences keep supported settings and strip unknown or invalid IDs", () => {
  const raw = snapshot();
  raw.targets.universityIds.push("UNKNOWN");
  raw.calendar.filters.eventTypeIds.push("delete-everything");
  raw.reminders.filters.cycleIds.push("missing-cycle");
  raw.reminders.offsetsMinutes.push(999);
  raw.checklist = { "DU:all": { form: true } };
  raw.reminders.push = { enabled: true };
  const value = plain(S.normalizeSharedPreferences(raw, catalog));
  assert.deepEqual(value.targets.universityIds, ["DU"]);
  assert.deepEqual(value.calendar.filters.eventTypeIds, ["admission_test"]);
  assert.deepEqual(value.reminders.filters.cycleIds, ["DU-2026-27"]);
  assert.deepEqual(value.reminders.offsetsMinutes, [4320, 180]);
  assert.equal(Object.hasOwn(value, "checklist"), false);
  assert.equal(Object.hasOwn(value.reminders, "push"), false);
});
test("share validator handles bad versions, malformed payloads and oversized tokens safely", () => {
  assert.equal(S.normalizeSharedPreferences({ version: 9 }, catalog), null);
  assert.equal(S.decodeShareToken("not a token"), null);
  assert.equal(S.decodeShareToken("A".repeat(24001)), null);
  assert.equal(S.decodeShareToken("%%%"), null);
});
test("share link overwrites matching preferences but preserves local checklist and notification consent", () => {
  assert.match(app, /applySharedPreferencesFromUrl\(\)/);
  assert.match(app, /url\.searchParams\.get\("bdac-share"\)/);
  assert.match(app, /stored\.reminders\.filters=shared\.reminders\.filters/);
  assert.match(app, /history\.replaceState/);
  assert.match(app, /stored\.targets=shared\.targets/);
  assert.match(app, /stored\.reminders\.offsetsMinutes=shared\.reminders\.offsetsMinutes/);
  assert.match(app, /data-pf="share-settings"/);
  assert.match(app, /navigator\.share\(/);
  assert.doesNotMatch(app.slice(app.indexOf("function buildSharePreferences"), app.indexOf("function bindProfile")), /checklist|push\.enabled/);
});
test("calendar filters, visibility toggles and search are persisted and restored", () => {
  assert.match(app, /o\.calendar\.showPast=state\.showPast===true/);
  assert.match(app, /o\.calendar\.showTentative=state\.showTentative===true/);
  assert.match(app, /o\.calendar\.search=String\(state\.search/);
  assert.match(app, /showPast:pref\.showPast===true/);
  assert.match(app, /showTentative:pref\.showTentative===true/);
  assert.match(app, /search:typeof pref\.calendarSearch==="string"/);
});

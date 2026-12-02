const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "assets/js/main-shell.js"), "utf8");
const core = require(path.join(root, "assets/js/admission-core.js"));
const dataset = JSON.parse(fs.readFileSync(path.join(root, "data/admission-records.json"), "utf8"));

test("Me page exists and the reminder section has no ICS export or offset controls", () => {
  assert.ok(html.includes('id="page-profile"'));
  assert.ok(html.includes('data-page="profile"'));
  const start = app.indexOf("function remindersHtml(){");
  const end = app.indexOf("\nfunction dataHtml(){", start);
  assert.ok(start >= 0 && end > start);
  const reminder = app.slice(start, end);
  assert.match(reminder, /ব্যক্তিগত রিমাইন্ডার চালু নেই/);
  assert.doesNotMatch(reminder, /checkbox|data-offset|\.ics|data-ics-/i);
  assert.doesNotMatch(app, /data-ics-|icsButtonHtml|downloadIcsFile/);
});

test("empty reminder filters in the data layer still match eligible confirmed/announced non-range events", () => {
  const eligible = core.getReminderEventsForFilters(dataset, {});
  assert.ok(eligible.length > 0);
  for (const event of eligible) {
    assert.ok(["officially_confirmed", "authority_announced"].includes(event.verification.status));
    assert.ok(!event.dateRange);
  }
});

test("push notifications remain disabled by default and never request browser permission automatically", () => {
  assert.match(app, /push:\{enabled:false\}/);
  assert.doesNotMatch(app, /new Notification\(|Notification\.requestPermission\(/);
});

test("local preferences retain wizard and reset but expose no export/import controls", () => {
  assert.match(app, /bdac\.preferences\.v2/);
  assert.match(app, /migrateV1/);
  assert.match(app, /data-pf="wizard"/);
  assert.match(app, /data-pf="reset-ask"/);
  assert.match(app, /data-pf="reset-yes"/);
  assert.doesNotMatch(app, /data-pf="export"|data-pf="import"|downloadPrefs|importPrefs|importFile/);
});

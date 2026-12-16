const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "assets/js/main-shell.js"), "utf8");
const core = require(path.join(root, "assets/js/admission-core.js"));
const dataset = JSON.parse(fs.readFileSync(path.join(root, "data/admission-records.json"), "utf8"));

test("Me page (#page-profile) exists without .ics or reminder toggle clutter", () => {
  assert.ok(html.includes('id="page-profile"'));
  assert.ok(html.includes('data-page="profile"'));
  assert.doesNotMatch(app, /data-ics-bulk=|function remindersHtml/);
});

test("empty reminder filters match all eligible confirmed/announced non-range events in core", () => {
  const allEligible = core.getReminderEventsForFilters(dataset, {});
  assert.ok(allEligible.length > 0);
  for (const ev of allEligible) {
    assert.ok(["officially_confirmed", "authority_announced"].includes(ev.verification.status));
    assert.ok(!ev.dateRange);
  }
});

test("notifications remain off without requesting permission automatically", () => {
  assert.match(app, /push:\{enabled:false\}/);
  assert.match(app, /data-pf="notify-toggle"/);
  assert.doesNotMatch(app.slice(app.indexOf("function init()"), app.indexOf("bindOwnerUrlMode")), /Notification\.requestPermission/);
});

test("preferences persist locally in v2 store with v1 migration, wizard, and reset (without export/import)", () => {
  assert.match(app, /bdac\.preferences\.v2/);
  assert.match(app, /migrateV1/);
  assert.match(app, /data-pf="wizard"/);
  assert.doesNotMatch(app, /data-pf="export"|data-pf="import"/);
  assert.match(app, /data-pf="reset-yes"/);
  assert.match(app, /তোমার পছন্দ এই ডিভাইসে সেভ থাকে; শেয়ার লিংক দিয়ে অন্য ডিভাইসেও একই সেটআপ বসাতে পারো।/);
});

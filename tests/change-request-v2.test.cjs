const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "assets/js/main-shell.js"), "utf8");
const css = fs.readFileSync(path.join(root, "assets/css/main-shell.css"), "utf8");
const ai = fs.readFileSync(path.join(root, "assets/js/ai-assistant.js"), "utf8");
const build = fs.readFileSync(path.join(root, "scripts/build-redesigned.cjs"), "utf8");

test("mobile navigation has exactly four destinations and notices are nested under universities", () => {
  const nav = html.match(/<nav class="mobile-nav"[\s\S]*?<\/nav>/)?.[0] || "";
  assert.equal((nav.match(/data-page=/g) || []).length, 4);
  assert.match(js, /root==="notices"[\s\S]*?universities\/notices/);
  assert.match(js, /parts\[1\]==="notices"/);
});

test("owner element selection is launched from the top-bar icon and removed from the AI panel", () => {
  const topbarStart = html.indexOf('<header class="topbar"');
  const topbarEnd = html.indexOf("</header>", topbarStart);
  assert.ok(topbarStart >= 0 && topbarEnd > topbarStart);
  const topbar = html.slice(topbarStart, topbarEnd);
  assert.match(topbar, /id="ownerSelectToggle"[^>]*data-owner-select-trigger/);
  assert.match(topbar, /id="calendarSelectionToggle"/);
  assert.doesNotMatch(topbar, /<span>নির্বাচন<\/span>/);
  assert.match(topbar, /selectionFilterCount/);
  assert.doesNotMatch(ai, /data-owner-select-trigger|bdac-ai__select|উপাদান নির্বাচন/);
});

test("today deadline cards avoid repeated dates and keep checkboxes as inline chips", () => {
  assert.match(js, /function deadlineCard/);
  assert.match(js, /function checklistHtml/);
  assert.match(js, /class="check-chip"/);
  assert.match(js, /সময় প্রকাশিত নয়/);
  assert.match(css, /\.check-chip/);
});

test("calendar uses compact day cells and a collapsed legend", () => {
  assert.match(js, /class="cal-day-num"/);
  assert.match(js, /cal-legend-fold/);
  assert.match(css, /\.day\{height:56px;min-height:56px/);
});

test("university list is row-based and notice tab is named correctly", () => {
  assert.match(js, /class="uni-row"/);
  assert.match(js, /উৎস ও বিজ্ঞপ্তি/);
  assert.match(js, /সব বিজ্ঞপ্তি ও সরকারি সূত্র/);
});

test("release builds use a real commit identifier rather than local-development", () => {
  assert.doesNotMatch(build, /"local-development"/);
  assert.match(build, /rev-parse/);
});

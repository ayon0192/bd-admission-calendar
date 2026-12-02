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

test("top bar exposes the mobile brand, theme toggle and named funnel filter only", () => {
  const topbarStart = html.indexOf('<header class="topbar"');
  const topbarEnd = html.indexOf("</header>", topbarStart);
  assert.ok(topbarStart >= 0 && topbarEnd > topbarStart);
  const topbar = html.slice(topbarStart, topbarEnd);
  const theme = topbar.indexOf('id="themeToggle"');
  const filters = topbar.indexOf('id="calendarSelectionToggle"');
  assert.ok(theme >= 0 && filters > theme);
  assert.match(topbar, /ভর্তি সহায়িকা · ২০২৬–২৭/);
  assert.match(topbar, /aria-label="ফিল্টার"/);
  assert.match(topbar, /<span class="filter-label">ফিল্টার<\/span>/);
  assert.match(topbar, /M4 5h16/);
  assert.match(topbar, /id="selectionFilterCount"/);
  assert.doesNotMatch(topbar, /ownerSelectToggle|data-owner-select-trigger/);
  assert.doesNotMatch(css, /topbar \.theme-toggle\{display:none\}/);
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

test("source modal uses safe DOM links and event subtitles avoid duplicate unit names", () => {
  assert.match(js, /function showMessage\(title,message,links=\[\]\)/);
  assert.match(js, /body\.replaceChildren\(\)/);
  assert.match(js, /safeUrl\(item&&item\.url\)/);
  assert.match(js, /anchor\.rel="noopener noreferrer"/);
  assert.match(js, /function eventSubtitle\(e\)/);
  assert.match(js, /esc\(eventSubtitle\(e\)\)/);
});

test("HTML keeps CSP-compatible external scripts and has no inline style attributes", () => {
  assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html, /\sstyle\s*=/i);
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /property="og:type" content="website"/);
});

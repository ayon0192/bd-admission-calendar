"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(ROOT, relative), "utf8");

test("owner-select assets, trigger markup and cache references are removed", () => {
  const html = read("index.html");
  const css = read("assets/css/main-shell.css");
  const sw = read("sw.js");
  const builder = read("scripts/build-redesigned.cjs");
  assert.doesNotMatch(html, /ownerSelectToggle|data-owner-select-trigger|owner-select\.(?:css|js)/);
  assert.doesNotMatch(css, /owner-select-(?:trigger|active)|bdac-owner-select/);
  assert.doesNotMatch(sw, /owner-select\.(?:css|js)/);
  assert.doesNotMatch(builder, /owner-select\.(?:css|js)/);
  assert.equal(fs.existsSync(path.join(ROOT, "assets/css/owner-select.css")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "assets/js/owner-select.js")), false);
});

test("the remaining filter control is an accessible funnel with a visible Bengali label", () => {
  const html = read("index.html");
  const start = html.indexOf('<header class="topbar"');
  const end = html.indexOf("</header>", start);
  assert.ok(start >= 0 && end > start);
  const topbar = html.slice(start, end);
  assert.match(topbar, /id="calendarSelectionToggle"/);
  assert.match(topbar, /aria-label="ফিল্টার"/);
  assert.match(topbar, /<span class="filter-label">ফিল্টার<\/span>/);
  assert.match(topbar, /M4 5h16/);
  assert.match(topbar, /id="selectionFilterCount"/);
  assert.doesNotMatch(topbar, /ownerSelectToggle|data-owner-select-trigger/);
});

test("the decorative sidebar brand mark is not exposed as an inert button", () => {
  const html = read("index.html");
  const start = html.indexOf('class="brand-mark"');
  const end = html.indexOf(">", start);
  const markup = html.slice(start, end);
  assert.doesNotMatch(markup, /role="button"|tabindex=/);
});

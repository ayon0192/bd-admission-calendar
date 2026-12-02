"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
function read(relative) { return fs.readFileSync(path.join(ROOT, relative), "utf8"); }

test("owner-select dev inspector is excluded from public HTML, build output and SW cache", () => {
  const html = read("index.html");
  const sw = read("sw.js");
  const builder = read("scripts/build-redesigned.cjs");
  const ai = read("assets/js/ai-assistant.js");
  assert.doesNotMatch(html, /owner-select|ownerSelectToggle|data-owner-select-trigger/);
  assert.doesNotMatch(sw, /owner-select/);
  assert.doesNotMatch(builder, /owner-select/);
  assert.doesNotMatch(ai, /bdac-ai__select|data-owner-select-trigger|উপাদান নির্বাচন/);
});

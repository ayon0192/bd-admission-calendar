"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
function read(relative) { return fs.readFileSync(path.join(ROOT, relative), "utf8"); }

test("owner-select is hidden from public HTML/SW and loads on-demand via ?owner=1", () => {
  const html = read("index.html");
  const sw = read("sw.js");
  const js = read("assets/js/main-shell.js");
  const os = read("assets/js/owner-select.js");
  const builder = read("scripts/build-redesigned.cjs");
  assert.doesNotMatch(html, /owner-select|ownerSelectToggle|data-owner-select-trigger/);
  assert.doesNotMatch(sw, /owner-select/);
  assert.match(js, /bindOwnerUrlMode/);
  assert.match(os, /bdac-owner-enable/);
  assert.match(builder, /assets\/js\/owner-select\.js/);
});

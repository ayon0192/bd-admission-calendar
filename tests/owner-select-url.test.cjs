"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const ROOT = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(ROOT, "assets/js/main-shell.js"), "utf8");
const ownerSelect = fs.readFileSync(path.join(ROOT, "assets/js/owner-select.js"), "utf8");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

test("the exact ?owner=1 query automatically starts selection mode without a visible launch button", () => {
  const start = app.indexOf("function bindOwnerUrlMode()");
  const end = app.indexOf("\nfunction b64UrlToUint8", start);
  assert.notEqual(start, -1, "owner URL activation function must exist");
  assert.notEqual(end, -1, "owner URL activation function must have a clear boundary");
  const activation = app.slice(start, end);

  assert.match(activation, /params\.get\("owner"\)\s*!==\s*"1"\)\s*return/);
  assert.match(activation, /assets\/css\/owner-select\.css/);
  assert.match(activation, /assets\/js\/owner-select\.js/);
  assert.match(activation, /dispatchEvent\(new CustomEvent\("bdac-owner-enable"\)\)/);
  assert.doesNotMatch(activation, /location\.hash|hasHashOwner/);
  assert.doesNotMatch(activation, /createElement\("button"\)|textContent\s*=\s*"বাছাই"/);
});

test("the owner selection panel can close and be reopened without leaving owner mode", () => {
  assert.match(ownerSelect, /data-action="close"/);
  assert.match(ownerSelect, /data-action="reopen"/);
  assert.match(ownerSelect, /function disable\(/);
  assert.match(ownerSelect, /function enable\(/);
  assert.match(ownerSelect, /action === "close"/);
  assert.match(ownerSelect, /launcher\.addEventListener\("click", enable\)/);
  assert.match(ownerSelect, /bdac-owner-select-active/);
});

test("the normal HTML shell does not expose or preload the owner selection tool", () => {
  assert.doesNotMatch(html, /owner-select/);
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const js = fs.readFileSync(path.join(__dirname, "../assets/js/main-shell.js"), "utf8");

test(".ics file download actions are removed per product policy", () => {
  assert.doesNotMatch(js, /data-ics-id="|data-ics-bulk="|function downloadIcsFile|function buildIcsCalendar/);
});

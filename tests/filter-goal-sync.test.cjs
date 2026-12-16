"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const app = fs.readFileSync(path.join(root, "assets/js/main-shell.js"), "utf8");

function section(startMarker, endMarker) {
  const start = app.indexOf(startMarker);
  const end = app.indexOf(endMarker, start);
  assert.notEqual(start, -1, "missing section: " + startMarker);
  assert.ok(end > start, "missing end marker: " + endMarker);
  return app.slice(start, end);
}

test("calendar filters and profile goals share university, unit and event-type selections", () => {
  const fromCalendar = section("function syncTargetsFromCalendarFilters()", "function syncCalendarFiltersFromTargets(");
  const toCalendar = section("function syncCalendarFiltersFromTargets(", "function syncSelectionPreferencesOnLoad(");
  assert.match(fromCalendar, /groupIds:\s*\[\]/);
  assert.match(fromCalendar, /universityIds:/);
  assert.match(fromCalendar, /unitIds:/);
  assert.match(fromCalendar, /eventTypeIds:/);
  assert.match(fromCalendar, /unitOwners\(\)/);
  assert.match(toCalendar, /groupIds/);
  assert.match(toCalendar, /institutionGroup/);
  assert.match(toCalendar, /universityIds:/);
  assert.match(toCalendar, /unitIds:/);
  assert.match(toCalendar, /eventTypeIds:/);
});

test("calendar filter changes, chip removal and reset all synchronize the profile goal", () => {
  const update = section("function updateMultiFilterFromContainer(", "function resetMultiFilters(");
  const reset = section("function resetMultiFilters(", "/* ==== CALENDAR-PAGE");
  const removeChip = section('const rm=e.target.closest&&e.target.closest("[data-remove-cal-filter]")', 'const ca=e.target.closest&&e.target.closest("[data-cal-action]")');
  assert.match(update, /scope==="calendar"[^\n]*syncTargetsFromCalendarFilters\(\)/);
  assert.match(reset, /syncTargetsFromCalendarFilters\(\)/);
  assert.match(removeChip, /syncTargetsFromCalendarFilters\(\)/);
});

test("goal wizard previews its selections in calendar filters and cancel restores the original selection", () => {
  const wizardOpen = section('if(a==="wizard")', 'else if(a==="wiz-next")');
  const wizardCancel = section('else if(a==="wiz-cancel")', 'else if(a==="theme")');
  const save = section('document.addEventListener("wizsave"', 'document.addEventListener("change",ev=>');
  const changes = section('document.addEventListener("change",ev=>', '\n}\nfunction tickCountdowns');
  assert.match(wizardOpen, /wizardOriginal/);
  assert.match(wizardCancel, /wizardOriginal/);
  assert.match(wizardCancel, /calendarFilters/);
  assert.match(save, /syncCalendarFiltersFromTargets\(state\.targets\)/);
  assert.match(changes, /applyWizardDraftPreview\(\)/);
});

test("quick-stream goal presets also synchronize the calendar filter selections", () => {
  const quick = section('document.addEventListener("click",ev=>{\n  const qs=', 'document.addEventListener("wizsave"');
  assert.match(quick, /syncCalendarFiltersFromTargets\(state\.targets\)/);
});

test("existing saved preferences are normalized to one shared selection on startup", () => {
  const init = section("function init(){", "\nfunction bindOwnerUrlMode");
  assert.match(init, /syncSelectionPreferencesOnLoad\(\)/);
});

test("target matching uses the same exact university, unit and event-type rules as calendar filters", () => {
  const matcher = section("function matchesTargets(", "function defaultV2()");
  assert.match(matcher, /matchesAdmissionFilters\(e,/);
  assert.match(matcher, /institutionGroupIds:t\.groupIds/);
  assert.match(matcher, /universityIds:t\.universityIds/);
  assert.match(matcher, /unitIds:t\.unitIds/);
  assert.match(matcher, /eventTypeIds:t\.eventTypeIds/);
});

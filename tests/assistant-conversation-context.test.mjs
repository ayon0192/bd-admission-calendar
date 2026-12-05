import test from "node:test";
import assert from "node:assert/strict";
import { resolveDeterministicCalendarAnswer } from "../workers/assistant-context.mjs";

const data = {
  universities: [{ id: "jnu", name: "জগন্নাথ বিশ্ববিদ্যালয়", shortName: "JnU" }],
  admissionCycles: [{ id: "jnu-2026-27", universityId: "jnu" }],
  admissionDetails: [{ id: "jnu-unit-c", cycleId: "jnu-2026-27", unitGroup: "Unit C" }],
  events: [{
    id: "jnu-unit-c-exam",
    cycleId: "jnu-2026-27",
    admissionDetailId: "jnu-unit-c",
    title: "ভর্তি পরীক্ষা",
    type: "admission_test",
    dateOnly: "2027-01-22",
    verification: { status: "officially_confirmed" }
  }],
  sources: [],
  circulars: [],
  notices: [],
  examCenters: []
};

test("deterministic date lookup uses the semantic router's explicit university and unit", () => {
  const answer = resolveDeterministicCalendarAnswer(data, "jnu Unit C admission test date");
  assert.match(answer, /২২ জানুয়ারি/);
});

test("deterministic date lookup does not infer an institution from an unrelated question", () => {
  const answer = resolveDeterministicCalendarAnswer(data, "What is photosynthesis?");
  assert.equal(answer, null);
});

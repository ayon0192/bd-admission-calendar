import test from "node:test";
import assert from "node:assert/strict";
import {
  buildRelevantContext,
  resolveDeterministicCalendarAnswer,
  resolveNoContextAnswer
} from "../workers/assistant-context.mjs";

const data = {
  universities: [{
    id: "buet",
    name: "বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়",
    shortName: "BUET"
  }],
  admissionCycles: [{ id: "buet-2026", universityId: "buet", session: "2026-27" }],
  admissionDetails: [],
  events: [{
    id: "buet-exam",
    universityId: "buet",
    cycleId: "buet-2026",
    title: "ভর্তি পরীক্ষা",
    type: "admission_test",
    dateOnly: "2027-01-16",
    verification: { status: "officially_confirmed" }
  }],
  sources: [],
  circulars: [],
  notices: [],
  examCenters: []
};

const equivalentQuestions = [
  "BUET xm kobe?", "BUET exm kobe?", "BUET exam kobe?", "BUET পরীক্ষা কবে?",
  "BUET ভর্তি পরীক্ষা কবে?", "বুয়েট পরীক্ষা কবে?", "বুয়েট পরীক্ষা কবে?",
  "এক্সএম BUET কবে?", "BUET xam kobe?", "BUET exma kobe?",
  "BUET exams kobe?", "BUET admission test kobe?", "BUET admission-test date?",
  "BUET exam date?", "BUET xm date?", "BUET exm date?",
  "BUET porikkha kobe?", "BUET porikha kobe?", "BUET porikkha date?",
  "বুয়েটের এক্সএম কবে?", "বুয়েটের ভর্তি পরীক্ষা কবে?",
  "বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়ের পরীক্ষা কবে?",
  "BUET exam tarikh koto?", "BUET xm tarikh?", "BUET kobey exam?",
  "BUET exm kobey?", "BUET xam date?", "BUET ভর্তি পরিক্ষা কবে?", "BUET পরিক্ষা কবে?",
  "BUTE exam kobe?", "BEUT exam kobe?"
];

test("all common roman, Bengali, abbreviated and one-character typo variants resolve to the same grounded BUET exam date", () => {
  assert.ok(equivalentQuestions.length >= 25);
  for (const question of equivalentQuestions) {
    const answer = resolveDeterministicCalendarAnswer(data, question);
    assert.ok(answer, `No deterministic answer for: ${question}`);
    assert.match(answer, /১৬ জানুয়ারি/);
  }
});

test("recognized university retrieves its admission records even when the query uses an abbreviation", () => {
  for (const question of ["BUET xm kobe?", "BUET exm date", "বুয়েট ভর্তি পরীক্ষা"]) {
    const context = buildRelevantContext(data, question);
    assert.match(context, /ভর্তি পরীক্ষা/);
    assert.match(context, /২০২৭/);
  }
});

test("known university with absent requested data is distinguished from an unrecognized question", () => {
  assert.match(resolveNoContextAnswer(data, "BUET hostel fee koto?"), /ডেটায় নেই/);
  assert.match(resolveNoContextAnswer(data, "asdf qwerty"), /বুঝতে পারিনি/);
});

test("a typo in the university short code is tolerated by deterministic lookup", () => {
  assert.ok(resolveDeterministicCalendarAnswer(data, "BUTE exam kobe?"));
  assert.ok(resolveDeterministicCalendarAnswer(data, "BEUT xm date?"));
});

import test from "node:test";
import assert from "node:assert/strict";
import { resolveConversationQuestion, resolveDeterministicCalendarAnswer } from "../workers/assistant-context.mjs";

const data = {
  universities: [
    { id: "cou", name: "কুমিল্লা বিশ্ববিদ্যালয়", shortName: "Comilla University" },
    { id: "jnu", name: "জগন্নাথ বিশ্ববিদ্যালয়", shortName: "JnU" }
  ],
  admissionCycles: [],
  admissionDetails: [],
  events: [],
  sources: [],
  circulars: [],
  notices: [],
  examCenters: []
};

test("a short unit-only follow-up inherits the latest university from the conversation", () => {
  const history = [
    { role: "user", content: "Comilla varsity te science er jonno unit konta?" },
    { role: "assistant", content: "Comilla University-তে A Unit প্রযোজ্য।" },
    { role: "user", content: "Jagannath er jonne? C unit?" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C সম্পর্কে জানতে চাচ্ছ?" }
  ];

  const resolved = resolveConversationQuestion(data, "Unit C", history);
  assert.match(resolved, /জগন্নাথ বিশ্ববিদ্যালয়/);
  assert.match(resolved, /Unit C/i);
  assert.doesNotMatch(resolved, /কুমিল্লা বিশ্ববিদ্যালয়/);
});

test("a pronoun and subject-group follow-up inherits both the university and the latest unit", () => {
  const history = [
    { role: "user", content: "Jagannath er jonne? C unit?" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C সম্পর্কে জানতে চাচ্ছ?" },
    { role: "user", content: "Unit C" },
    { role: "assistant", content: "তুমি কি জগন্নাথ বিশ্ববিদ্যালয়ের Unit C সম্পর্কে জানতে চাচ্ছ?" }
  ];

  const resolved = resolveConversationQuestion(data, "Eita ki science er?", history);
  assert.match(resolved, /জগন্নাথ বিশ্ববিদ্যালয়/);
  assert.match(resolved, /Unit C/i);
  assert.match(resolved, /science/i);
});


test("deterministic date lookup also receives the inherited university and unit", () => {
  const calendarData = {
    ...data,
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
    }]
  };
  const history = [
    { role: "user", content: "Jagannath er jonne? C unit?" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C সম্পর্কে জানতে চাচ্ছ?" },
    { role: "user", content: "Unit C" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C" }
  ];

  const answer = resolveDeterministicCalendarAnswer(calendarData, "exam kobe?", history);
  assert.match(answer, /২২ জানুয়ারি/);
});

test("an explicit new university in the latest question overrides the previous university", () => {
  const history = [
    { role: "user", content: "Jagannath er Unit C ki science er?" }
  ];

  const resolved = resolveConversationQuestion(data, "Comilla University science unit konta?", history);
  assert.match(resolved, /Comilla University/);
  assert.doesNotMatch(resolved, /জগন্নাথ বিশ্ববিদ্যালয়/);
});

test("unrelated questions do not inherit a university from old conversation context", () => {
  const history = [
    { role: "user", content: "Jagannath University Unit C" }
  ];

  const resolved = resolveConversationQuestion(data, "What is photosynthesis?", history);
  assert.equal(resolved, "What is photosynthesis?");
});

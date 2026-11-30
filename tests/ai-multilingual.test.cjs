const test = require("node:test");
const assert = require("node:assert/strict");

const ORIGIN = "https://bdac.ayon0192.workers.dev";
const MODEL_ID = "@cf/google/gemma-4-26b-a4b-it";

function makeRequest(question, history = []) {
  return new Request("https://bdac.ayon0192.workers.dev/api/chat", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ question, history, page: "calendar" })
  });
}

const emptyData = {
  universities: [],
  admissionCycles: [],
  admissionDetails: [],
  events: [],
  examCenters: [],
  circulars: [],
  notices: [],
  sources: []
};

test("multilingual conversation is handled separately from admission-calendar retrieval", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  const cases = [
    { question: "Good", reply: "ভালো! কী জানতে চাও?" },
    { question: "Tmi kon model?", reply: `আমি BDAC-এর AI assistant। ব্যবহৃত মডেল: ${MODEL_ID}।` },
    {
      question: "Na",
      history: [
        { role: "user", content: "Tmi kon model?" },
        { role: "assistant", content: `আমি BDAC-এর AI assistant। ব্যবহৃত মডেল: ${MODEL_ID}।` }
      ],
      reply: "ঠিক আছে। অন্য কিছু জানতে চাও?"
    }
  ];

  for (const item of cases) {
    let calls = 0;
    let routerInput = "";
    const env = {
      ASSETS: { fetch: async () => new Response(JSON.stringify(emptyData)) },
      AI: {
        run: async (model, input) => {
          calls++;
          assert.equal(model, MODEL_ID);
          assert.match(input.messages[0].content, /multilingual intent interpreter/i);
          routerInput = input.messages.at(-1).content;
          return { response: JSON.stringify({ kind: "conversation", reply: item.reply }) };
        }
      }
    };
    const response = await worker.fetch(makeRequest(item.question, item.history || []), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).answer, item.reply);
    assert.equal(calls, 1);
    assert.match(routerInput, /UNIVERSITY_DIRECTORY/);
    assert.match(routerInput, /MODEL_ID/);
    if (item.history) assert.match(routerInput, /Tmi kon model/);
  }
});

test("Banglish semantic intent is normalized before retrieving the matching calendar deadline", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  const data = {
    universities: [
      { id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" },
      { id: "RUET", name: "রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়", shortName: "Rajshahi University of Engineering & Technology" }
    ],
    admissionCycles: [
      { id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭" },
      { id: "RUET-2026-27", universityId: "RUET", cycleLabel: "২০২৬–২০২৭" }
    ],
    admissionDetails: [],
    events: [
      {
        id: "RU-APP-DEADLINE",
        cycleId: "RU-2026-27",
        title: "অনলাইন আবেদন ও ফি জমার শেষ সময়",
        type: "application_deadline",
        dateOnly: "2026-11-30",
        verification: { status: "officially_confirmed" }
      },
      {
        id: "RUET-APP-DEADLINE",
        cycleId: "RUET-2026-27",
        title: "অনলাইন আবেদন ও ফি জমার শেষ সময়",
        type: "application_deadline",
        dateOnly: "2027-01-10",
        verification: { status: "officially_confirmed" }
      }
    ],
    examCenters: [],
    circulars: [],
    notices: [],
    sources: []
  };

  let calls = 0;
  let routerInput = "";
  let answerInput = "";
  const env = {
    ASSETS: { fetch: async () => new Response(JSON.stringify(data)) },
    AI: {
      run: async (model, input) => {
        calls++;
        assert.equal(model, MODEL_ID);
        if (input.messages[0].content.includes("multilingual intent interpreter")) {
          routerInput = input.messages.at(-1).content;
          return {
            response: JSON.stringify({
              kind: "calendar",
              universityIds: ["RU"],
              searchQuery: "application deadline"
            })
          };
        }
        answerInput = input.messages.at(-1).content;
        return { response: "রাজশাহী বিশ্ববিদ্যালয়ের আবেদন শেষ ৩০ নভেম্বর, ২০২৬।" };
      }
    }
  };

  const response = await worker.fetch(
    makeRequest("Rajshahi varsity te form submit er shesh din ta kokhon?"),
    env
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).answer, "রাজশাহী বিশ্ববিদ্যালয়ের আবেদন শেষ ৩০ নভেম্বর, ২০২৬।");
  assert.equal(calls, 2);
  assert.match(routerInput, /Rajshahi University/);
  assert.match(routerInput, /RUET/);
  assert.match(answerInput, /RU-APP-DEADLINE/);
  assert.doesNotMatch(answerInput, /RUET-APP-DEADLINE/);
});

test("calendar retrieval preserves Unit B as a semantic filter", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const details = [
    { id: "RU-A", cycleId: "RU-2026-27", unitGroup: "Unit A", eligibility: { text: "Unit A only eligibility marker" } },
    { id: "RU-B", cycleId: "RU-2026-27", unitGroup: "Unit B", eligibility: { text: "Unit B science eligibility marker" } },
    ...Array.from({ length: 16 }, (_, index) => ({
      id: `RU-OTHER-${index}`,
      cycleId: "RU-2026-27",
      unitGroup: `Other ${index}`,
      description: "Unrelated admission detail"
    }))
  ];
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU" }],
    admissionDetails: details,
    events: [],
    examCenters: [],
    circulars: [],
    notices: [],
    sources: []
  };
  const context = buildRelevantContext(data, "RU Unit B eligibility");
  assert.match(context, /RU-B/);
  assert.match(context, /Unit B science eligibility marker/);
  assert.doesNotMatch(context, /RU-A/);
});

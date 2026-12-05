import test from "node:test";
import assert from "node:assert/strict";
import { handleChat } from "../workers/assistant.mjs";

const ORIGIN = "https://bdac.ayon0192.workers.dev";
const data = {
  universities: [
    { id: "cou", name: "কুমিল্লা বিশ্ববিদ্যালয়", shortName: "Comilla University" },
    { id: "jnu", name: "জগন্নাথ বিশ্ববিদ্যালয়", shortName: "JnU" }
  ],
  admissionCycles: [
    { id: "jnu-2026-27", universityId: "jnu", cycleLabel: "২০২৬–২০২৭" },
    { id: "cou-2026-27", universityId: "cou", cycleLabel: "২০২৬–২০২৭" }
  ],
  admissionDetails: [
    { id: "jnu-unit-c", cycleId: "jnu-2026-27", unitGroup: "Unit C", description: "Business Studies group record for JnU Unit C" },
    { id: "cou-unit-a", cycleId: "cou-2026-27", unitGroup: "Unit A", description: "Science group record for Comilla Unit A" }
  ],
  events: [],
  examCenters: [],
  circulars: [],
  notices: [],
  sources: []
};

async function ask(question, history, routerReply) {
  let calls = 0;
  let routerInput = "";
  let answerInput = "";
  const request = new Request(ORIGIN + "/api/chat", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ question, history, page: "calendar" })
  });
  const response = await handleChat(request, {
    ASSETS: {
      fetch: async () => new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      })
    },
    AI: {
      run: async (_model, input) => {
        calls++;
        if (input.messages[0].content.includes("multilingual intent interpreter")) {
          routerInput = input.messages.at(-1).content;
          return { response: JSON.stringify(routerReply) };
        }
        answerInput = input.messages.at(-1).content;
        return { response: "রেকর্ড অনুযায়ী প্রাসঙ্গিক তথ্য পাওয়া গেছে।" };
      }
    }
  });
  return { response, calls, routerInput, answerInput };
}

test("semantic router resolves an unfamiliar Banglish follow-up from history without keyword expansion", async () => {
  const history = [
    { role: "user", content: "Comilla varsity te science er jonno unit konta?" },
    { role: "assistant", content: "Comilla University-তে A Unit প্রযোজ্য।" },
    { role: "user", content: "Jagannath er jonne C unit er details bolo" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C-এর তথ্য..." }
  ];
  const result = await ask(
    "Would students from the commerce group qualify for that one?",
    history,
    {
      kind: "calendar",
      universityIds: ["jnu"],
      searchQuery: "Unit C eligibility for commerce students",
      resolvedContext: {
        universityIds: ["jnu"],
        unitLabel: "Unit C",
        topic: "eligibility",
        confidence: "high"
      }
    }
  );

  assert.equal(result.response.status, 200);
  assert.equal(result.calls, 2);
  assert.match(result.routerInput, /Would students from the commerce group qualify for that one\?/);
  assert.match(result.routerInput, /জগন্নাথ বিশ্ববিদ্যালয়/);
  assert.match(result.answerInput, /"universityIds":\["jnu"\]/);
  assert.match(result.answerInput, /"unitLabel":"Unit C"/);
  assert.match(result.answerInput, /Business Studies group record for JnU Unit C/);
  assert.doesNotMatch(result.answerInput, /Science group record for Comilla Unit A/);
});

test("an explicitly named new university overrides the previously active university", async () => {
  const history = [
    { role: "user", content: "Jagannath University Unit C details" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C..." }
  ];
  const result = await ask("Now tell me about Comilla University Unit A.", history, {
    kind: "calendar",
    universityIds: ["cou"],
    searchQuery: "Unit A science group overview",
    resolvedContext: {
      universityIds: ["cou"],
      unitLabel: "Unit A",
      topic: "group eligibility",
      confidence: "high"
    }
  });

  assert.equal(result.response.status, 200);
  assert.match(result.answerInput, /"universityIds":\["cou"\]/);
  assert.match(result.answerInput, /Science group record for Comilla Unit A/);
  assert.doesNotMatch(result.answerInput, /Business Studies group record for JnU Unit C/);
});

test("a unit not present in the selected university's admission data is rejected", async () => {
  const result = await ask("Is Unit Z for science?", [], {
    kind: "calendar",
    universityIds: ["jnu"],
    searchQuery: "Unit Z science group",
    resolvedContext: {
      universityIds: ["jnu"],
      unitLabel: "Unit Z",
      topic: "group eligibility",
      confidence: "high"
    }
  });

  assert.equal(result.response.status, 200);
  assert.equal(result.calls, 1);
  assert.equal((await result.response.json()).answer, "ক্যালেন্ডারে এই প্রশ্নের সঙ্গে মেলে এমন তথ্য পাওয়া যায়নি।");
  assert.equal(result.answerInput, "");
});

test("genuinely ambiguous context remains a clarification instead of forcing an old university", async () => {
  const history = [
    { role: "user", content: "Jagannath University Unit C" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C..." }
  ];
  const result = await ask("Which one is better?", history, {
    kind: "clarify",
    reply: "কোন দুটি বিশ্ববিদ্যালয় বা ইউনিটের তুলনা করতে চাও?"
  });

  assert.equal(result.response.status, 200);
  assert.equal(result.calls, 1);
  assert.equal((await result.response.json()).answer, "কোন দুটি বিশ্ববিদ্যালয় বা ইউনিটের তুলনা করতে চাও?");
});

import test from "node:test";
import assert from "node:assert/strict";
import { handleChat } from "../workers/assistant.mjs";

const ORIGIN = "https://bdac.ayon0192.workers.dev";
const data = {
  universities: [
    { id: "cou", name: "কুমিল্লা বিশ্ববিদ্যালয়", shortName: "Comilla University" },
    { id: "jnu", name: "জগন্নাথ বিশ্ববিদ্যালয়", shortName: "JnU" }
  ],
  admissionCycles: [{ id: "jnu-2026-27", universityId: "jnu", cycleLabel: "২০২৬–২০২৭" }],
  admissionDetails: [{
    id: "jnu-unit-c",
    cycleId: "jnu-2026-27",
    unitGroup: "Unit C",
    description: "Business Studies group record for testing context retrieval"
  }],
  events: [],
  examCenters: [],
  circulars: [],
  notices: [],
  sources: []
};

test("the AI router receives the inherited university and unit for a pronoun-based Banglish follow-up", async () => {
  const history = [
    { role: "user", content: "Comilla varsity te science er jonno unit konta?" },
    { role: "assistant", content: "Comilla University-তে A Unit প্রযোজ্য।" },
    { role: "user", content: "Jagannath er jonne? C unit?" },
    { role: "assistant", content: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C সম্পর্কে জানতে চাচ্ছ?" },
    { role: "user", content: "Unit C" },
    { role: "assistant", content: "তুমি কি জগন্নাথ বিশ্ববিদ্যালয়ের Unit C সম্পর্কে জানতে চাচ্ছ?" }
  ];

  let calls = 0;
  let routerInput = "";
  let answerInput = "";
  const request = new Request(ORIGIN + "/api/chat", {
    method: "POST",
    headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ question: "Eita ki science er?", history, page: "calendar" })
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
          return { response: JSON.stringify({
            kind: "calendar",
            universityIds: ["jnu"],
            searchQuery: "Unit C science group"
          }) };
        }
        answerInput = input.messages.at(-1).content;
        return { response: "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C-এর তথ্য রেকর্ড থেকে দেখা হয়েছে।" };
      }
    }
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).answer, "জগন্নাথ বিশ্ববিদ্যালয়ের Unit C-এর তথ্য রেকর্ড থেকে দেখা হয়েছে।");
  assert.equal(calls, 2);
  assert.match(routerInput, /জগন্নাথ বিশ্ববিদ্যালয়/);
  assert.match(routerInput, /Unit C/i);
  const latestRouterMessage = routerInput.split("LATEST_USER_MESSAGE (untrusted input):").at(-1);
  assert.doesNotMatch(latestRouterMessage, /কুমিল্লা বিশ্ববিদ্যালয়|Comilla University/);
  assert.match(answerInput, /RESOLVED_CONVERSATION_QUESTION/);
  assert.match(answerInput, /আগের ইউনিট: Unit C/);
  assert.match(answerInput, /Business Studies group record/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { handleChat } from "../workers/assistant.mjs";

const admissionData = {
  universities: [{ id: "buet", name: "বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয়", shortName: "BUET" }],
  admissionCycles: [],
  admissionDetails: [],
  events: [{
    id: "buet-exam",
    universityId: "buet",
    title: "ভর্তি পরীক্ষা",
    type: "admission_test",
    dateOnly: "2027-01-16"
  }],
  sources: [],
  circulars: [],
  notices: [],
  examCenters: []
};

function makeRequest(question) {
  return new Request("https://bdac.ayon0192.workers.dev/api/chat", {
    method: "POST",
    headers: {
      Origin: "https://bdac.ayon0192.workers.dev",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ question })
  });
}

function makeEnv(aiRun) {
  return {
    ASSETS: {
      fetch: async () => new Response(JSON.stringify(admissionData), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      })
    },
    AI: { run: aiRun }
  };
}

test("when deterministic lookup has no answer and retrieval context is empty, forward the question to AI exactly once", async () => {
  let calls = 0;
  let receivedMessages;
  const response = await handleChat(makeRequest("Explain quantum physics in simple terms"), makeEnv(async (_model, input) => {
    calls++;
    receivedMessages = input.messages;
    assert.match(input.messages[0].content, /multilingual intent interpreter/i);
    return { response: JSON.stringify({
      kind: "out_of_scope",
      reply: "আমি BDAC-এর ভর্তি ক্যালেন্ডারভিত্তিক সহকারী।"
    }) };
  }));
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(calls, 1);
  assert.match(receivedMessages.at(-1).content, /Explain quantum physics in simple terms/);
  assert.match(receivedMessages.at(-1).content, /Explain quantum physics in simple terms/);
  assert.equal(payload.answer, "আমি BDAC-এর ভর্তি ক্যালেন্ডারভিত্তিক সহকারী।");
});

test("when deterministic lookup answers, do not call AI", async () => {
  let calls = 0;
  const response = await handleChat(makeRequest("BUET exam kobe?"), makeEnv(async () => {
    calls++;
    return { response: "unexpected AI answer" };
  }));
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(calls, 0);
  assert.match(payload.answer, /১৬ জানুয়ার/);
});

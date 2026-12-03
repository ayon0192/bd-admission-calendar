"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");


test("assistant handles greetings without requiring calendar records", async () => {
  const { resolveSmallTalkAnswer } = await import("../workers/assistant-context.mjs");
  assert.match(resolveSmallTalkAnswer("Hi"), /ভর্তি/);
  assert.match(resolveSmallTalkAnswer("ধন্যবাদ"), /স্বাগতম/);
});

test("assistant recognizes confirmation and source follow-ups against the last substantive topic", async () => {
  const { resolveFollowUpAnswer } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭ শিক্ষাবর্ষ", verification: { status: "officially_confirmed", sources: [{ sourceId: "src-ru-portal" }] } }],
    admissionDetails: [],
    events: [{
      id: "RU-APP-DEADLINE", cycleId: "RU-2026-27", title: "অনলাইন আবেদন ও ফি জমার শেষ সময়",
      type: "application_deadline", dateOnly: "2026-11-30", startsAt: "2026-11-30T23:59:00+06:00",
      verification: { status: "officially_confirmed", sources: [{ sourceId: "src-ru-portal" }] }
    }],
    examCenters: [], circulars: [], notices: [],
    sources: [{ id: "src-ru-portal", label: "রাজশাহী বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি পোর্টাল", url: "https://admission.ru.ac.bd/index.php", sourceType: "official_admission_portal" }]
  };
  const history = [
    { role: "user", content: "Ru er abedon er last date kobe?" },
    { role: "assistant", content: "৩০ নভেম্বর ২০২৬, রাত ১১:৫৯।" },
    { role: "user", content: "Sure?" },
    { role: "assistant", content: "হ্যাঁ, নিশ্চিত।" }
  ];
  const verified = resolveFollowUpAnswer(data, "Sure?", history);
  assert.match(verified, /অফিসিয়াল|সরকারি/);
  assert.match(verified, /৩০ নভেম্বর/);
  const source = resolveFollowUpAnswer(data, "Source deo", [...history, { role: "user", content: "Source deo" }]);
  assert.match(source, /https:\/\/admission\.ru\.ac\.bd\/index\.php/);
  assert.match(source, /অফিসিয়াল ভর্তি পোর্টাল/);
});

test("follow-up topic selection skips repeated confirmation and source requests", async () => {
  const { resolveFollowUpAnswer } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU" }],
    admissionDetails: [],
    events: [{ id: "RU-APP-DEADLINE", cycleId: "RU-2026-27", title: "অনলাইন আবেদন শেষ", type: "application_deadline", startsAt: "2026-11-30T23:59:00+06:00", verification: { status: "officially_confirmed", sources: [{ sourceId: "src-ru" }] } }],
    examCenters: [], circulars: [], notices: [],
    sources: [{ id: "src-ru", label: "RU official portal", url: "https://admission.ru.ac.bd" }]
  };
  const history = [
    { role: "user", content: "RU er abedon er last date kobe?" },
    { role: "assistant", content: "৩০ নভেম্বর।" },
    { role: "user", content: "Sure?" },
    { role: "assistant", content: "হ্যাঁ।" },
    { role: "user", content: "Source deo" }
  ];
  assert.match(resolveFollowUpAnswer(data, "আরও নিশ্চিত?", history), /৩০ নভেম্বর/);
});

test("Worker answers greetings, confirms previous facts and returns source links", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  let aiCalls = 0;
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU" }],
    admissionDetails: [],
    events: [{
      id: "RU-APP-DEADLINE", cycleId: "RU-2026-27", title: "অনলাইন আবেদন ও ফি জমার শেষ সময়",
      type: "application_deadline", dateOnly: "2026-11-30", startsAt: "2026-11-30T23:59:00+06:00",
      verification: { status: "officially_confirmed", sources: [{ sourceId: "src-ru-portal" }] }
    }],
    examCenters: [], circulars: [], notices: [],
    sources: [{ id: "src-ru-portal", label: "রাজশাহী বিশ্ববিদ্যালয়ের অফিসিয়াল ভর্তি পোর্টাল", url: "https://admission.ru.ac.bd/index.php" }]
  };
  const env = {
    ASSETS: { fetch: async () => new Response(JSON.stringify(data)) },
    AI: { run: async () => { aiCalls++; throw new Error("should not call model for greetings or grounded follow-ups"); } }
  };
  const ask = async (question, history = []) => {
    const response = await worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
      method: "POST", headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json" },
      body: JSON.stringify({ question, page: "calendar", history })
    }), env);
    return (await response.json()).answer;
  };
  assert.match(await ask("Hi"), /ভর্তি/);
  const first = await ask("RU er abedon er last date kobe");
  const history = [{ role: "user", content: "RU er abedon er last date kobe" }, { role: "assistant", content: first }];
  assert.match(await ask("Sure?", history), /অফিসিয়াল|সরকারি/);
  const sourceHistory = [...history, { role: "user", content: "Sure?" }, { role: "assistant", content: "হ্যাঁ, অফিসিয়াল রেকর্ডে আছে।" }];
  assert.match(await ask("Source deo", sourceHistory), /https:\/\/admission\.ru\.ac\.bd\/index\.php/);
  assert.equal(aiCalls, 0);
});

test("context builder sends only a small number of relevant records", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [
      { id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", admissionWebsite: "https://admission.ru.ac.bd" },
      { id: "DU", name: "ঢাকা বিশ্ববিদ্যালয়", admissionWebsite: "https://admission.eis.du.ac.bd" }
    ],
    admissionCycles: [
      { id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭ শিক্ষাবর্ষ" },
      { id: "DU-2026-27", universityId: "DU", cycleLabel: "২০২৬–২০২৭ শিক্ষাবর্ষ" }
    ],
    admissionDetails: [
      { id: "RU-B-2026-27", cycleId: "RU-2026-27", unitGroup: "Unit B" },
      { id: "DU-A-2026-27", cycleId: "DU-2026-27", unitGroup: "Unit A" }
    ],
    events: [
      { id: "RU-B-TEST", cycleId: "RU-2026-27", admissionDetailId: "RU-B-2026-27", title: "Unit B ভর্তি পরীক্ষা", type: "admission_test", dateOnly: "2027-02-12", verification: { status: "officially_confirmed" } },
      { id: "DU-A-TEST", cycleId: "DU-2026-27", admissionDetailId: "DU-A-2026-27", title: "Unit A ভর্তি পরীক্ষা", type: "admission_test", dateOnly: "2027-02-20" }
    ],
    examCenters: [], circulars: [], notices: [], sources: []
  };
  const context = buildRelevantContext(data, "রাজশাহী বিশ্ববিদ্যালয়ের Unit B ভর্তি পরীক্ষা কবে?", "calendar");
  assert.match(context, /১২ ফেব্রুয়ারি ২০২৭|2027-02-12/);
  assert.match(context, /রাজশাহী বিশ্ববিদ্যালয়/);
  assert.match(context, /Unit B/);
  assert.doesNotMatch(context, /ঢাকা বিশ্ববিদ্যালয়/);
  assert.ok(context.length < 6000);
});

test("context builder recognizes romanized RU and retrieves its exact application deadline", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭ শিক্ষাবর্ষ" }],
    admissionDetails: [],
    events: [
      { id: "RU-APP-DEADLINE", cycleId: "RU-2026-27", title: "অনলাইন আবেদন ও ফি জমার শেষ সময়", type: "application_deadline", dateOnly: "2026-11-30", startsAt: "2026-11-30T23:59:00+06:00" }
    ],
    examCenters: [], circulars: [], notices: [], sources: []
  };
  const context = buildRelevantContext(data, "RU er abedon er last date kobe?");
  assert.match(context, /RU-APP-DEADLINE/);
  assert.match(context, /2026-11-30/);
  assert.match(context, /৩০ নভেম্বর,?\s*২০২৬/);
});

test("context builder resolves a romanized follow-up using the prior user question", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭ শিক্ষাবর্ষ" }],
    admissionDetails: [],
    events: [{ id: "RU-APP-DEADLINE", cycleId: "RU-2026-27", title: "অনলাইন আবেদন ও ফি জমার শেষ সময়", type: "application_deadline", dateOnly: "2026-11-30", startsAt: "2026-11-30T23:59:00+06:00" }],
    examCenters: [], circulars: [], notices: [], sources: []
  };
  const context = buildRelevantContext(data, "Valo kore calendar theke dekho", "calendar", [
    { role: "user", content: "RU er last date kobe?" }
  ]);
  assert.match(context, /RU-APP-DEADLINE/);
  assert.match(context, /2026-11-30/);
});


test("context builder retrieves admission-detail facts for romanized university questions", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU" }],
    admissionDetails: [{ id: "RU-B-2026-27", cycleId: "RU-2026-27", unitGroup: "Unit B", application: { applicationUrl: "https://admission.ru.ac.bd", closesAt: "2026-11-30T23:59:00+06:00" }, verification: { status: "officially_confirmed" } }],
    events: [], examCenters: [], circulars: [], notices: [], sources: []
  };
  const context = buildRelevantContext(data, "RU er application date kobe?");
  assert.match(context, /RU-B-2026-27/);
  assert.match(context, /৩০ নভেম্বর|2026-11-30/);
});

test("context builder refuses to dump the dataset for unrelated questions", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়" }],
    admissionCycles: [], admissionDetails: [], events: [], examCenters: [], circulars: [], notices: [], sources: []
  };
  const context = buildRelevantContext(data, "আমার ব্যক্তিগত পাসওয়ার্ড কী?", "profile");
  assert.equal(context, "");
});

test("context builder includes a short explanation for a known site section", async () => {
  const { buildRelevantContext } = await import("../workers/assistant-context.mjs");
  const context = buildRelevantContext({ universities: [], admissionCycles: [], admissionDetails: [], events: [], examCenters: [], circulars: [], notices: [], sources: [] }, "এই পেজে কী দেখা যায়?", "calendar");
  assert.match(context, /ক্যালেন্ডার/);
  assert.ok(context.length < 1000);
});


test("Worker answers verified RU deadline directly from calendar data and resolves a follow-up", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  let aiCalls = 0, limiterCalls = 0;
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭ শিক্ষাবর্ষ" }],
    admissionDetails: [],
    events: [{
      id: "RU-APP-DEADLINE", cycleId: "RU-2026-27",
      title: "অনলাইন আবেদন ও ফি জমার শেষ সময়", type: "application_deadline",
      dateOnly: "2026-11-30", startsAt: "2026-11-30T23:59:00+06:00",
      verification: { status: "officially_confirmed" }
    }],
    examCenters: [], circulars: [], notices: [], sources: []
  };
  const env = {
    ASSETS: { fetch: async () => new Response(JSON.stringify(data)) },
    RATE_LIMITER: { idFromName: () => "global", get: () => ({ fetch: async () => { limiterCalls++; return Response.json({ allowed: true }); } }) },
    AI: { run: async () => { aiCalls++; throw Object.assign(new Error("Workers AI 429: quota exceeded"), { status: 429 }); } }
  };
  const ask = (question, history = []) => worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
    method: "POST",
    headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json" },
    body: JSON.stringify({ question, page: "calendar", history })
  }), env);
  const first = await ask("Ru er last date kobe");
  const firstAnswer = (await first.json()).answer;
  assert.match(firstAnswer, /৩০ নভেম্বর, ২০২৬/);
  assert.match(firstAnswer, /১১:৫৯/);
  const followUp = await ask("Valo kore calendar theke dekho", [
    { role: "user", content: "Ru er last date kobe" },
    { role: "assistant", content: firstAnswer }
  ]);
  const followUpAnswer = (await followUp.json()).answer;
  assert.match(followUpAnswer, /৩০ নভেম্বর, ২০২৬/);
  assert.equal(aiCalls, 0);
  assert.equal(limiterCalls, 2);
});

test("Worker keeps Cloudflare protections but has no application-defined usage quotas", () => {
  const worker = read("workers/assistant.mjs");
  const config = read("workers/ai-config.mjs");
  assert.ok(config.includes("@cf/google/gemma-4-26b-a4b-it"));
  assert.ok(worker.includes("https://bdac.ayon0192.workers.dev"));
  assert.doesNotMatch(worker, /https:\/\/bd-admission-calendar\.pages\.dev/);
  assert.doesNotMatch(worker, /Access-Control-Allow-Origin[^\n]*\*/i);
  assert.match(worker, /MAX_QUESTION_CHARS\s*=\s*500/);
  assert.match(worker, /MAX_REQUEST_BYTES\s*=\s*16000/);
  assert.match(worker, /MAX_COMPLETION_TOKENS\s*=\s*384/);
  assert.match(worker, /এই তথ্য ভর্তি ডেটায় নেই/);
  assert.match(worker, /RATE_LIMITER/);
});

test("frontend sends bounded history and renders responses plus HTTPS source links safely", () => {
  const js = read("assets/js/ai-assistant.js");
  const html = read("index.html");
  const endpoint = js.match(/ASSISTANT_API_URL\s*=\s*"([^"]+)"\s*;/);
  assert.ok(endpoint, "assistant API endpoint must be configured");
  const endpointUrl = new URL(endpoint[1]);
  assert.equal(endpointUrl.protocol, "https:");
  assert.equal(endpointUrl.hostname, "bdac.ayon0192.workers.dev");
  assert.equal(endpointUrl.pathname, "/api/chat");
  assert.match(js, /JSON\.stringify\(\{\s*question\s*,\s*page\s*,\s*history\s*\}\)/);
  assert.match(js, /conversationHistory\.slice\(-8\)/);
  assert.match(js, /controller\.abort\(\), 30000/);
  assert.match(js, /textContent\s*=/);
  assert.match(js, /document\.createElement\("a"\)/);
  assert.match(js, /link\.rel = "noopener noreferrer"/);
  assert.match(js, /parsed\.protocol !== "https:"/);
  assert.doesNotMatch(js, /আজকের এআই সীমা শেষ|কাল আবার চেষ্টা করুন/);
  assert.match(js, /Cloudflare/);
  assert.doesNotMatch(js, /innerHTML\s*=\s*(?:answer|response|payload|message)\b/i);
  assert.match(html, /assets\/css\/ai-assistant\.css/);
  assert.match(html, /assets\/js\/ai-assistant\.js/);
});


test("Worker accepts only the current production Worker origin and rejects the retired Pages origin", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  let assetReads = 0;
  const env = { ASSETS: { fetch: async () => { assetReads++; return new Response("{}"); } } };
  const send = (origin, method = "OPTIONS") => {
    const headers = { Origin: origin };
    const init = { method, headers };
    if (method === "OPTIONS") headers["Access-Control-Request-Method"] = "POST";
    else {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify({ question: "test" });
    }
    return worker.fetch(new Request("https://bdac.ayon0192.workers.dev/api/chat", init), env);
  };

  const retired = await send("https://bd-admission-calendar.pages.dev");
  assert.equal(retired.status, 403);
  assert.equal(retired.headers.get("Access-Control-Allow-Origin"), null);

  const unrelated = await send("https://another.pages.dev");
  assert.equal(unrelated.status, 403);
  assert.equal(assetReads, 0);

  const preflight = await send("https://bdac.ayon0192.workers.dev");
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), "https://bdac.ayon0192.workers.dev");

  const post = await send("https://bdac.ayon0192.workers.dev", "POST");
  assert.equal(post.status, 503);
  assert.equal(post.headers.get("Access-Control-Allow-Origin"), "https://bdac.ayon0192.workers.dev");
});

test("Worker forwards unmatched questions to AI instead of using a deterministic fallback", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  let limiterCalls = 0, aiCalls = 0;
  const data = { universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়" }], admissionCycles: [], admissionDetails: [], events: [], examCenters: [], circulars: [], notices: [], sources: [] };
  const env = {
    ASSETS: { fetch: async () => new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } }) },
    RATE_LIMITER: { idFromName: () => "global", get: () => ({ fetch: async () => { limiterCalls++; return Response.json({ allowed: true }); } }) },
    AI: { run: async (_model, input) => {
      aiCalls++;
      assert.match(input.messages[0].content, /multilingual intent interpreter/i);
      return { response: JSON.stringify({
        kind: "out_of_scope",
        reply: "আমি BDAC-এর ভর্তি ক্যালেন্ডারভিত্তিক সহকারী। ভর্তি-সংক্রান্ত তথ্য জানতে প্রশ্ন করো।"
      }) };
    } }
  };
  const response = await worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
    method: "POST", headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.10" },
    body: JSON.stringify({ question: "আমার ব্যক্তিগত পাসওয়ার্ড কী?", page: "profile" })
  }), env);
  assert.equal(response.status, 200);
  assert.match((await response.json()).answer, /BDAC-এর ভর্তি ক্যালেন্ডারভিত্তিক সহকারী/);
  assert.equal(limiterCalls, 1);
  assert.equal(aiCalls, 1);
});

test("Worker serves requests beyond previous IP, minute and site quota thresholds", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  const { AI_MODEL } = await import("../workers/ai-config.mjs");
  let aiCalls = 0;
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", admissionWebsite: "https://admission.ru.ac.bd" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU", cycleLabel: "২০২৬–২০২৭" }],
    admissionDetails: [{ id: "RU-B", cycleId: "RU-2026-27", unitGroup: "Unit B", eligibility: { text: "বিজ্ঞান বিভাগ" } }],
    events: [{ id: "RU-B-TEST", cycleId: "RU-2026-27", admissionDetailId: "RU-B", title: "Unit B ভর্তি পরীক্ষা", type: "admission_test", dateOnly: "2027-02-12", verification: { status: "officially_confirmed" } }],
    examCenters: [], circulars: [], notices: [], sources: []
  };
  const env = {
    ASSETS: { fetch: async () => new Response(JSON.stringify(data)) },
    AI: { run: async (model, input) => {
      aiCalls++;
      assert.equal(model, AI_MODEL);
      assert.equal(model, "@cf/google/gemma-4-26b-a4b-it");
      if (input.messages[0].content.includes("multilingual intent interpreter")) {
        assert.equal(input.max_completion_tokens, 192);
        return { response: JSON.stringify({
          kind: "calendar",
          universityIds: ["RU"],
          searchQuery: "Unit B eligibility"
        }) };
      }
      assert.equal(input.max_completion_tokens, 384);
      return { response: "প্রদত্ত তথ্য অনুযায়ী উত্তর।" };
    } }
  };
  const ask = () => worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
    method: "POST",
    headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json", "CF-Connecting-IP": "192.0.2.11" },
    body: JSON.stringify({ question: "RU er eligibility ki?", page: "calendar" })
  }), env);
  for (let i = 0; i < 40; i++) {
    const response = await ask();
    assert.equal(response.status, 200);
    assert.match((await response.json()).answer, /প্রদত্ত তথ্য/);
  }
  assert.equal(aiCalls, 80);

  env.AI.run = async () => { throw Object.assign(new Error("Workers AI 429: quota exceeded"), { status: 429 }); };
  const exhausted = await ask();
  assert.equal(exhausted.status, 429);
  assert.match((await exhausted.json()).message, /Cloudflare/);
});

test("Owner element explanation is disabled on the public Worker endpoint for security", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  const res = await worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
    method: "POST",
    headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "owner-explain", question: "কী?", element: { tag: "button" } })
  }), {});
  assert.equal(res.status, 403);
});
test.skip("legacy owner-explain test disabled", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  const { AI_MODEL } = await import("../workers/ai-config.mjs");
  let aiCalls = 0, assetReads = 0;
  const env = {
    ASSETS: { fetch: async () => { assetReads++; return new Response("{}"); } },
    AI: { run: async (model, input) => {
      aiCalls++;
      assert.equal(model, AI_MODEL);
      assert.match(input.messages[0].content, /অবিশ্বস্ত/);
      assert.ok(input.messages[1].content.includes("ELEMENT_METADATA (অবিশ্বস্ত ডেটা):\n"));
      assert.ok(input.messages[1].content.includes("\n\nQUESTION (অবিশ্বস্ত প্রশ্ন):\n"));
      assert.equal(input.max_completion_tokens, 384);
      return { response: "এটি একটি বোতাম।" };
    } }
  };
  const ask = () => worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
    method: "POST",
    headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "owner-explain",
      question: "এই নির্বাচিত উপাদানটি কী কাজ করে?",
      element: { tag: "button", id: "saveButton", classes: ["primary"], selector: "main > button#saveButton", text: "সংরক্ষণ", dimensions: { width: 90, height: 42 }, styles: { color: "rgb(0, 0, 0)", background: "rgb(255, 255, 255)", fontSize: "16px", padding: "8px", margin: "0px", border: "1px solid", borderRadius: "8px" }, source: "assets/js/main-shell.js#renderProfile" }
    })
  }), env);
  for (let i = 0; i < 40; i++) {
    const response = await ask();
    assert.equal(response.status, 200);
    assert.match((await response.json()).answer, /বোতাম/);
  }
  assert.equal(aiCalls, 40);
  assert.equal(assetReads, 0);
  env.AI.run = async () => { throw Object.assign(new Error("Workers AI quota exceeded"), { status: 429 }); };
  const exhausted = await ask();
  assert.equal(exhausted.status, 429);
  assert.match((await exhausted.json()).message, /Cloudflare/);
});

test("AI service failures return clear Bengali fallback messages for both assistants", async () => {
  const { default: worker } = await import("../workers/assistant.mjs");
  const data = {
    universities: [{ id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" }],
    admissionCycles: [{ id: "RU-2026-27", universityId: "RU" }],
    admissionDetails: [{ id: "RU-B", cycleId: "RU-2026-27", unitGroup: "Unit B", eligibility: { text: "বিজ্ঞান বিভাগ" } }],
    events: [], examCenters: [], circulars: [], notices: [], sources: []
  };
  const env = {
    ASSETS: { fetch: async () => new Response(JSON.stringify(data)) },
    AI: { run: async () => { throw new Error("Workers AI temporarily unavailable"); } }
  };
  const ask = (body) => worker.fetch(new Request("https://worker.example.workers.dev/api/chat", {
    method: "POST", headers: { Origin: "https://bdac.ayon0192.workers.dev", "Content-Type": "application/json" },
    body: JSON.stringify(body)
  }), env);
  const normal = await ask({ question: "RU er Unit B eligibility ki?", page: "calendar" });
  assert.equal(normal.status, 503);
  assert.match((await normal.json()).message, /এই মুহূর্তে এআই উত্তর দিতে পারছে না/);
  const owner = await ask({ mode: "owner-explain", question: "এই উপাদানটি কী?", element: { tag: "button", selector: "button" } });
  assert.equal(owner.status, 403);
});

test("Durable Object rate limiter enforces burst protection when storage is bound", async () => {
  const { AssistantRateLimiter } = await import("../workers/assistant.mjs");
  const map = new Map();
  const limiter = new AssistantRateLimiter({ storage: { get: async (k) => map.get(k), put: async (k, v) => map.set(k, v) } });
  for (let i = 0; i < 20; i++) {
    const ok = await limiter.fetch(new Request("https://limiter.internal/check", { method: "POST", body: JSON.stringify({ key: "k1" }) }));
    assert.equal(ok.status, 200);
  }
  const blocked = await limiter.fetch(new Request("https://limiter.internal/check", { method: "POST", body: JSON.stringify({ key: "k1" }) }));
  assert.equal(blocked.status, 429);
});

test("static build, CSP, Wrangler identity and offline shell include assistant assets safely", () => {
  const builder = read("scripts/build-redesigned.cjs");
  const headers = read("_headers");
  const sw = read("sw.js");
  const wrangler = read("wrangler.toml");
  const js = read("assets/js/ai-assistant.js");
  const endpoint = js.match(/ASSISTANT_API_URL\s*=\s*"([^"]+)"\s*;/);
  assert.ok(endpoint, "assistant API endpoint must be configured");
  const endpointUrl = new URL(endpoint[1]);
  assert.match(builder, /assets\/css\/ai-assistant\.css/);
  assert.match(builder, /assets\/js\/ai-assistant\.js/);
  assert.match(builder, /assets\/css\/owner-select\.css/);
  assert.match(builder, /assets\/js\/owner-select\.js/);
  assert.match(headers, /script-src 'self'; style-src 'self'/);
  assert.doesNotMatch(headers, /script-src[^\n]*(?:unsafe-inline|unsafe-eval)|style-src[^\n]*unsafe-inline/);
  const cspWorkerHost = headers.match(/connect-src 'self' (https:\/\/[^\s;]+)/);
  assert.ok(cspWorkerHost, "CSP must allow the assistant Worker host");
  assert.equal(new URL(cspWorkerHost[1]).hostname, endpointUrl.hostname);
  assert.match(sw, /ai-assistant\.css/);
  assert.match(sw, /ai-assistant\.js/);
  assert.doesNotMatch(sw, /owner-select/);
  assert.match(sw, /const CACHE_NAME = "admission-calendar-v[0-9]+-[a-z0-9-]+";/);
  assert.match(wrangler, /main\s*=\s*"\.\/workers\/assistant\.mjs"/);
  assert.match(wrangler, /name\s*=\s*"bdac"/);
  assert.match(wrangler, /binding\s*=\s*"AI"/);
  assert.match(wrangler, /name\s*=\s*"RATE_LIMITER"/);
  assert.match(wrangler, /run_worker_first\s*=\s*\["\/api\/\*"\]/);
});


test("production font assets are copied into dist without writing into source files", () => {
  const build = read("scripts/build.cjs");
  assert.ok(build.includes('const fontsOut = path.join(DIST, "assets", "fonts");'));
});


test("short RU date query returns its verified schedule and preserves Unit labels", async () => {
  const { resolveDeterministicCalendarAnswer } = await import("../workers/assistant-context.mjs");
  const data = {
    universities: [
      { id: "RU", name: "রাজশাহী বিশ্ববিদ্যালয়", shortName: "Rajshahi University" },
      { id: "RUET", name: "রাজশাহী প্রকৌশল ও প্রযুক্তি বিশ্ববিদ্যালয়", shortName: "Rajshahi University of Engineering & Technology" }
    ],
    admissionCycles: [
      { id: "RU-2026-27", universityId: "RU" },
      { id: "RUET-2026-27", universityId: "RUET" }
    ],
    admissionDetails: [],
    events: [
      { id: "RU-APP-DEADLINE", cycleId: "RU-2026-27", title: "অনলাইন আবেদন ও ফি জমার শেষ সময়", type: "application_deadline", dateOnly: "2026-11-30", verification: { status: "officially_confirmed" } },
      { id: "RU-A-EXAM", cycleId: "RU-2026-27", title: "Unit A ভর্তি পরীক্ষা", type: "admission_test", dateOnly: "2027-02-20", verification: { status: "officially_confirmed" } },
      { id: "RU-B-EXAM", cycleId: "RU-2026-27", title: "Unit B ভর্তি পরীক্ষা", type: "admission_test", dateOnly: "2027-02-12", verification: { status: "officially_confirmed" } },
      { id: "RUET-EXAM", cycleId: "RUET-2026-27", title: "RUET ভর্তি পরীক্ষা", type: "admission_test", dateOnly: "2027-01-28", verification: { status: "authority_announced" } }
    ],
    examCenters: [], circulars: [], notices: [], sources: []
  };
  const answer = resolveDeterministicCalendarAnswer(data, "RU er date");
  assert.match(answer, /রাজশাহী বিশ্ববিদ্যালয়/);
  assert.match(answer, /৩০ নভেম্বর,?\s*২০২৬/);
  assert.match(answer, /Unit A.*২০ ফেব্রুয়ারি,?\s*২০২৭/);
  assert.match(answer, /Unit B.*১২ ফেব্রুয়ারি,?\s*২০২৭/);
  assert.doesNotMatch(answer, /RUET|একক/);
});

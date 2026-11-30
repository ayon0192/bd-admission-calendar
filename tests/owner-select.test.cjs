"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
function read(relative) { return fs.readFileSync(path.join(ROOT, relative), "utf8"); }

test("owner mode is launched from the top-bar pencil trigger, not the AI panel", () => {
  const js = read("assets/js/owner-select.js");
  const html = read("index.html");
  const ai = read("assets/js/ai-assistant.js");
  assert.doesNotMatch(ai, /bdac-ai__select|data-owner-select-trigger|উপাদান নির্বাচন/);
  const topbarStart = html.indexOf('<header class="topbar"');
  const topbarEnd = html.indexOf("</header>", topbarStart);
  assert.ok(topbarStart >= 0 && topbarEnd > topbarStart, "topbar must exist");
  const topbar = html.slice(topbarStart, topbarEnd);
  assert.match(topbar, /id="ownerSelectToggle"[^>]*data-owner-select-trigger/);
  assert.match(topbar, /data-owner-select-ui/);
  assert.match(topbar, /id="calendarSelectionToggle"/);
  assert.doesNotMatch(topbar, /<span>নির্বাচন<\/span>/);
  assert.match(topbar, /id="selectionFilterCount"/);
  assert.ok(js.includes('document.querySelectorAll("[data-owner-select-trigger]")'));
  assert.ok(js.includes("triggers.forEach((trigger) => {"));
  assert.match(js, /ACTIVATION_TAPS\s*=\s*7/);
  assert.match(js, /data-owner-select-ui/);
  assert.match(js, /isOwnerUiTarget/);
  assert.match(js, /document\.addEventListener\(["']click["'],\s*captureSelectionClick,\s*true\)/);
  assert.match(js, /preventDefault\(\)/);
  assert.match(js, /stopImmediatePropagation\(\)/);
  assert.match(js, /bdac-owner-select-active/);
});
test("selected elements expose safe DOM and computed-style metadata without reading private input or notes", () => {
  const js = read("assets/js/owner-select.js");
  for (const field of ["tag", "id", "classes", "selector", "text", "dimensions", "color", "background", "fontSize", "padding", "margin", "border", "borderRadius", "source"]) {
    assert.match(js, new RegExp(field));
  }
  assert.match(js, /PRIVATE_TEXT_SELECTOR\s*=\s*"input,\s*textarea,\s*select/);
  assert.match(js, /contenteditable/);
  assert.match(js, /data-private/);
  assert.match(js, /\.note/);
  assert.doesNotMatch(js, /localStorage/);
  assert.match(js, /closest\(["']\[data-source\]["']\)/);
});

test("outer and inner traversal, browser-first explanation, optional AI and browser-generated prompt are present", () => {
  const js = read("assets/js/owner-select.js");
  assert.match(js, /বাইরের স্তরে যাও/);
  assert.match(js, /ভেতরের স্তরে যাও/);
  assert.match(js, /explainLocally/);
  assert.match(js, /এটা কী\?/);
  assert.match(js, /AI দিয়ে ব্যাখ্যা/);
  assert.match(js, /30000/);
  assert.ok(js.includes('const ASSISTANT_API_URL = "https://bdac.ayon0192.workers.dev/api/chat";'));
  assert.ok(js.includes('action === "explain" && selectedInfo) setOutput(explainLocally(selectedInfo))'));
  assert.ok(js.includes('else if (action === "ai") explainWithAI();'));
  assert.match(js, /buildChatGptPrompt/);
  assert.match(js, /ayon0192\/bd-admission-calendar/);
  assert.match(js, /বেস শাখা: main/);
  assert.match(js, /কাজের আগে main-এর সর্বশেষ অবস্থা নিয়ে সেখান থেকে নতুন আলাদা feature branch তৈরি করবে/);
  assert.match(js, /data\/admission-records\.json/);
  assert.match(js, /Pull Request/);
  assert.match(js, /node --test/);
  assert.match(js, /navigator\.clipboard\.writeText/);
  assert.doesNotMatch(js, /fetch\([^)]*prompt/i);
});

test("selection mode supports four arrow keys and matching toolbar controls", () => {
  const js = read("assets/js/owner-select.js");
  for (const pattern of [
    /ArrowLeft:\s*goPreviousSibling/,
    /ArrowUp:\s*goOuter/,
    /ArrowDown:\s*goInner/,
    /ArrowRight:\s*goNextSibling/
  ]) assert.match(js, pattern);
  assert.match(js, /function goPreviousSibling\(\)/);
  assert.match(js, /function goNextSibling\(\)/);
  assert.match(js, /document\.addEventListener\(["']keydown["'],\s*handleSelectionArrowKeys,\s*true\)/);
  for (const action of ["previous", "outer", "inner", "next"]) {
    assert.match(js, new RegExp('data-action="' + action + '"'));
  }
  assert.match(js, /আগে পৃষ্ঠার কোনো উপাদানে ট্যাপ করে নির্বাচন করো/);
});

test("browser explanations and prompts normalize whitespace and contain real line breaks", () => {
  const js = read("assets/js/owner-select.js");
  assert.ok(js.includes('.replace(/\\s+/g, " ")'));
  assert.ok(js.includes('return lines.join("\\n");'));
  assert.ok(js.includes('].join("\\n");'));
  assert.match(js, /Cloudflare/);
  assert.match(js, /response\.status === 429/);
  assert.doesNotMatch(js, /fetch\([^)]*prompt/i);
});

test("ChatGPT prompt has the required eight sections in order, preserves owner text, and records selection-time screen and theme", () => {
  const js = read("assets/js/owner-select.js");
  const sections = [
    "১) প্রকল্পের প্রসঙ্গ",
    "২) মালিকের ইচ্ছা",
    "৩) নির্বাচিত উপাদান",
    "৪) বর্তমান স্টাইল",
    "৫) সম্ভাব্য ফাইল",
    "৬) সেকশন চিহ্ন",
    "৭) পরিবর্তনের নিয়ম",
    "৮) বাস্তবায়নের নির্দেশ"
  ];
  let previous = -1;
  for (const section of sections) {
    const index = js.indexOf('"' + section + '"');
    assert.ok(index > previous, section + " must appear in the required order");
    previous = index;
  }
  assert.match(js, /"রিপোজিটরি: ayon0192\/bd-admission-calendar"/);
  assert.match(js, /"বেস শাখা: main"/);
  assert.match(js, /intentInput\.value;\s*if \(!intent\.trim\(\)\)/);
  assert.doesNotMatch(js, /"মালিকের ইচ্ছা"[\s\S]{0,100}intent\.trim\(\)/);
  assert.match(js, /নির্বাচনের সময় স্ক্রিন:/);
  assert.match(js, /viewportWidth/);
  assert.match(js, /dataset\.theme === "dark"/);
  assert.match(js, /কম্পিউটেড স্টাইল:/);
  assert.match(js, /অবস্থান:/);
  assert.match(js, /data-source \/ কোড মার্কার:/);
  assert.match(js, /বর্তমান DOM ও কোড পুনরায় যাচাই/);
});

test("Selector metadata excludes every Owner Select Mode class from selected classes and every selector-path ancestor", () => {
  const js = read("assets/js/owner-select.js");
  assert.match(js, /function isOwnerSelectClass\(name\)/);
  assert.match(js, /name === "bdac-owner-select-active"/);
  assert.match(js, /name\.startsWith\(OWNER_SELECT_CLASS_PREFIX\)/);
  assert.match(js, /OWNER_SELECT_CLASSES = new Set\(\["owner-select-trigger"\]\)/);
  assert.match(js, /function publicElementClasses\(element\)/);
  assert.match(js, /const classes = publicElementClasses\(current\)/);
  assert.match(js, /classes: publicElementClasses\(element\)/);
  assert.doesNotMatch(js, /filter\(\(name\) => name !== HIGHLIGHT_CLASS\)/);
  assert.match(js, /!isOwnerUiTarget\(node\)/);
});

test("main page sections carry source markers and toolbar markup is isolated", () => {
  const html = read("index.html");
  for (const id of ["page-dashboard", "page-calendar", "page-universities", "page-info", "page-notices", "page-profile"]) {
    assert.match(html, new RegExp('id="' + id + '"[^>]*data-source='));
  }
  assert.match(html, /data-source="assets\/js\/main-shell\.js#renderDashboard/);
  assert.match(html, /data-source="assets\/js\/main-shell\.js#renderCalendar/);
  assert.match(html, /assets\/css\/owner-select\.css/);
  assert.match(html, /assets\/js\/owner-select\.js/);
  assert.match(read("assets/css/owner-select.css"), /bdac-owner-select-highlight/);
  assert.match(read("assets/css/main-shell.css"), /\.owner-select-trigger/);
});

test("owner mode assets are included in build output and offline cache with a new cache version", () => {
  const builder = read("scripts/build-redesigned.cjs");
  const build = read("scripts/build.cjs");
  const sw = read("sw.js");
  assert.match(builder, /assets\/css\/owner-select\.css/);
  assert.match(builder, /assets\/js\/owner-select\.js/);
  const cacheVersion = build.match(/admission-calendar-v[0-9]+-[a-z0-9-]+/);
  assert.ok(cacheVersion, "build must declare a versioned offline shell cache");
  assert.ok(sw.includes(cacheVersion[0]), "service worker and production build must use the same cache version");
  assert.match(sw, /owner-select\.css/);
  assert.match(sw, /owner-select\.js/);
});

"use strict";
const fs = require("node:fs");
const path = require("node:path");

const staged = new Map();
function read(rel) {
  if (staged.has(rel)) return staged.get(rel);
  return fs.readFileSync(path.join(__dirname, rel), "utf8");
}
function stage(rel, content) { staged.set(rel, content); }
function commitAll() {
  for (const [rel, content] of staged.entries()) {
    fs.writeFileSync(path.join(__dirname, rel), content, "utf8");
    console.log("Updated:", rel);
  }
}
function replaceExact(str, find, rep, label) {
  if (!str.includes(find)) throw new Error("Pattern not found: " + label);
  return str.replace(find, rep);
}

// 1. main-shell.css: readable 10px color-coded acronym pills + cross-month jump banner
let css = read("assets/css/main-shell.css");
css = replaceExact(
  css,
  `.day{height:auto;min-height:56px;padding:4px 2px;border:0;border-top:1px solid var(--border);border-right:1px solid color-mix(in srgb,var(--border) 50%,transparent);display:grid;grid-template-rows:32px auto;justify-items:center;align-content:start;gap:3px}
.day:nth-child(7n){border-right:0}
.day-dots{display:flex!important;flex-direction:row!important;flex-wrap:wrap;align-items:center;justify-content:center;gap:3px;min-height:14px;width:auto}
.day-dots .cal-dot{font-size:9px;min-width:9px;height:10px;line-height:10px}
.day-events{display:none}`,
  `.day{height:auto;min-height:64px;padding:4px 2px;border:0;border-top:1px solid var(--border);border-right:1px solid color-mix(in srgb,var(--border) 50%,transparent);display:grid;grid-template-rows:30px auto;justify-items:stretch;align-content:start;gap:3px}
.day:nth-child(7n){border-right:0}
.day-select{justify-self:center}
.day-dots{display:grid!important;gap:2px;min-height:14px;width:100%}
.day-pill{display:block;width:100%;padding:2px 3px;border-radius:4px;font-size:10px;line-height:1.15;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--soft);color:var(--text)}
.day-pill.open{background:var(--ok-bg);color:var(--ok-fg)}
.day-pill.deadline{background:var(--near-bg);color:var(--near-fg)}
.day-pill.admit{background:var(--done-bg);color:var(--done-fg)}
.day-pill.exam{background:var(--info-bg);color:var(--info-fg)}
.day-pill.result{background:var(--maybe-bg);color:var(--maybe-fg)}
.day-more{font-size:10px;line-height:1.1;text-align:center;color:var(--text-2);font-weight:600}
.day-events{display:none}
.cal-month-jump{display:grid;gap:8px;padding:12px 14px;border:1px solid var(--border);border-radius:14px;background:var(--soft);margin-bottom:8px}
.cal-month-jump p{margin:0;font-size:14px;color:var(--text)}
.cal-month-chips{display:flex;flex-wrap:wrap;gap:8px}
.cal-month-chip{min-height:44px;padding:6px 12px;border:1px solid var(--primary);border-radius:999px;background:var(--card);color:var(--primary-strong);font-size:14px;font-weight:600}`,
  "css month pills & jump banner"
);
stage("assets/css/main-shell.css", css);

// 2. main-shell.js: acronym pills, cross-month jumper, and 7-tap secret footer owner-select loader
let js = read("assets/js/main-shell.js");
js = replaceExact(
  js,
  ` if(state.view==="month"){
  const grid=monthGridCells(state.year,state.month,CALENDAR_WEEK_START);
  const selected=state.selectedDate||state.year+"-"+String(state.month).padStart(2,"0")+"-01";
  const calendar='<div class="calendar-wrap"><div class="calendar-head">'+weekDayHeaders(CALENDAR_WEEK_START).map(x=>'<span>'+x+'</span>').join("")+'</div><div class="calendar-days">'+grid.cells.map(c=>{
   const dots=ev.slice(0,3).map(x=>{const sh=eventTypeShape(x.type);return '<i class="cal-dot '+sh.cls+'" aria-hidden="true">'+sh.sym+'</i>';}).join("")+(ev.length>3?'<span class="day-more">+'+(ev.length-3).toLocaleString("bn-BD")+'</span>':"");
   const desktopEvents=ev.slice(0,2).map(x=>{const sh=eventTypeShape(x.type),unit=calendarUnitShort(x.unit);return '<button type="button" class="day-event '+sh.cls+'" data-select-date="'+c.key+'">'+esc((x.universityId||"")+(unit&&unit!=="সব"?" · "+unit:"")+" ("+calendarEventShort(x.type)+")")+'</button>';}).join("")+(ev.length>2?'<span class="day-more">+'+(ev.length-2).toLocaleString("bn-BD")+' আরও</span>':"");
   return '<div class="day'+(c.inMonth?"":" muted-day")+'"><button type="button" class="day-select" data-select-date="'+c.key+'" aria-current="'+(c.key===todayKey?"date":"false")+'" aria-pressed="'+(c.key===selected)+'" aria-label="'+esc(dateLabel(c.key))+(ev.length?", "+ev.length.toLocaleString("bn-BD")+"টি ইভেন্ট":"")+'"><span class="cal-day-num">'+c.day.toLocaleString("bn-BD")+'</span></button><div class="day-dots">'+dots+'</div><div class="day-events">'+desktopEvents+'</div></div>';
  }).join("")+'</div></div>';`,
  ` if(state.view==="month"){
  const grid=monthGridCells(state.year,state.month,CALENDAR_WEEK_START);
  const selected=state.selectedDate||state.year+"-"+String(state.month).padStart(2,"0")+"-01";
  const monthPrefix=state.year+"-"+String(state.month).padStart(2,"0");
  const hasInMonth=events.some(x=>x.date.slice(0,7)<=monthPrefix&&(x.dateEnd||x.date).slice(0,7)>=monthPrefix);
  let jumpBanner="";
  if(!hasInMonth&&events.length){
   const byMonth=new Map();
   events.forEach(x=>{const ym=x.date.slice(0,7);byMonth.set(ym,(byMonth.get(ym)||0)+1);});
   const chips=Array.from(byMonth.entries()).sort((a,b)=>a[0].localeCompare(b[0])).slice(0,6).map(([ym,cnt])=>{
    const lbl=monthLabel(Number(ym.slice(5,7)),Number(ym.slice(0,4)));
    return '<button type="button" class="cal-month-chip" data-jump-month="'+ym+'">'+esc(lbl)+' ('+cnt.toLocaleString("bn-BD")+') →</button>';
   }).join("");
   jumpBanner='<div class="cal-month-jump" role="status"><p>'+esc(monthLabel(state.month,state.year))+'-এ কোনো ইভেন্ট নেই। আপনার খোঁজা <strong>'+events.length.toLocaleString("bn-BD")+'টি ইভেন্ট</strong> রয়েছে:</p><div class="cal-month-chips">'+chips+'</div></div>';
  }
  const shortCode=x=>x.universityId==="BAUST-KHULNA"?"BAUST-K":(x.universityId||"ইভেন্ট");
  const calendar=jumpBanner+'<div class="calendar-wrap"><div class="calendar-head">'+weekDayHeaders(CALENDAR_WEEK_START).map(x=>'<span>'+x+'</span>').join("")+'</div><div class="calendar-days">'+grid.cells.map(c=>{
   const ev=events.filter(x=>eventMatchesDate(x,c.key));
   const dots=ev.slice(0,2).map(x=>{const sh=eventTypeShape(x.type);return '<span class="day-pill '+sh.cls+'" title="'+esc(x.university+" · "+(TYPE_LABEL[x.type]||""))+'">'+esc(shortCode(x))+'</span>';}).join("")+(ev.length>2?'<span class="day-more">+'+(ev.length-2).toLocaleString("bn-BD")+'</span>':"");
   const desktopEvents=ev.slice(0,2).map(x=>{const sh=eventTypeShape(x.type),unit=calendarUnitShort(x.unit);return '<button type="button" class="day-event '+sh.cls+'" data-select-date="'+c.key+'">'+esc((x.universityId||"")+(unit&&unit!=="সব"?" · "+unit:"")+" ("+calendarEventShort(x.type)+")")+'</button>';}).join("")+(ev.length>2?'<span class="day-more">+'+(ev.length-2).toLocaleString("bn-BD")+' আরও</span>':"");
   return '<div class="day'+(c.inMonth?"":" muted-day")+'"><button type="button" class="day-select" data-select-date="'+c.key+'" aria-current="'+(c.key===todayKey?"date":"false")+'" aria-pressed="'+(c.key===selected)+'" aria-label="'+esc(dateLabel(c.key))+(ev.length?", "+ev.length.toLocaleString("bn-BD")+"টি ইভেন্ট":"")+'"><span class="cal-day-num">'+c.day.toLocaleString("bn-BD")+'</span></button><div class="day-dots">'+dots+'</div><div class="day-events">'+desktopEvents+'</div></div>';
  }).join("")+'</div></div>';`,
  "month view pills & jump banner"
);
js = replaceExact(
  js,
  '  const day=e.target.closest("[data-select-date]");if(day){state.selectedDate=day.dataset.selectDate;renderCalendar();return;}',
  '  const jm=e.target.closest("[data-jump-month]");if(jm){const [jy,jmo]=jm.dataset.jumpMonth.split("-").map(Number);if(jy&&jmo){state.year=jy;state.month=jmo;const firstMatch=filteredCalendarEvents().find(x=>x.date.startsWith(jm.dataset.jumpMonth));state.selectedDate=firstMatch?firstMatch.date:(jm.dataset.jumpMonth+"-01");renderCalendar();}return;}\n  const day=e.target.closest("[data-select-date]");if(day){state.selectedDate=day.dataset.selectDate;renderCalendar();return;}',
  "jump-month handler"
);
js = replaceExact(
  js,
  "init();",
  `function bindSecretOwnerLoader(){
 const footer=document.querySelector(".footer");if(!footer)return;
 let taps=0,start=0,loaded=false;
 const load=()=>{
  if(loaded){const el=document.getElementById("bdacOwnerSelect");if(el&&el.hidden)document.dispatchEvent(new CustomEvent("bdac-owner-enable"));return;}
  loaded=true;
  if(!document.querySelector('link[href*="owner-select.css"]')){const l=document.createElement("link");l.rel="stylesheet";l.href="assets/css/owner-select.css";document.head.appendChild(l);}
  if(!document.querySelector('script[src*="owner-select.js"]')){const s=document.createElement("script");s.src="assets/js/owner-select.js";s.onload=()=>document.dispatchEvent(new CustomEvent("bdac-owner-enable"));document.head.appendChild(s);}
 };
 footer.addEventListener("click",()=>{const now=Date.now();if(now-start>2500)taps=0;if(!taps)start=now;if(++taps>=7){taps=0;load();}});
}
init();bindSecretOwnerLoader();`,
  "secret footer owner loader"
);
stage("assets/js/main-shell.js", js);

// 3. owner-select.js: support dynamic enable event + keep local-only (no public AI quota burn)
let os = read("assets/js/owner-select.js");
os = replaceExact(
  os,
  '  triggers.forEach((trigger) => {',
  '  document.addEventListener("bdac-owner-enable", enable);\n  triggers.forEach((trigger) => {',
  "owner-select dynamic event"
);
os = replaceExact(
  os,
  '    else if (action === "ai") explainWithAI();',
  '    else if (action === "ai") setOutput("নিরাপত্তার জন্য সার্ভার AI ব্যাখ্যা বন্ধ আছে; \'এটা কী?\' বা \'বদলাতে চাই\' ব্যবহার করুন।");',
  "owner-select local-only ai"
);
stage("assets/js/owner-select.js", os);

// 4. build-redesigned.cjs & smoke-test.cjs & tests
stage("scripts/build-redesigned.cjs", replaceExact(
  read("scripts/build-redesigned.cjs"),
  '  "assets/css/ai-assistant.css", "assets/js/ai-assistant.js"',
  '  "assets/css/ai-assistant.css", "assets/js/ai-assistant.js",\n  "assets/css/owner-select.css", "assets/js/owner-select.js"',
  "build-redesigned restore owner files"
));

let smoke = read("scripts/smoke-test.cjs");
smoke = replaceExact(
  smoke,
  '  "assets/js/ai-assistant.js",\n  "assets/css/ai-assistant.css",',
  '  "assets/js/ai-assistant.js",\n  "assets/css/ai-assistant.css",\n  "assets/css/owner-select.css",\n  "assets/js/owner-select.js",',
  "smoke EXPECTED owner files"
);
stage("scripts/smoke-test.cjs", smoke);

stage("tests/owner-select.test.cjs", `"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
function read(relative) { return fs.readFileSync(path.join(ROOT, relative), "utf8"); }

test("owner-select is hidden from public HTML/SW and loads on-demand via 7 footer taps", () => {
  const html = read("index.html");
  const sw = read("sw.js");
  const js = read("assets/js/main-shell.js");
  const os = read("assets/js/owner-select.js");
  const builder = read("scripts/build-redesigned.cjs");
  assert.doesNotMatch(html, /owner-select|ownerSelectToggle|data-owner-select-trigger/);
  assert.doesNotMatch(sw, /owner-select/);
  assert.match(js, /bindSecretOwnerLoader/);
  assert.match(os, /bdac-owner-enable/);
  assert.match(builder, /assets\/js\/owner-select\.js/);
});
`);

let aiTest = read("tests/ai-assistant.test.cjs");
aiTest = replaceExact(
  aiTest,
  '  assert.doesNotMatch(builder, /owner-select/);',
  '  assert.match(builder, /assets\\/css\\/owner-select\\.css/);\n  assert.match(builder, /assets\\/js\\/owner-select\\.js/);',
  "aiTest builder"
);
stage("tests/ai-assistant.test.cjs", aiTest);

let relTest = read("tests/release.test.cjs");
relTest = replaceExact(
  relTest,
  '  assert.ok(!build.FILES.includes("assets/css/owner-select.css"));\n  assert.ok(!build.FILES.includes("assets/js/owner-select.js"));',
  '  assert.ok(build.FILES.includes("assets/css/owner-select.css"));\n  assert.ok(build.FILES.includes("assets/js/owner-select.js"));',
  "relTest files"
);
stage("tests/release.test.cjs", relTest);

commitAll();
console.log("Step 1B upgrades applied cleanly!");

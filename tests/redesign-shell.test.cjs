"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const os=require("node:os");
const {integrate,extractArray}=require("../scripts/integrate-admission-data.cjs");
const root=path.resolve(__dirname,"..");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const build=fs.readFileSync(path.join(root,"scripts/build.cjs"),"utf8");
const app=fs.readFileSync(path.join(root,"assets/js/main-shell.js"),"utf8");
const css=fs.readFileSync(path.join(root,"assets/css/main-shell.css"),"utf8");
const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");

test("redesigned shell contains the six distinct requested pages",()=>{
 for(const id of ["dashboard","calendar","universities","info","notices","profile"])assert.ok(html.includes('id="page-'+id+'"'),id);
});

test("desktop sidebar and four mobile tabs navigate to the requested pages",()=>{
 assert.match(html,/<aside class="sidebar"/);
 const mobile=html.match(/<nav class="mobile-nav"[\s\S]*?<\/nav>/);
 assert.ok(mobile);
 const destinations=Array.from(mobile[0].matchAll(/data-page="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(destinations,["dashboard","calendar","universities","profile"]);
 assert.match(html,/<nav class="nav-list" aria-label="প্রধান নেভিগেশন"[^>]*>/);
 assert.match(mobile[0],/aria-label="প্রধান নেভিগেশন"/);
 assert.doesNotMatch(html,/profileShortcut/);
});

test("theme has exactly one icon-only toggle, no theme select, and persists local preference",()=>{
 assert.match(html,/<button[^>]*id="themeToggle"[^>]*>[\s\S]*?<svg[\s\S]*?<\/button>/);
 assert.doesNotMatch(html,/themeToggleSide/);
 assert.doesNotMatch(html,/themeSelect|themeProfile|paletteProfile/);
 assert.match(app,/function applyTheme\(\)/);
 assert.match(app,/button\.innerHTML=\(dark\?[\s\S]*?circle cx="12" cy="12"/);
 assert.match(app,/querySelectorAll\("\.theme-toggle"\)/);
 assert.doesNotMatch(app,/prefers-color-scheme/);
 assert.match(app,/state\.theme=current==="dark"\?"light":"dark"/);
 assert.match(app,/localStorage\.setItem\(V2_KEY/);
 assert.match(css,/\.icon-btn\{width:var\(--tap\);height:var\(--tap\)/);
 assert.match(fs.readFileSync(path.join(__dirname,"..","assets","css","tokens.css"),"utf8"),/--tap: 48px/);
});

test("official admission dataset is integrated without demo records",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 assert.ok(data.universities.length>0);
 assert.ok(data.universities.every(u=>data.admissionCycles.some(c=>c.universityId===u.id)));
 const embeddedEvents=JSON.parse(app.match(/const ADMISSION_EVENTS=(\[[\s\S]*?\]);\nconst UNIVERSITIES=/)[1]);
 const embeddedUniversities=JSON.parse(app.match(/const UNIVERSITIES=(\[[\s\S]*?\]);\nconst ADMISSION_CYCLES=/)[1]);
 const embeddedDetails=JSON.parse(app.match(/const ADMISSION_DETAILS=(\[[\s\S]*?\]);\nconst ADMISSION_CIRCULARS=/)[1]);
 assert.equal(embeddedUniversities.length,data.universities.length);
 assert.equal(embeddedEvents.length,data.events.length);
 assert.equal(embeddedDetails.length,data.admissionDetails.length);

 assert.ok(data.events.length>=40);
 assert.match(app,/const ADMISSION_EVENTS=\[\{/);
 assert.match(app,/const UNIVERSITIES=\[\{/);
 assert.match(app,/const ADMISSION_DETAILS=\[\{/);
 assert.match(app,/const ADMISSION_CYCLES=\[\{/);
 assert.ok(app.includes("BUTEX"));
 assert.match(app,/admit\.availableFromOn/);
 assert.ok(app.includes("2027-02-20"));
 assert.doesNotMatch(app,/Sample University|DEMO_EVENTS|ev-buet-exam/);
});


test("canonical admission data synchronizer reproduces the checked-in app bundle",()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"bdac-admission-sync-"));
 try{
  fs.mkdirSync(path.join(temp,"assets","js"),{recursive:true});
  fs.mkdirSync(path.join(temp,"data"),{recursive:true});
  for(const file of ["assets/js/admission-core.js","assets/js/main-shell.js","data/admission-records.json"]){
   const target=path.join(temp,file);
   fs.copyFileSync(path.join(root,file),target);
  }
  integrate(temp);
  const generated=fs.readFileSync(path.join(temp,"assets","js","main-shell.js"),"utf8");
  for(const name of ["ADMISSION_EVENTS","UNIVERSITIES","ADMISSION_CYCLES","ADMISSION_DETAILS","ADMISSION_CIRCULARS","ADMISSION_NOTICES","ADMISSION_SOURCES"]){
   assert.deepEqual(extractArray(generated,name),extractArray(app,name),name+" must match canonical JSON");
  }
 }finally{
  fs.rmSync(temp,{recursive:true,force:true});
 }
});

test("every admission route exposes official institutional and admission portal links",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const embedded=JSON.parse(app.match(/const UNIVERSITIES=(\[[\s\S]*?\]);\nconst ADMISSION_CYCLES=/)[1]);
 assert.ok(data.universities.every(x=>/^https?:\/\//.test(x.officialWebsite||"")&&/^https?:\/\//.test(x.admissionWebsite||"")));
 assert.ok(embedded.every(x=>/^https?:\/\//.test(x.officialWebsite||"")&&/^https?:\/\//.test(x.admissionWebsite||"")));
});

test("PUST 2026–27 programme seats and subject eligibility match its signed registrar notice",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const detail=data.admissionDetails.find(x=>x.id==="PUST-GST-2026-27");
 assert.equal(detail.seats,830);
 assert.equal(detail.programmes.length,21);
 assert.equal(detail.programmes.reduce((n,x)=>n+x.seats,0),830);
 assert.match(detail.seatNote,/A ইউনিট ৬২০, B ইউনিট ১০৭, C ইউনিট ১০৩/);
 assert.ok(detail.eligibility.notes.some(x=>x.includes("Pharmacy")&&x.includes("৮.০০")));
 assert.ok(detail.eligibility.notes.some(x=>x.includes("২০%")));
 const notice=data.notices.find(x=>x.id==="PUST-GST-ELIGIBILITY-2026-27");
 assert.equal(notice.reviewStatus,"reviewed");
 assert.ok(data.sources.find(x=>x.id==="src-pust-eligibility-criteria-2026-2027").url.endsWith(".pdf"));
});

test("unpublished application windows are explicitly marked independently of exam status",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const ids=["KU-A-2026-27","KU-B-2026-27","KU-C-2026-27","KU-D-2026-27","SUST-ALL-2026-27","CUET-ALL-2026-27","GST-B-2026-27","GST-C-2026-27","GST-D-2026-27","GST-A-2026-27","PUST-GST-2026-27"];
 for(const id of ids){const expected=id.startsWith("GST-")||id==="PUST-GST-2026-27"||id.startsWith("KU-")||id==="SUST-ALL-2026-27"?"officially_confirmed":"awaiting_official_notice";assert.equal(data.admissionDetails.find(x=>x.id===id).application.status,expected,id);}
 for(const id of ["KU-A-2026-27","KU-B-2026-27","KU-C-2026-27","KU-D-2026-27"]){const detail=data.admissionDetails.find(x=>x.id===id);assert.equal(detail.application.opensOn,"2026-12-10",id);assert.equal(detail.application.closesOn,"2027-01-10",id);}
 assert.equal(data.events.find(x=>x.id==="KU-WAITLIST-ADMISSION").dateOnly,"2027-03-31");
 assert.match(app,/missingFieldLabel\(a\.status\|\|d\.status,"applicable"\)/);
});

test("source reliability and updated BUET/MIST/SUST/JnU schedules are preserved",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const event=id=>data.events.find(x=>x.id===id);
 const notice=id=>data.notices.find(x=>x.id===id);
 assert.equal(data.admissionCycles.find(x=>x.id==="BUET-2026-27").verification.status,"officially_confirmed");
 assert.equal(event("BUET-APP-OPEN").startsAt,"2026-12-01T10:00:00+06:00");
 assert.equal(event("BUET-APP-OPEN").verification.status,"officially_confirmed");
 assert.equal(event("BUET-EXAM").dateOnly,"2027-02-01");
 assert.equal(event("BUET-EXAM").verification.status,"officially_confirmed");
 assert.equal(event("BUET-APP-DEADLINE").verification.status,"officially_confirmed");
 assert.equal(data.admissionCycles.find(x=>x.id==="SUST-2026-27").verification.status,"officially_confirmed");
 assert.ok(data.events.filter(x=>x.cycleId==="SUST-2026-27"&&x.type==="admission_test").every(x=>x.verification.status==="officially_confirmed"));
 const sust=data.admissionDetails.find(x=>x.id==="SUST-ALL-2026-27");
 assert.equal(sust.application.status,"officially_confirmed");
 assert.equal(sust.application.opensOn,"2026-12-17");
 assert.equal(sust.application.closesAt,"2027-01-02T23:59:00+06:00");
 assert.equal(event("SUST-EXAM-DAY-1").startsAt,"2027-01-17T14:30:00+06:00");
 assert.equal(event("SUST-EXAM-DAY-2").startsAt,"2027-01-18T14:30:00+06:00");
 assert.equal(notice("SUST-RESCHEDULE-REPORT-ONLY-2026-27").reviewStatus,"reviewed");
 assert.equal(notice("JU-REVISED-CIRCULAR-2026-27").reviewStatus,"reviewed");
 assert.equal(data.admissionDetails.filter(x=>x.cycleId==="JU-2026-27").reduce((n,x)=>n+(x.seats||0),0),1848);
 assert.equal(notice("JnU-APPLICATION-LAUNCH-NEWS-2026-27").reviewStatus,"reviewed");
 assert.equal(event("JnU-APP-OPEN").dateOnly,"2026-11-25");
 assert.equal(event("JnU-APP-OPEN").startsAt,"2026-11-25T12:00:00+06:00");
 assert.equal(event("JnU-APP-OPEN").verification.status,"officially_confirmed");
 assert.ok(data.admissionDetails.filter(x=>x.cycleId==="JnU-2026-27").every(x=>["officially_confirmed","pending_review"].includes(x.verification.status)&&x.eligibility.secondTimeAllowed===false&&JSON.stringify(x.eligibility.eligibleHscYears)==="[2026]"));
 const ru=data.admissionDetails.filter(x=>x.cycleId==="RU-2026-27").sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual(ru.map(x=>x.application.feeBDT),[1320,1100,1320]);
 assert.deepEqual(ru.map(x=>x.seats),[1876,544,1536]);
 assert.equal(notice("RU-ADMIT-CARD-TO-BE-ANNOUNCED-2026-27").reviewStatus,"reviewed");
 assert.equal(notice("RU-POST-TEST-STAGES-2026-27").reviewStatus,"needs_review");
});
test("programme lists render both string names and structured name/seat records without undefined labels",()=>{
 assert.match(app,/d\.programmes\.map\(p=>typeof p==="string"\?/);
 assert.match(app,/esc\(p&&p\.name\|\|"বিভাগের নাম প্রকাশিত নয়"\)/);
 assert.doesNotMatch(app,/d\.programmes\.map\(p=>'<li>'\+esc\(p\.name\)/);
});

test("admission details display center-specific fees, eligibility notes, seat notes and exam logistics",()=>{
 assert.match(app,/a\.feeNote/);
 assert.match(app,/g\.notes/);
 assert.match(app,/d\.seatNote/);
 assert.match(app,/e\.venue/);
 assert.match(app,/e\.format/);
});
test("latest official admission lifecycle updates are embedded in the production bundle",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const embeddedEvents=JSON.parse(app.match(/const ADMISSION_EVENTS=(\[[\s\S]*?\]);\nconst UNIVERSITIES=/)[1]);
 const embeddedDetails=JSON.parse(app.match(/const ADMISSION_DETAILS=(\[[\s\S]*?\]);\nconst ADMISSION_CIRCULARS=/)[1]);
 const kuet=embeddedDetails.find(x=>x.id==="KUET-ALL-2026-27");
 const agri=embeddedDetails.find(x=>x.id==="AGRI-ALL-2026-27");
 const ruet=data.admissionDetails.find(x=>x.id==="RUET-ALL-2026-27");
 const ruetOpen=embeddedEvents.find(x=>x.id==="RUET-APP-OPEN");
 const ruetClose=embeddedEvents.find(x=>x.id==="RUET-APP-DEADLINE");
 assert.equal(ruet.application.opensAt,"2026-12-12T10:00:00+06:00");
 assert.equal(ruet.application.closesAt,"2027-01-07T17:00:00+06:00");
 assert.equal(ruetOpen.date,"2026-12-12");
 assert.equal(ruetClose.date,"2027-01-07");
 assert.equal(ruetOpen.status,"officially_confirmed");
 assert.equal(ruetClose.status,"officially_confirmed");
 assert.equal(ruetOpen.verified,true);
 assert.equal(ruetClose.verified,true);
 assert.ok(embeddedEvents.filter(x=>x.status==="authority_announced").every(x=>x.verified===false),"Tier 3 authority-reported dates must remain provisional, not Verified.");
 assert.ok(embeddedEvents.some(x=>x.id==="KUET-APP-OPEN"));
 assert.ok(embeddedEvents.some(x=>x.id==="KUET-ELIGIBLE-LIST"));
 assert.ok(embeddedEvents.some(x=>x.id==="AGRI-RESULT"));
 assert.equal(kuet.application.feeNote,data.admissionDetails.find(x=>x.id==="KUET-ALL-2026-27").application.feeNote);
 assert.equal(agri.application.feeBDT,1600);
 assert.equal(embeddedDetails.find(x=>x.id==="MIST-A-2026-27").status,"officially_confirmed");
  assert.equal(embeddedEvents.find(x=>x.id==="BUET-EXAM").date,"2027-02-01");
});


test("BUTEX application opening date follows the official 30 November postponement notice",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const detail=data.admissionDetails.find(x=>x.id==="BUTEX-ALL-2026-27");
 const event=data.events.find(x=>x.id==="BUTEX-APP-OPEN");
 const notice=data.notices.find(x=>x.id==="BUTEX-APPLICATION-START-POSTPONED-2026-27");
 assert.equal(detail.application.opensOn,"2026-12-10");
 assert.equal(detail.application.opensAt,undefined);
 assert.equal(event.dateOnly,"2026-12-10");
 assert.equal(event.startsAt,undefined);
 assert.equal(notice.reviewStatus,"reviewed");
 assert.equal(notice.sourceId,"src-butex-application-postponement");
});

test("DU unit guideline publication is recorded while exact eligibility remains Pending Review",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const rows=[
  ["DU-SCI-2026-27","src-du-guideline-science-2026-27","DU-GUIDELINE-SCIENCE-2026-27"],
  ["DU-ALSS-2026-27","src-du-guideline-alss-2026-27","DU-GUIDELINE-ALSS-2026-27"],
  ["DU-BUS-2026-27","src-du-guideline-business-2026-27","DU-GUIDELINE-BUSINESS-2026-27"],
  ["DU-FINE-2026-27","src-du-guideline-fine-arts-2026-27","DU-GUIDELINE-FINE-ARTS-2026-27"],
  ["DU-IBA-2026-27","src-du-guideline-iba-2026-27","DU-GUIDELINE-IBA-2026-27"]
 ];
 for(const [detailId,sourceId,noticeId] of rows){
  const detail=data.admissionDetails.find(x=>x.id===detailId);
  const source=data.sources.find(x=>x.id===sourceId);
  const notice=data.notices.find(x=>x.id===noticeId);
  assert.equal(detail.verification.status,"officially_confirmed");
  assert.ok(detail.verification.sources.some(x=>x.sourceId===sourceId));
  assert.equal(source.sourceType,"official_admission_portal");
  assert.equal(notice.publishedAt,null);
  assert.ok(notice.summary.includes("11 November 2026"));
  assert.equal(notice.reviewStatus,"reviewed");
 }
});

test("official DU fees, BUTEX admit-card period and medical admit-card dates are represented",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 const butex=data.events.find(x=>x.id==="BUTEX-ADMIT-PERIOD");
 assert.deepEqual(butex.dateRange,{startsOn:"2027-01-17",endsOn:"2027-01-24"});
 assert.equal(data.events.find(x=>x.id==="BUTEX-SHORTLIST").verification.status,"officially_confirmed");
 assert.deepEqual(["DU-IBA-2026-27","DU-SCI-2026-27","DU-ALSS-2026-27","DU-FINE-2026-27","DU-BUS-2026-27"].map(id=>data.admissionDetails.find(x=>x.id===id).application.feeBDT),[1500,1200,1200,1400,1200]);
 assert.ok(data.admissionDetails.find(x=>x.id==="MBBS-ALL-2026-27").exam.admitCard.availableFrom);
 assert.ok(data.admissionDetails.find(x=>x.id==="BDS-ALL-2026-27").exam.admitCard.availableFrom);
 assert.ok(data.admissionDetails.find(x=>x.id==="AFMC-ALL-2026-27").exam.admitCard.availableFrom);
});


test("JnU final eligibility data is rendered",()=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,"data/admission-records.json"),"utf8"));
 assert.ok(data.admissionDetails.filter(x=>x.cycleId==="JnU-2026-27").every(x=>["officially_confirmed","pending_review"].includes(x.verification.status)&&x.eligibility.secondTimeAllowed===false));
 assert.equal(data.events.find(x=>x.id==="JnU-APP-OPEN").verification.status,"officially_confirmed");
 assert.match(app,/g\.groupSpecificRequirements/);
});

test("application bootstrap globals are declared before route initialization",()=>{
 const names=["TYPE_LABEL","TYPE_ORDER","todayKey","state","PAGE_TITLES","ROUTES","PAGE_HASH","INFO_TO_UNI_TAB","VALID_UNI_TABS"];
 const routeStart=app.indexOf("function hashParts()");
 assert.ok(routeStart>0,"route initialization entry point must exist");
 for(const name of names){
  const declaration=new RegExp("^const "+name+"\\s*=","m");
  const index=app.search(declaration);
  assert.ok(index>=0,name+" must be declared in the application bundle");
  assert.ok(index<routeStart,name+" must be initialized before route parsing and app startup");
 }
});

test("calendar retains list and month, search and event filters while empty",()=>{
 assert.match(app,/state\.view==="month"/);
 assert.match(app,/state\.view==="month"/); assert.match(app,/state\.view==="list"/);
 assert.match(app,/class="event-list"/);
 assert.match(app,/id="calendarSearch"/);
 assert.match(app,/renderMultiFilter\("calendar","eventTypeIds"/);
});

test("prototype ribbons, simulated controls and demo-only sections are removed",()=>{
 assert.doesNotMatch(html,/demo-ribbon|demo-tools|compareModal|paletteProfile|themeSelect/i);
 assert.doesNotMatch(app,/DEMO_EVENTS|ev-buet-exam|createDemoReminder|demo-ribbon|demo-tools|themeSelect|compareModal/i);
});

test("no inline scripts or styles; CSP remains self-hosted",()=>{
 assert.doesNotMatch(html,/<script\b(?![^>]*\bsrc=)/i);
 assert.doesNotMatch(html,/<style\b|\sstyle\s*=/i);
 const headers=fs.readFileSync(path.join(root,"_headers"),"utf8");
 assert.match(headers,/script-src 'self'/);
 assert.match(headers,/style-src 'self'/);
});

test("offline shell uses redesigned assets without an unavailable realtime backend",()=>{
 assert.match(app,/navigator\.serviceWorker\.register\("sw\.js"/);
 assert.doesNotMatch(app,/WebSocket|connectRealtime|scheduleRealtimeReconnect|\/api\/updates\/socket/);
 const assetVersion=build.match(/const assetVersion = "([^"]+)"/)?.[1];
 assert.ok(assetVersion);
 assert.ok(sw.includes("main-shell.css?v="+assetVersion));
 assert.ok(sw.includes("main-shell.js?v="+assetVersion));
 assert.match(sw,/assets\/js\/release-updates\.js\?v=20261128-polling-1/);
 assert.match(sw,/addEventListener\("push"/);
 assert.match(sw,/addEventListener\("notificationclick"/);
 assert.match(sw,/admission-records\.json/);assert.match(sw,/DATA_CACHE/);
});

test("calendar has university, unit and event type as independent multi-select filters",()=>{
 assert.match(app,/renderMultiFilter\("calendar","universityIds","বিশ্ববিদ্যালয়"/);
 assert.match(app,/renderMultiFilter\("calendar","unitIds","ইউনিট \/ প্রোগ্রাম"/);
 assert.match(app,/renderMultiFilter\("calendar","eventTypeIds","ইভেন্টের ধরন"/);
 assert.match(app,/function matchesAdmissionFilters\(/);
 assert.match(app,/calendarFilters\.universityIds/);
 assert.match(app,/calendarFilters\.unitIds/);
 assert.match(app,/calendarFilters\.eventTypeIds/);
 assert.match(app,/data-multi-filter-action="all"/);
 assert.match(app,/data-multi-filter-reset="calendar"/);
});
test("notifications stay disabled without automatic permission requests",()=>{
 assert.match(app,/localStorage\.setItem\(V2_KEY/);
 assert.doesNotMatch(app,/new Notification\(/);
 assert.match(app,/serviceWorker\.ready/);
});
test("multi-select filter matching combines categories and preserves cycle-wide events",()=>{
 const start=app.indexOf("function matchesAdmissionFilters(");
 const end=app.indexOf("\nfunction renderMultiFilter(",start);
 assert.ok(start>=0&&end>start);
 const matcher=app.slice(start,end);
 assert.match(matcher,/groups\.length&&!groups\.includes/);
 assert.match(matcher,/universities\.length&&!universities\.includes/);
 assert.match(matcher,/cycles\.length&&!cycles\.includes/);
 assert.match(matcher,/units\.length/);
 assert.match(matcher,/types\.length&&!types\.includes/);
 assert.match(matcher,/event\.appliesToAllUnits===true/);
});

test("Bengali numerals use a clean Tiro Bangla font stack",()=>{
 const tokens=fs.readFileSync(path.join(root,"assets/css/tokens.css"),"utf8");
 assert.match(tokens,/--font-sans:\s*"Tiro Bangla"/);
});

test("topbar keeps clean theme toggle and calendar filter trigger",()=>{
 const start=html.indexOf('<header class="topbar"');
 const end=html.indexOf("</header>",start);
 assert.ok(start>=0&&end>start,"topbar should exist");
 const topbar=html.slice(start,end);
 const theme=topbar.indexOf('id="themeToggle"');
 const filters=topbar.indexOf('id="calendarSelectionToggle"');
 assert.ok(filters>=0&&theme>filters,"theme toggle and calendar filter should be present in topbar");
 assert.doesNotMatch(topbar,/id="ownerSelectToggle"|M5 3l14 10/);
 assert.match(topbar,/aria-label="ক্যালেন্ডার ফিল্টার খোলো"/);
 assert.match(topbar,/id="selectionFilterCount"/);
});
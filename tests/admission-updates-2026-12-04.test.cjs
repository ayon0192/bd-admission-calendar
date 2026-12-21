"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const data=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/admission-records.json"),"utf8"));
const {buildEmbeddedData}=require("../scripts/integrate-admission-data.cjs");
const embedded=buildEmbeddedData(data);
const embeddedDetail=id=>embedded.ADMISSION_DETAILS.find(x=>x.id===id);
const embeddedCycle=id=>embedded.ADMISSION_CYCLES.find(x=>x.id===id);
const by=(collection,id)=>data[collection].find(x=>x.id===id);
const event=id=>by("events",id);
const detail=id=>by("admissionDetails",id);

test("BAU and SAU retain their seats while sharing the canonical Agricultural Cluster schedule",()=>{
 assert.equal(by("universities","SAU").institutionGroup,"specialized_public_institution");
 assert.equal(by("admissionCycles","SAU-2026-27").universityId,"SAU");
 for(const [id,seats] of [["BAU-AGRI-2026-27",1066],["SAU-AGRI-2026-27",705]]) {
  const raw=detail(id);
  assert.equal(raw.seats,seats);
  assert.equal(raw.sharedScheduleId,"AGRI-ALL-2026-27");
  for(const key of ["application","exam","eligibility","circularIds"])assert.equal(Object.hasOwn(raw,key),false);
  const rendered=embeddedDetail(id);
  assert.equal(rendered.seats,seats);
  assert.equal(rendered.application.feeBDT,1600);
  assert.equal(rendered.application.opensOn,"2026-11-25");
  assert.equal(rendered.exam.startsAt,"2027-01-02T11:00:00+06:00");
  assert.equal(rendered.exam.format,"100 MCQ; 60 minutes; −0.25 per wrong answer");
  assert.equal(rendered.eligibility.minimumCombinedGpa,8);
  assert.deepEqual(rendered.circularIds,["AGRI-CIRCULAR-2026-27"]);
 }
});

test("BUET's 22 November final circular confirms the revised exam and application milestones",()=>{
 assert.equal(by("admissionCycles","BUET-2026-27").verification.status,"officially_confirmed");
 assert.equal(detail("BUET-ALL-2026-27").verification.status,"officially_confirmed");
 assert.equal(detail("BUET-ALL-2026-27").seats,1309);
 assert.equal(detail("BUET-ALL-2026-27").seatNote,"মোট ১,৩০৯টি আসন: সাধারণ ১,৩০৫টি + সংরক্ষিত ৪টি।");
 assert.equal(detail("BUET-ALL-2026-27").exam.dateOnly,"2027-02-01");
 assert.equal(detail("BUET-ALL-2026-27").exam.shortlistLimit,10000);
 assert.equal(event("BUET-APP-OPEN").startsAt,"2026-12-01T10:00:00+06:00");
 assert.equal(event("BUET-APP-OPEN").verification.status,"officially_confirmed");
 assert.equal(event("BUET-APP-DEADLINE").startsAt,"2027-01-07T15:00:00+06:00");
 assert.equal(event("BUET-APP-DEADLINE").verification.status,"officially_confirmed");
 assert.equal(event("BUET-FEE-DEADLINE").startsAt,"2027-01-08T15:00:00+06:00");
 assert.equal(event("BUET-FEE-DEADLINE").verification.status,"officially_confirmed");
 assert.equal(event("BUET-EXAM").dateOnly,"2027-02-01");
 assert.equal(event("BUET-EXAM").verification.status,"officially_confirmed");
 assert.equal(event("BUET-EXAM").startsAt,undefined);
 assert.equal(event("BUET-SHORTLIST").dateOnly,"2027-01-16");
 assert.equal(event("BUET-SHORTLIST").verification.status,"tentative");
 assert.equal(event("BUET-RESULT"),undefined);
 assert.equal(by("notices","BUET-FINAL-CIRCULAR-2026-11-22").reviewStatus,"reviewed");
});

test("RUET official signed circular confirms published milestones while tentative dates stay provisional",()=>{
 assert.equal(by("admissionCycles","RUET-2026-27").verification.status,"officially_confirmed");
 assert.equal(detail("RUET-ALL-2026-27").verification.status,"officially_confirmed");
 assert.equal(detail("RUET-ALL-2026-27").application.feeBDT,undefined);
 assert.doesNotMatch(detail("RUET-ALL-2026-27").application.feeNote,/Pending Review/);
 assert.ok(detail("RUET-ALL-2026-27").application.feeNote.includes("১,৫০০")&&detail("RUET-ALL-2026-27").application.feeNote.includes("১,৭০০"));
 assert.ok(data.sources.some(x=>x.id==="src-ruet-official-fees-2026-12-02"&&x.sourceType==="official_university_notice"));
 assert.equal(by("notices","RUET-FULL-CIRCULAR-2026-12-03").reviewStatus,"reviewed");
 assert.equal(by("notices","RUET-POST-TEST-STAGES-2026-27").reviewStatus,"reviewed");
 assert.ok(data.sources.some(x=>x.id==="src-ruet-current-admission-portal"&&x.sourceType==="official_admission_portal"));
 assert.ok(data.sources.some(x=>x.id==="src-ruet-official-circular-2026-12-02" && x.sourceType==="official_university_notice"));
 assert.equal(data.circulars.find(x=>x.id==="RUET-CIRCULAR-2026-27").documentUrl,"https://admission.ruet.ac.bd/notices/uploads/2026/02-12-26_Admission_Notice-2026-27_compressed-1-6349d0.pdf");
 assert.equal(detail("RUET-ALL-2026-27").seats,1235);
 assert.equal(event("RUET-APP-OPEN").startsAt,"2026-12-12T10:00:00+06:00");
 assert.equal(event("RUET-APP-OPEN").verification.sources[0].sourceId,"src-ruet-current-admission-portal");
  assert.equal(detail("RUET-ALL-2026-27").programmes.reduce((n,x)=>n+x.seats,0),1230);
  assert.ok(detail("RUET-ALL-2026-27").programmes.some(x=>x.name==="Ceramic and Metallurgical Engineering"));
 assert.equal(event("RUET-FEE-DEADLINE").startsAt,"2027-01-10T12:00:00+06:00");
 assert.equal(event("RUET-SHORTLIST").startsAt,"2027-01-14T17:00:00+06:00");
 assert.equal(event("RUET-SEAT-PLAN").startsAt,"2027-01-17T17:00:00+06:00");
 assert.equal(event("RUET-ADMIT-OPEN").startsAt,"2027-01-20T17:00:00+06:00");
 assert.equal(event("RUET-EXAM").endsAt,"2027-01-28T13:15:00+06:00");
 assert.equal(event("RUET-RESULT").dateOnly,"2027-02-08");
 assert.equal(event("RUET-SHORTLIST").verification.status,"tentative");
 assert.equal(event("RUET-RESULT").verification.status,"tentative");
});

test("MIST 2 December official revised notice records fees, eligibility and examination formats",()=>{
 assert.equal(detail("MIST-D-2026-27").seats,240);
 assert.equal(detail("MIST-D-2026-27").programmes.reduce((n,p)=>n+p.seats,0),240);
 assert.equal(event("MIST-D-EXAM").startsAt,"2027-02-06T09:00:00+06:00");
 assert.equal(by("admissionCycles","MIST-2026-27").verification.status,"officially_confirmed");
 assert.equal(detail("MIST-D-2026-27").verification.status,"officially_confirmed");
 assert.equal(detail("MIST-D-2026-27").exam.format.length<120,true);
 assert.ok(data.sources.some(x=>x.id==="src-mist-official-revised-circular-2026-12-02"));
 for(const id of ["MIST-A-2026-27","MIST-B-2026-27","MIST-C-2026-27"])assert.deepEqual(detail(id).circularIds,["MIST-CIRCULAR-2026-27"]);
 assert.ok(data.events.filter(x=>x.cycleId==="MIST-2026-27").every(x=>x.verification.status==="officially_confirmed"));
 assert.deepEqual(by("admissionCycles","MIST-2026-27").applicationFeeOptions.map(x=>x.feeBDT),[1300,1500,1100,1300,1500,1700]);
 for(const id of ["MIST-A-2026-27","MIST-B-2026-27","MIST-C-2026-27","MIST-D-2026-27"]) {
  assert.equal(Object.hasOwn(detail(id).application,"feeOptions"),false);
  assert.deepEqual(embeddedDetail(id).application.feeOptions.map(x=>x.feeBDT),[1300,1500,1100,1300,1500,1700]);
 }
 assert.equal(detail("MIST-C-2026-27").exam.marks,80);
 assert.equal(detail("MIST-A-2026-27").exam.marks,200);
 assert.equal(detail("MIST-A-2026-27").eligibility.secondTimeWrittenMarksDeductionPercent,5);
});

test("DU five official unit guidelines have complete seats, passing years, GPA and exam formats",()=>{
 const units=data.admissionDetails.filter(x=>x.cycleId==="DU-2026-27"&&x.id!=="DU-PLAYER-2026-27");
 assert.equal(units.length,5);
 assert.equal(units.reduce((n,x)=>n+x.seats,0),6125);
 assert.ok(units.every(x=>x.verification.status==="officially_confirmed"));
 assert.ok(units.every(x=>JSON.stringify(x.eligibility.eligibleSscYears)==="[2021,2022,2023,2024]"));
 assert.ok(units.every(x=>JSON.stringify(x.eligibility.eligibleHscYears)==="[2026]"));
 assert.ok(units.every(x=>x.eligibility.secondTimeAllowed===false));
 assert.ok(units.every(x=>x.exam.durationMinutes>0 && x.exam.format.length>0));
 assert.equal(event("DU-CLASSES-START").dateOnly,"2027-03-28");
});

test("RU photo verification results and correction window include the late correction penalty",()=>{
 assert.equal(event("RU-PHOTO-VERIFY-RESULT").dateOnly,"2026-12-08");
 assert.equal(event("RU-PHOTO-CORRECTION-WINDOW").dateOnly,"2026-12-20");
 assert.equal(event("RU-PHOTO-CORRECTION-WINDOW").startsAt,"2026-12-20T18:00:00+06:00");
 assert.match(by("notices","RU-PHOTO-SELFIE-CORRECTION-2026-12-02").summary,/220/);
});

test("CoU and JnU unit seat totals and updated fee/eligibility notes are consistent",()=>{
 assert.equal(["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].reduce((n,id)=>n+detail(id).seats,0),1060);
 assert.equal(event("COU-APP-OPEN").dateOnly,"2026-12-15");
 assert.equal(event("COU-APP-OPEN").verification.status,"officially_confirmed");
 assert.equal(event("COU-B-EXAM").startsAt,"2027-02-06T15:30:00+06:00");
 assert.equal(event("COU-APP-DEADLINE").dateOnly,"2026-12-31");
 assert.ok(data.sources.some(x=>x.id==="src-cou-admission-index" && x.sourceType==="official_admission_portal"));
 assert.ok(["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].every(id=>detail(id).application.feeBDT===1000));
  assert.equal(detail("CoU-A-2026-27").exam.passMark,undefined);
 assert.equal(["JnU-A-2026-27","JnU-E-2026-27","JnU-B-2026-27","JnU-C-2026-27","JnU-D-2026-27"].reduce((n,id)=>n+detail(id).seats,0),2957);
 assert.equal(event("JnU-CLASSES-START").dateOnly,"2027-04-04");
 assert.equal(by("universities","JnU").verification.status,"pending_review");
 assert.equal(by("admissionCycles","JnU-2026-27").verification.status,"pending_review");
 assert.equal(detail("JnU-A-2026-27").verification.status,"pending_review");
 assert.equal(event("JnU-APP-OPEN").startsAt,"2026-11-25T12:00:00+06:00");
 assert.equal(detail("JnU-A-2026-27").application.feeBDT,1200);
 assert.equal(detail("JnU-E-2026-27").application.feeBDT,1500);
 assert.equal(detail("JnU-B-2026-27").eligibility.notes.join(" ").includes("minimum 3.00 separately"),true);
 assert.equal(detail("JnU-D-2026-27").eligibility.notes.join(" ").includes("minimum 3.00 separately"),true);
 assert.equal(detail("JnU-A-2026-27").application.status,"pending_review");
 assert.equal(detail("JnU-E-2026-27").eligibility.notes.join(" ").includes("minimum 2.75 separately"),true);
 assert.equal(event("JnU-APP-DEADLINE").verification.status,"pending_review");
 assert.equal(detail("JnU-A-2026-27").exam.admitCard.availableUntil,"2026-12-26T00:01:00+06:00");
 assert.deepEqual(event("JnU-ADMIT-PERIOD").dateRange,{startsOn:"2026-12-18",endsOn:"2026-12-26"});
 assert.equal(detail("JnU-A-2026-27").exam.admitCard.availableUntil,"2026-12-26T00:01:00+06:00");
  assert.ok(["JnU-E-2026-27","JnU-B-2026-27","JnU-C-2026-27","JnU-D-2026-27"].every(id=>!detail(id).exam.admitCard));
 assert.equal(by("notices","JnU-QUOTA-GUIDELINE-2026-11-29").reviewStatus,"needs_review");
 assert.equal(by("notices","JnU-APPLICATION-DEADLINE-TIME-CONFLICT-2026-12-09").reviewStatus,"needs_review");
 assert.ok(data.sources.some(x=>x.id==="src-jnu-prospectus-2026-11-25"));
 assert.deepEqual(detail("JnU-A-2026-27").eligibility.eligibleHscYears,[2026]);
 assert.equal(detail("JnU-A-2026-27").eligibility.secondTimeAllowed,false);
});

test("CU official portal resolves the conflicting application start date",()=>{
 assert.equal(event("CU-APP-OPEN").verification.status,"officially_confirmed");
 assert.equal(event("CU-APP-OPEN").startsAt,"2026-12-10T16:00:00+06:00");
 assert.equal(event("CU-APP-DEADLINE").startsAt,"2027-01-10T23:59:00+06:00");
 assert.equal(event("CU-FEE-DEADLINE").startsAt,"2027-01-12T23:59:00+06:00");
 assert.match(event("CU-APP-OPEN").verification.changeNote,/১০ ডিসেম্বর.*২০ ডিসেম্বর/);
  assert.equal(detail("CU-A-2026-27").application.feeBDT,1000);
  assert.equal(detail("CU-A-2026-27").application.status,"officially_confirmed");
 assert.equal(detail("CU-A-2026-27").application.opensAt,"2026-12-10T16:00:00+06:00");
 assert.equal(detail("CU-A-2026-27").exam.startsAt,"2027-01-30T10:30:00+06:00");
  assert.equal(detail("CU-A-2026-27").application.opensOn,"2026-12-10");
 assert.equal(by("notices","CU-APPLICATION-START-CONFLICT-2026-12-04").reviewStatus,"reviewed");
 assert.match(detail("CU-A-2026-27").exam.venue,/University of Dhaka/);
});

test("KUET/BUTEX/GST/AGRI/medical/AFMC updates and source review safeguards are present",()=>{
 const k=detail("KUET-ALL-2026-27");
 assert.equal(k.eligibility.minimumSubjectGradePointsTotal,16);
 assert.equal(k.eligibility.minimumGradePointPerRequiredSubject,3);
 assert.equal(k.exam.negativeMarkingPercent,25);
 assert.equal(k.exam.shortlistExpectedOn,"2026-12-20");
 assert.equal(k.exam.resultExpectedOn,"2027-01-21");
 assert.deepEqual(detail("BUTEX-ALL-2026-27").eligibility.eligibleSscYears,[2023,2024]);
 assert.deepEqual(detail("BUTEX-ALL-2026-27").eligibility.eligibleHscYears,[2026]);
 assert.equal(detail("BUTEX-ALL-2026-27").application.closesAt,"2027-01-10T23:59:00+06:00");
 assert.equal(event("BUTEX-APP-OPEN").dateOnly,"2026-12-10");
 assert.ok(data.sources.some(x=>x.id==="src-butex-admission-index" && x.sourceType==="official_admission_portal"));
 assert.equal(event("GST-APP-OPEN").verification.status,"officially_confirmed");
 assert.equal(event("GST-APP-DEADLINE").verification.status,"officially_confirmed");
 assert.equal(event("GST-APP-DEADLINE").startsAt,"2027-01-15T23:59:00+06:00");
 assert.equal(event("GST-APP-OPEN").startsAt,"2026-12-15T12:00:00+06:00");
 assert.equal(detail("GST-A-2026-27").exam.dateOnly,"2027-03-27");
 assert.equal(detail("GST-D-2026-27").exam.startsAt,"2027-03-27T15:00:00+06:00");
 assert.equal(event("GST-C-EXAM").dateOnly,"2027-03-19");
 assert.equal(event("GST-B-EXAM").dateOnly,"2027-03-20");
 assert.equal(event("GST-A-EXAM").dateOnly,"2027-03-27");
 assert.equal(detail("AGRI-ALL-2026-27").seats,3795);
 assert.equal(detail("AGRI-ALL-2026-27").application.feeBDT,1600);
 assert.equal(event("AGRI-ADMIT-OPEN").dateOnly,"2026-12-27");
 assert.equal(event("AGRI-ADMIT-OPEN").verification.status,"officially_confirmed");
 assert.equal(detail("MBBS-ALL-2026-27").seats,5270);
 assert.equal(detail("BDS-ALL-2026-27").seats,545);
 assert.match(detail("AFMC-ALL-2026-27").application.notes.join(" "),/আসন পূর্ণ/);
 assert.equal(detail("AFMC-ALL-2026-27").application.closesAt,"2027-01-04T23:59:00+06:00");
 assert.equal(detail("AFMC-ALL-2026-27").verification.status,"authority_announced");
 assert.equal(event("AFMC-APP-DEADLINE").startsAt,"2027-01-04T23:59:00+06:00");
 assert.equal(event("AFMC-APP-DEADLINE").verification.status,"authority_announced");
 assert.equal(detail("AFMC-ALL-2026-27").exam.admitCard.availableFrom,"2027-01-12T10:00:00+06:00");
 assert.ok(data.sources.some(x=>x.id==="src-afmc-instructions-2026-27" && x.sourceType==="official_university_notice"));
 assert.ok(data.sources.some(x=>x.id==="src-afmc-teletalk-instruction-2026-27" && x.sourceType==="official_university_notice"));
 assert.equal(by("notices","SC-STAY-VACATED-2026-11-23").reviewStatus,"reviewed");
});

test("all authority-announced and pending-review records retain a change note and source IDs",()=>{
 for(const collection of ["universities","admissionCycles","admissionDetails","events","examCenters","circulars"]){
  for(const item of data[collection]){
   if(["authority_announced","pending_review"].includes(item.verification?.status)){
    assert.ok(item.verification.changeNote?.trim(),collection+" "+item.id);
    assert.ok(item.verification.sources?.length,collection+" "+item.id);
   }
  }
 }
});
test("previously normalized CoU, DU and examination-centre records remain clean",()=>{
 const cou=by("admissionCycles","CoU-2026-27");
 assert.equal(Object.hasOwn(cou,"seats"),false);
 assert.equal(Object.hasOwn(cou,"seatNote"),false);
 assert.equal(cou.seatAllocation.generalSeats,1060);
 assert.equal(cou.seatAllocation.quotaSeatsAdditional,116);
 assert.equal(cou.seatAllocation.totalIncludingQuota,1176);
 for(const id of ["COU-APP-CIRCULAR-2026-27","COU-EXAM-ANNOUNCEMENT-2026-27"]) {
  const c=by("circulars",id);
  assert.equal(c.lifecycleStatus,"superseded");
  assert.equal(c.supersededBy,"COU-GUIDELINE-2026-27");
 }
 const couStart=by("notices","COU-APP-START-ANNOUNCEMENT-2026-27");
 assert.equal(couStart.reviewStatus,"reviewed");
 assert.match(couStart.summary,/১৫–৩১ ডিসেম্বর ২০২৬/);
 const du=by("admissionCycles","DU-2026-27");
 assert.equal(du.applicationStats.totalApplications,248224);
 assert.equal(Object.hasOwn(du.applicationStats,"totalApplicants"),false);
 const iba=detail("DU-IBA-2026-27");
 assert.equal(iba.exam.candidatesAppeared,10580);
 assert.equal(Object.hasOwn(iba.exam,"attendanceCount"),false);
 assert.equal(data.examCenters.length,25);
});
test("CoU signed guideline fixes English/Law threshold at 40% and all-unit pass mark at 33",()=>{
 const note=detail("CoU-B-2026-27").eligibility.notes.join(" ");
 assert.match(note,/English and Law require 40%/);
 assert.doesNotMatch(note,/80%/);
 for(const id of ["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"])assert.match(detail(id).exam.format,/pass mark 33/);
 assert.match(by("sources","src-cou-official-guideline-2026-12-15").documentReference,/at least 40%/);
 assert.match(by("sources","src-cou-official-guideline-2026-12-15").documentReference,/pass mark at 33/);
});

test("MIST B written exam, PUST window and GST final-unit conditions remain aligned",()=>{
 const mist=detail("MIST-B-2026-27").exam;
 assert.equal(mist.startsAt,"2027-02-06T09:00:00+06:00");
 assert.equal(mist.endsAt,"2027-02-06T12:00:00+06:00");
 assert.equal(mist.durationMinutes,180);
 assert.equal(mist.architectureDrawingTest.startsAt,"2027-02-06T14:00:00+06:00");
 assert.equal(mist.architectureDrawingTest.endsAt,"2027-02-06T16:00:00+06:00");
 const pust=detail("PUST-GST-2026-27").application;
 assert.equal(pust.opensOn,"2026-12-15");
 assert.equal(pust.closesOn,"2027-01-15");
 for(const id of ["GST-A-2026-27","GST-B-2026-27","GST-C-2026-27","GST-D-2026-27"]) {
  const app=detail(id).application;
  assert.equal(app.feeBDT,1600);
  assert.equal(app.architectureDrawingFeeBDT,600);
  assert.equal(app.applicationRule,"one_unit_only");
 }
 for(const id of ["GST-A-2026-27","GST-B-2026-27","GST-C-2026-27"]) {
  assert.equal(detail(id).exam.questionCount,100);
  assert.equal(detail(id).exam.durationMinutes,60);
  assert.match(detail(id).exam.format,/100-mark MCQ; 60 minutes/);
 }
 for(const id of ["GST-APP-OPEN","GST-APP-DEADLINE"]) {
  assert.match(event(id).description,/২৩টি পাবলিক বিশ্ববিদ্যালয়/);
  assert.doesNotMatch(event(id).description,/24|preliminary|full circular/);
 }
 assert.equal(by("sources","src-gst-official-guideline-2026-27").lifecycleStatus,undefined);
 assert.equal(by("sources","src-gst-24-varsity-window").lifecycleStatus,"archive_superseded");
 assert.ok(by("circulars","GST-CIRCULAR-2026-27").verification.sources.some(x=>x.sourceId==="src-gst-neu-signed-circular-2026-27"));
 assert.ok(event("GST-B-EXAM").verification.sources.some(x=>x.sourceId==="src-gst-neu-signed-circular-2026-27"));
 assert.ok(event("GST-C-EXAM").verification.sources.some(x=>x.sourceId==="src-gst-neu-signed-circular-2026-27"));
});

test("KU negative marking and first-30-minute identity checks use consistent structured fields",()=>{
 for(const unit of ["A","B","C","D"]) {
  const exam=detail("KU-"+unit+"-2026-27").exam;
  assert.equal(exam.negativeMarkingPercent,25);
  assert.equal(Object.hasOwn(exam,"negativeMarkPerWrongAnswer"),false);
 }
 for(const unit of ["B","C","D"]) {
  const exam=detail("KU-"+unit+"-2026-27").exam;
  assert.equal(exam.durationMinutes,90);
  assert.equal(exam.windowDurationMinutes,120);
  assert.equal(exam.identityCheckDurationMinutes,30);
  assert.ok(exam.identityCheck.startsAt);
  assert.ok(exam.identityCheck.endsAt);
  assert.match(exam.note,/৯০ মিনিট.*৩০ মিনিট.*১২০ মিনিট/);
 }
});

test("SUST, RUET and CU notices do not retain resolved schedule wording",()=>{
 assert.equal(by("universities","SUST").verification.status,"officially_confirmed");
 assert.equal(by("admissionCycles","SUST-2026-27").verification.status,"officially_confirmed");
 assert.equal(by("notices","SUST-RESCHEDULE-REPORT-ONLY-2026-27").reviewStatus,"reviewed");
 assert.doesNotMatch(by("notices","SUST-RESCHEDULE-REPORT-ONLY-2026-27").summary,/application dates remain unpublished|application dates unpublished/i);
 assert.match(by("universities","RUET").verification.changeNote,/1,235/);
 assert.doesNotMatch(by("universities","RUET").verification.changeNote,/ফি-র পরিমাণ.*উল্লেখ নেই/);
 assert.match(by("notices","RUET-POST-TEST-STAGES-2026-27").title,/post-test merit/);
 assert.doesNotMatch(by("notices","RUET-POST-TEST-STAGES-2026-27").title,/admit-card.*await|seat-plan.*await|result.*await/i);
 assert.equal(event("CU-APP-OPEN").verification.status,"officially_confirmed");
 assert.doesNotMatch(event("CU-APP-OPEN").description,/Pending Review|তারিখ.*অমীমাংসিত/);
 assert.ok(!by("universities","CU").verification.sources.find(s=>s.sourceId==="src-cu-gpa-update-2026-12-06")?.supports.some(x=>/আবেদন শুরুর তারিখ.*অমীমাংসিত/.test(x)));
});

test("RU structured exam times match signed two-shift notice and reviewed conditions",()=>{
 for(const unit of ["A","B","C"]) {
  const ev=event("RU-"+unit+"-EXAM");
  assert.equal(ev.startsAt,"2027-02-"+({A:"20",B:"12",C:"13"}[unit])+"T11:00:00+06:00");
  assert.equal(ev.endsAt,"2027-02-"+({A:"20",B:"12",C:"13"}[unit])+"T12:00:00+06:00");
  assert.equal(ev.shifts.length,2);
 }
 assert.match(by("sources","src-ru-application-portal").documentReference,/Unit B 12 Feb 2027 11:00–12:00 and 15:00–16:00/);
 assert.equal(by("notices","RU-UNIT-CONDITIONS-2026-27").reviewStatus,"reviewed");
});

test("AFMC operative Teletalk deadline and medical/AGRI resolved events are clear",()=>{
 const afmc=detail("AFMC-ALL-2026-27");
 const notes=[...afmc.application.notes,...afmc.eligibility.notes].join(" ");
 assert.match(notes,/৪ জানুয়ারি ২০২৭ রাত ১১:৫৯/);
 assert.doesNotMatch(notes,/8 December|৮ ডিসেম্বর/);
 assert.equal(event("AGRI-ADMIT-OPEN").dateOnly,"2026-12-27");
 assert.equal(event("AGRI-ADMIT-OPEN").verification.status,"officially_confirmed");
 assert.equal(by("notices","AGRI-ADMIT-CARD-DATE-RESOLUTION-2026-12-15").reviewStatus,"reviewed");
 for(const id of ["MBBS-ATTENDANCE-SHEET","BDS-ATTENDANCE-SHEET"]) {
  assert.equal(event(id).verification.status,"officially_confirmed");
  assert.equal(event(id).verification.sources[0].sourceId,"src-medical-dgme");
 }
});

test("JnU overall status is pending review and BUET's expected shortlist event is present",()=>{
 assert.equal(by("universities","JnU").verification.status,"pending_review");
 assert.equal(by("admissionCycles","JnU-2026-27").verification.status,"pending_review");
 assert.equal(event("BUET-SHORTLIST").dateOnly,"2027-01-16");
 assert.equal(event("BUET-SHORTLIST").verification.status,"tentative");
});


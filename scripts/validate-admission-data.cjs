#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const Core = require("../assets/js/admission-core.js");
const file = path.resolve(__dirname, "../data/admission-records.json");
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = Core.validateDataset(data);
if (errors.length) {
  process.stderr.write("Admission dataset validation failed:\n" + errors.map(x => "- " + x).join("\n") + "\n");
  process.exit(1);
}
const ids = list => new Set(list.map(x => x.id));
for (const collection of Core.COLLECTIONS) {
  if (ids(data[collection]).size !== data[collection].length) throw new Error(collection + " contains duplicate IDs.");
}
const universityIds = new Set(data.universities.map(x => x.id));
const cycleUniversityIds = new Set(data.admissionCycles.map(x => x.universityId));
if (data.universities.some(x => !cycleUniversityIds.has(x.id))) throw new Error("Every admission route must have at least one 2026-27 cycle.");
if (data.admissionCycles.some(x => !universityIds.has(x.universityId))) throw new Error("Every admission cycle must reference a known admission route.");
if (data.universities.some(x => !/^https?:\/\//.test(x.officialWebsite || "") || !/^https?:\/\//.test(x.admissionWebsite || ""))) {
  throw new Error("Every admission route must link to an official institutional website and its official or shared admission portal.");
}
for (const detail of data.admissionDetails) {
  const app = detail.application || {};
  if ((!app.opensAt && !app.opensOn || !app.closesAt && !app.closesOn) && !app.status) {
    throw new Error("Application window must have an explicit status when an opening or closing date is missing: " + detail.id);
  }
  if (!Array.isArray(detail.programmes)) continue;
  for (const [index, programme] of detail.programmes.entries()) {
    if (typeof programme === "string" && programme.trim()) continue;
    if (!programme || typeof programme !== "object" || typeof programme.name !== "string" || !programme.name.trim() || (programme.seats != null && (!Number.isInteger(programme.seats) || programme.seats < 0))) {
      throw new Error("Invalid programme entry at " + detail.id + ".programmes[" + index + "].");
    }
  }
}
const event = id => data.events.find(x => x.id === id);
if (!event("DU-APP-DEADLINE") || event("DU-APP-DEADLINE").startsAt !== "2026-11-28T00:00:00+06:00") throw new Error("DU extended deadline is missing or incorrect.");
if (event("RU-A-EXAM")?.dateOnly !== "2027-02-20" || event("RU-B-EXAM")?.dateOnly !== "2027-02-12" || event("RU-C-EXAM")?.dateOnly !== "2027-02-13") throw new Error("RU official unit exam dates are missing or incorrect.");
if (["RU-A-EXAM","RU-B-EXAM","RU-C-EXAM"].some(id => event(id)?.startsAt || event(id)?.endsAt)) throw new Error("RU exam times remain unannounced.");
if (event("JU-EXAM-WINDOW")?.verification?.status !== "tentative") throw new Error("JU's tentative exam window must remain visibly tentative.");
if (!event("BUTEX-EXAM") || event("BUTEX-EXAM").startsAt !== "2027-01-29T10:00:00+06:00") throw new Error("BUTEX official exam date/time is missing.");
const butexDetail = data.admissionDetails.find(x => x.id === "BUTEX-ALL-2026-27");
if (butexDetail?.application?.opensOn !== "2026-12-10" || butexDetail?.application?.opensAt ||
    event("BUTEX-APP-OPEN")?.dateOnly !== "2026-12-10" || event("BUTEX-APP-OPEN")?.startsAt) {
  throw new Error("BUTEX's 30 November revised application opening date must supersede 1 December without inventing a new opening time.");
}
if (!data.notices.find(x => x.id === "BUTEX-APPLICATION-START-POSTPONED-2026-27" && x.reviewStatus === "reviewed")) {
  throw new Error("BUTEX's official application postponement notice must be recorded.");
}
if (event("COU-APP-OPEN")?.dateOnly !== "2026-12-10" || event("COU-APP-OPEN")?.verification?.status !== "officially_confirmed") throw new Error("Comilla University official application-start announcement is missing or mislabelled.");
if (event("COU-APP-DEADLINE")?.dateOnly !== "2026-12-31" || event("COU-A-EXAM")?.dateOnly !== "2027-02-05" || event("COU-B-EXAM")?.dateOnly !== "2027-02-06" || event("COU-C-EXAM")?.dateOnly !== "2027-02-07") throw new Error("CoU official application or unit exam dates are missing.");
if (event("BUET-EXAM")?.dateOnly !== "2027-02-01" || event("BUET-EXAM")?.verification?.status !== "officially_confirmed" || event("BUET-EXAM")?.startsAt || event("BUET-APP-OPEN")?.dateOnly !== "2026-12-01") throw new Error("BUET final 22 November circular exam date or application opening is missing.");
if (event("CU-APP-OPEN")?.dateOnly !== "2026-12-10" || event("CU-APP-OPEN")?.verification?.status !== "pending_review" || event("CU-B-EXAM")?.dateOnly !== "2027-02-05" || event("CU-D1-EXAM")?.dateOnly !== "2027-02-08") throw new Error("CU reported application date must remain Pending Review while unit exam dates remain recorded.");
if (event("KU-A-EXAM")?.dateOnly !== "2027-02-04" || event("KU-D-EXAM")?.dateOnly !== "2027-02-05") throw new Error("Khulna University revised dates are missing.");
if (event("SUST-EXAM-DAY-1")?.dateOnly !== "2027-01-17" || event("SUST-EXAM-DAY-2")?.dateOnly !== "2027-01-18") throw new Error("SUST revised exam dates are missing.");
if (event("RUET-EXAM")?.dateOnly !== "2027-01-28" || event("AGRI-EXAM")?.dateOnly !== "2027-01-02") throw new Error("RUET or Agricultural Cluster test dates are missing.");
const ruetDetail = data.admissionDetails.find(x => x.id === "RUET-ALL-2026-27");
if (ruetDetail?.application?.opensAt !== "2026-12-12T10:00:00+06:00" || ruetDetail?.application?.closesAt !== "2027-01-07T17:00:00+06:00" ||
    event("RUET-APP-OPEN")?.startsAt !== "2026-12-12T10:00:00+06:00" || event("RUET-APP-DEADLINE")?.startsAt !== "2027-01-07T17:00:00+06:00") {
  throw new Error("RUET announced application window is missing or incorrect.");
}
if (event("MBBS-EXAM")?.dateOnly !== "2026-12-18" || event("BDS-EXAM")?.dateOnly !== "2026-12-18") throw new Error("Medical/dental test date announcement is missing.");
if (event("MBBS-APP-DEADLINE")?.type !== "application_deadline" || event("BDS-APP-DEADLINE")?.type !== "application_deadline" || event("MBBS-FEE-DEADLINE")?.type !== "fee_payment_deadline" || event("BDS-FEE-DEADLINE")?.type !== "fee_payment_deadline") throw new Error("Medical/dental application and fee deadlines must have distinct event types.");
if (event("GST-C-EXAM")?.dateOnly !== "2027-03-19" || event("GST-B-EXAM")?.dateOnly !== "2027-03-20" || event("GST-A-EXAM")?.dateOnly !== "2027-03-21" || event("GST-D-EXAM")?.dateOnly !== "2027-03-27") throw new Error("GST revised unit-wise test dates are missing.");
if (event("CUET-EXAM-TENTATIVE")?.verification?.status !== "tentative") throw new Error("CUET probable date must remain tentative.");
if (event("KUET-APP-OPEN")?.startsAt !== "2026-11-10T10:00:00+06:00" || event("KUET-APP-DEADLINE")?.startsAt !== "2026-12-10T17:00:00+06:00") throw new Error("KUET official application window is incomplete.");
if (event("KUET-ELIGIBLE-LIST")?.dateOnly !== "2026-12-20") throw new Error("KUET eligible-candidate list date is missing.");
if (event("KUET-EXAM")?.startsAt !== "2027-01-08T09:30:00+06:00" || event("KUET-EXAM")?.endsAt !== "2027-01-08T12:30:00+06:00") throw new Error("KUET official exam time is missing.");
if (event("KUET-RESULT")?.dateOnly !== "2027-01-21") throw new Error("KUET merit/department-choice notice date is missing.");
const kuetDetail = data.admissionDetails.find(x => x.id === "KUET-ALL-2026-27");
if (!kuetDetail?.application?.feeNote?.includes("১,৫০০") || !kuetDetail?.application?.feeNote?.includes("১,৮০০") || kuetDetail?.seats !== 1105 || !kuetDetail?.eligibility) throw new Error("KUET center-wise fees, seats or eligibility are incomplete.");
const agriDetail = data.admissionDetails.find(x => x.id === "AGRI-ALL-2026-27");
const bauDetail = data.admissionDetails.find(x => x.id === "BAU-AGRI-2026-27");
if (agriDetail?.application?.feeBDT !== 1600 || agriDetail?.seats !== 3795 || bauDetail?.application?.feeBDT !== 1600 || bauDetail?.seats !== 1066) throw new Error("Agricultural Cluster fee or seat totals are incorrect.");
if (event("AGRI-ADMIT-OPEN")?.dateOnly !== "2026-12-27" || event("AGRI-ADMIT-OPEN")?.verification?.status !== "pending_review" || !event("AGRI-ADMIT-OPEN")?.verification?.changeNote?.includes("21 Dec")) throw new Error("Agricultural Cluster live admit-card date and signed-PDF conflict must remain Pending Review.");
if (event("AGRI-SEAT-PLAN")?.dateOnly !== "2026-12-27" || event("AGRI-RESULT")?.dateOnly !== "2027-01-07") throw new Error("Agricultural Cluster seat-plan or result milestone is missing.");

if (event("BUTEX-ADMIT-PERIOD")?.dateRange?.startsOn !== "2027-01-17" || event("BUTEX-ADMIT-PERIOD")?.dateRange?.endsOn !== "2027-01-24") throw new Error("BUTEX official admit-card window is missing.");
if (event("BUTEX-SHORTLIST")?.verification?.status !== "officially_confirmed" || event("BUTEX-RESULT")?.verification?.status !== "tentative") throw new Error("BUTEX shortlist/result publication statuses are incorrect.");
if ([1500,1200,1200,1400,1200].some((fee,i)=>data.admissionDetails.find(x=>x.id===["DU-IBA-2026-27","DU-SCI-2026-27","DU-ALSS-2026-27","DU-FINE-2026-27","DU-BUS-2026-27"][i])?.application?.feeBDT!==fee)) throw new Error("DU unit-wise application fees are incomplete.");
if (["MBBS-ALL-2026-27","BDS-ALL-2026-27"].some(id=>data.admissionDetails.find(x=>x.id===id)?.exam?.admitCard?.availableFrom!=="2026-12-14T00:00:00+06:00")) throw new Error("MBBS/BDS admit-card window is missing from detail records.");
if (data.admissionDetails.find(x=>x.id==="AFMC-ALL-2026-27")?.exam?.admitCard?.availableFrom!=="2027-01-12T00:00:00+06:00") throw new Error("AFMC admit-card window is missing from detail record.");

if (data.admissionDetails.filter(x => x.cycleId === "BUP-2026-27").some(x => x.exam?.admitCard?.availableFrom !== "2027-01-11T00:00:00+06:00" || !x.exam?.note || !x.application?.feeNote)) throw new Error("BUP admit-card, fee or exam instruction details are incomplete.");
if (data.admissionCycles.find(x => x.id === "JnU-2026-27")?.verification?.status !== "officially_confirmed" || event("JnU-APP-OPEN")?.verification?.status !== "officially_confirmed" || event("JnU-APP-OPEN")?.startsAt !== "2026-11-25T12:00:00+06:00") throw new Error("JnU final 25 November opening schedule is missing.");
if (data.admissionDetails.filter(x => x.cycleId === "JnU-2026-27").some(x => x.verification?.status !== "officially_confirmed" || JSON.stringify(x.eligibility?.eligibleHscYears) !== "[2026]" || x.eligibility?.secondTimeAllowed !== false || x.application?.opensAt !== "2026-11-25T12:00:00+06:00")) throw new Error("JnU final HSC 2026-only eligibility and no-second-time rule are incomplete.");
if (data.notices.find(x => x.id === "JnU-ADMISSION-CIRCULAR-REVIEW-2026-27")?.reviewStatus !== "reviewed" || data.notices.find(x => x.id === "JnU-FINAL-GUIDELINE-ELIGIBILITY-2026-11-25")?.reviewStatus !== "reviewed") throw new Error("JnU final guideline and resolved opening/HSC eligibility notice must be recorded.");
if (data.admissionDetails.filter(x => x.cycleId === "RU-2026-27").some(x => x.verification?.status !== "pending_review") || data.admissionDetails.filter(x => x.cycleId === "DU-2026-27").some(x => x.verification?.status !== "officially_confirmed")) throw new Error("DU unit guidelines must be confirmed, while RU department-specific conditions remain Pending Review.");


if (data.universities.find(x => x.id === "MIST")?.verification?.status !== "officially_confirmed" || data.admissionCycles.find(x => x.id === "MIST-2026-27")?.verification?.status !== "officially_confirmed") throw new Error("MIST official revised notice must be officially confirmed.");
if (data.admissionDetails.filter(x => x.cycleId === "MIST-2026-27").some(x => x.verification?.status !== "officially_confirmed") || data.events.filter(x => x.cycleId === "MIST-2026-27").some(x => x.verification?.status !== "officially_confirmed")) throw new Error("All MIST revised 2026–27 details and events must be officially confirmed.");
if (data.universities.find(x => x.id === "BAU")?.verification?.status !== "officially_confirmed") throw new Error("BAU cluster participation must be supported by the direct ACAS circular.");



const bmuUniversity = data.universities.find(x => x.id === "BMU");
const bmuCycle = data.admissionCycles.find(x => x.id === "BMU-2026-27");
const bmuDetails = data.admissionDetails.filter(x => x.cycleId === "BMU-2026-27");
const bmuEvent = id => event(id);
if (bmuUniversity?.institutionGroup !== "specialized_public_institution" || bmuUniversity?.verification?.status !== "officially_confirmed") throw new Error("BMU must be included as an officially sourced specialized public institution.");
if (bmuCycle?.verification?.status !== "officially_confirmed" || bmuDetails.length !== 4) throw new Error("BMU 2026–27 cycle and all four faculty records must be present.");
if (bmuDetails.some(x => x.verification?.status !== "officially_confirmed" || x.application?.opensOn !== "2026-12-05" || x.application?.closesOn !== "2026-12-31" || x.application?.feeBDT !== 1000 || x.exam?.admitCard?.url !== "https://applyonline.bmu.edu.bd")) throw new Error("BMU official faculty application/fee/admit-card details are incomplete.");
if (bmuDetails.some(x => !Array.isArray(x.circularIds) || !x.circularIds.includes("BMU-CIRCULAR-2026-27"))) throw new Error("BMU faculty records must link the official circular.");
if (bmuDetails.reduce((n,x)=>n+(x.programmes||[]).length,0) !== 5) throw new Error("BMU's five listed undergraduate programmes are incomplete.");
if (bmuDetails.some(x => JSON.stringify(x.eligibility?.eligibleSscYears) !== "[2023,2024]" || JSON.stringify(x.eligibility?.eligibleHscYears) !== "[2025,2026]")) throw new Error("BMU SSC/HSC passing-year eligibility is incomplete.");
if (bmuEvent("BMU-APP-OPEN")?.dateOnly !== "2026-12-05" || bmuEvent("BMU-APP-DEADLINE")?.dateOnly !== "2026-12-31") throw new Error("BMU application dates are missing.");
if (bmuEvent("BMU-ADMIT-OPEN")?.dateOnly !== "2027-01-12" || bmuEvent("BMU-ADMIT-DEADLINE")?.dateOnly !== "2027-01-28") throw new Error("BMU admit-card dates are missing.");
const bmuExamDates = { "BMU-FEOS-EXAM":["2027-01-29","2027-01-29T10:00:00+06:00","2027-01-29T11:30:00+06:00"], "BMU-FET-EXAM":["2027-01-29","2027-01-29T15:00:00+06:00","2027-01-29T16:30:00+06:00"], "BMU-FMGP-EXAM":["2027-01-30","2027-01-30T10:00:00+06:00","2027-01-30T11:30:00+06:00"], "BMU-FSA-EXAM":["2027-01-30","2027-01-30T15:00:00+06:00","2027-01-30T16:30:00+06:00"] };
for (const [id,[day,start,end]] of Object.entries(bmuExamDates)) {
  const x=bmuEvent(id);
  if (x?.verification?.status !== "officially_confirmed" || x?.dateOnly !== day || x?.startsAt !== start || x?.endsAt !== end) throw new Error(id + " is missing or has an unsupported date/time.");
}
if (data.circulars.find(x=>x.id==="BMU-CIRCULAR-2026-27")?.documentUrl !== "https://api-beta.bmu.edu.bd/upload/img/d55d88f5-d52d-431d-827c-61de2a3ce36d.pdf") throw new Error("BMU official admission circular reference is missing.");
if (data.notices.find(x=>x.id==="BMU-ORIGINAL-TEST-SCHEDULE-SUPERSEDED-2026-27")?.reviewStatus !== "reviewed" || data.notices.find(x=>x.id==="BMU-POST-TEST-STAGES-2026-27")?.reviewStatus !== "reviewed") throw new Error("BMU superseded schedule and unpublished post-test stages must be documented.");
if (data.events.some(x=>x.cycleId==="BMU-2026-27" && ["2026-12-29","2026-12-30"].includes(x.dateOnly))) throw new Error("BMU's superseded December 2026 test dates must not remain as current events.");

if (bmuDetails.some(x => x.exam?.format !== "MCQ; 100 marks; 0.25 deducted per wrong answer." || x.exam?.admitCard?.availableFromOn !== "2027-01-12" || x.exam?.admitCard?.availableUntilOn !== "2027-01-28")) throw new Error("BMU exam method, negative marking or date-only admit-card window is missing.");
if (!bmuDetails.find(x=>x.id==="BMU-FEOS-2026-27")?.eligibility?.notes?.some(x=>x.includes("O-Level pass in at least 5 subjects including Mathematics, Physics, Chemistry and Biology"))) throw new Error("BMU FEOS GCE eligibility is incomplete.");
if (!bmuDetails.find(x=>x.id==="BMU-FET-2026-27")?.eligibility?.notes?.some(x=>x.includes("A-Level pass in Mathematics, Chemistry and Physics"))) throw new Error("BMU FET GCE eligibility is incomplete.");
if (data.notices.find(x=>x.id==="BMU-APPLICATION-AND-EXAM-INSTRUCTIONS-2026-27")?.reviewStatus !== "reviewed") throw new Error("BMU application/test instructions must be documented.");
if (data.notices.find(x=>x.id==="BMU-MERIT-WEIGHT-CONFLICT-2026-27")?.reviewStatus !== "needs_review") throw new Error("BMU's 110% merit-weight discrepancy must remain Pending Review.");
if (!data.notices.find(x=>x.id==="BMU-POST-TEST-STAGES-2026-27")?.summary?.includes("May 2027")) throw new Error("BMU's expected May 2027 class start must be documented without an invented day.");


const armyUniversityIds = ["BAUST","BAUET","BAIUST","BAUST-KHULNA"];
for (const id of armyUniversityIds) {
  const university = data.universities.find(x => x.id === id);
  const cycle = data.admissionCycles.find(x => x.universityId === id);
  const detail = data.admissionDetails.find(x => x.cycleId === cycle?.id);
  if (!university || university.institutionGroup !== "army_administered_private_university" || !university.officialWebsite || !university.admissionWebsite || !cycle || !detail) {
    throw new Error("Army-operated university route is incomplete: " + id);
  }
}
const bauetDetail = data.admissionDetails.find(x => x.id === "BAUET-ALL-2026-27");
if (bauetDetail?.application?.closesOn !== "2027-01-06" || bauetDetail?.exam?.dateOnly !== "2027-01-10" ||
    event("BAUET-EXAM")?.startsAt !== "2027-01-10T11:00:00+06:00" || event("BAUET-RESULT")?.dateOnly !== "2027-01-12") {
  throw new Error("BAUET official Winter-2026 admission schedule is missing or incorrect.");
}
if (event("BAUST-APP-DEADLINE")?.dateOnly !== "2026-11-26") throw new Error("BAUST Saidpur Winter 2027 application deadline is missing.");
if (data.admissionDetails.find(x => x.id === "BAIUST-ALL-2026-27")?.application?.status !== "pending_review" ||
    data.admissionDetails.find(x => x.id === "BAUST-KHULNA-ALL-2026-27")?.application?.status !== "pending_review") {
  throw new Error("BAIUST and BAUST Khulna have notices, but inaccessible/conflicting application details must remain Pending Review.");
}

const byEventId = id => data.events.find(x => x.id === id);
const byNoticeId = id => data.notices.find(x => x.id === id);
if (data.admissionCycles.find(x => x.id === "BUET-2026-27")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-APP-OPEN")?.startsAt !== "2026-12-01T10:00:00+06:00" || byEventId("BUET-APP-OPEN")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-EXAM")?.dateOnly !== "2027-02-01" || byEventId("BUET-EXAM")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-APP-DEADLINE")?.verification?.status !== "officially_confirmed" || byEventId("BUET-FEE-DEADLINE")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-SHORTLIST") || byEventId("BUET-RESULT") ||
    byNoticeId("BUET-FINAL-CIRCULAR-2026-11-22")?.reviewStatus !== "reviewed") throw new Error("BUET final circular schedule or milestones are missing or mislabelled.");
if (data.admissionCycles.find(x => x.id === "SUST-2026-27")?.verification?.status !== "authority_announced" ||
    data.events.filter(x => x.cycleId === "SUST-2026-27" && x.type === "admission_test").some(x => x.verification?.status !== "authority_announced") ||
    data.admissionDetails.find(x => x.id === "SUST-ALL-2026-27")?.application?.status !== "awaiting_official_notice" ||
    byNoticeId("SUST-RESCHEDULE-REPORT-ONLY-2026-27")?.reviewStatus !== "reviewed") throw new Error("SUST 17–18 January authority-announced schedule and unpublished application window must be preserved.");
const juSeatTotal = data.admissionDetails.filter(x => x.cycleId === "JU-2026-27").reduce((n,x) => n + (x.seats || 0), 0);
if (juSeatTotal !== 1848 || byNoticeId("JU-REVISED-CIRCULAR-2026-27")?.reviewStatus !== "reviewed") throw new Error("JU revised circular total must reconcile to 1,848.");
if (byNoticeId("JnU-APPLICATION-LAUNCH-NEWS-2026-27")?.reviewStatus !== "reviewed" || data.admissionDetails.filter(x => x.cycleId === "JnU-2026-27").some(x => x.verification?.status !== "officially_confirmed")) throw new Error("JnU official inauguration and final guideline status are incomplete.");
const ruDetails = data.admissionDetails.filter(x => x.cycleId === "RU-2026-27").sort((a,b) => a.id.localeCompare(b.id));
if (JSON.stringify(ruDetails.map(x => x.application?.feeBDT)) !== "[1320,1100,1320]" ||
    JSON.stringify(ruDetails.map(x => x.seats)) !== "[1876,544,1536]" ||
    ruDetails.some(x => !x.eligibility?.eligibleHscYears?.includes(2025) || !x.exam?.format?.includes("80 questions") || !x.exam?.note)) throw new Error("RU published fees, seats, eligibility or test logistics are incomplete.");
if (ruDetails.some(x => x.verification?.status !== "pending_review") ||
    byNoticeId("RU-ADMIT-CARD-TO-BE-ANNOUNCED-2026-27")?.reviewStatus !== "reviewed" ||
    byNoticeId("RU-POST-TEST-STAGES-2026-27")?.reviewStatus !== "needs_review" || byEventId("RU-APP-OPEN")?.startsAt) throw new Error("RU pending stages or opening-minute conflict are not represented safely.");
if (byEventId("BAUST-RESULT-PUBLICATION")?.dateOnly !== "2026-11-29" ||
    byEventId("BAUST-SECOND-PHASE-NOTICE")?.dateOnly !== "2026-11-30" ||
    data.admissionDetails.find(x => x.id === "BAUST-ALL-2026-27")?.verification?.status !== "pending_review") throw new Error("BAUST result and second phase are missing or over-verified.");
const khulna = data.admissionDetails.find(x => x.id === "BAUST-KHULNA-ALL-2026-27");
if (byEventId("BAUST-KHULNA-ADMISSION-DEADLINE")?.dateOnly !== "2027-01-21" || khulna?.application?.feeBDT !== undefined ||
    !khulna?.application?.feeNote?.includes("৭০০") || !khulna?.application?.feeNote?.includes("১,০০০") ||
    !khulna?.eligibility?.eligibleHscYears?.includes(2024) || !khulna?.exam?.note?.includes("form submission")) throw new Error("BAUST Khulna deadline, fee conflict or eligibility is incomplete.");
if (byNoticeId("BAUET-ADMIT-CARD-PROCESS-2026-27")?.reviewStatus !== "reviewed" ||
    byNoticeId("BAUET-POST-RESULT-ADMISSION-2026-27")?.reviewStatus !== "needs_review" ||
    byNoticeId("BAIUST-SPRING-2027-NOTICE")?.reviewStatus !== "needs_review" ||
    byNoticeId("RUET-POST-TEST-STAGES-2026-27")?.reviewStatus !== "needs_review") throw new Error("BAUET, BAIUST or RUET lifecycle notices are missing.");

const duGuidelineMap = [
  ["DU-SCI-2026-27", "src-du-guideline-science-2026-27", "DU-GUIDELINE-SCIENCE-2026-27"],
  ["DU-ALSS-2026-27", "src-du-guideline-alss-2026-27", "DU-GUIDELINE-ALSS-2026-27"],
  ["DU-BUS-2026-27", "src-du-guideline-business-2026-27", "DU-GUIDELINE-BUSINESS-2026-27"],
  ["DU-FINE-2026-27", "src-du-guideline-fine-arts-2026-27", "DU-GUIDELINE-FINE-ARTS-2026-27"],
  ["DU-IBA-2026-27", "src-du-guideline-iba-2026-27", "DU-GUIDELINE-IBA-2026-27"]
];
for (const [detailId, sourceId, noticeId] of duGuidelineMap) {
  const detail = data.admissionDetails.find(x => x.id === detailId);
  const source = data.sources.find(x => x.id === sourceId);
  const notice = byNoticeId(noticeId);
  if (!detail || detail.verification?.status !== "officially_confirmed" ||
      !detail.verification?.sources?.some(x => x.sourceId === sourceId) ||
      source?.sourceType !== "official_admission_portal" ||
      notice?.publishedAt !== null || !notice?.summary?.includes("11 November 2026") || notice?.reviewStatus !== "reviewed") {
    throw new Error("DU unit guideline publication must be recorded without over-verifying eligibility: " + detailId);
  }
}
const bauetLifecycle = data.admissionDetails.find(x => x.id === "BAUET-ALL-2026-27");
if (bauetLifecycle?.application?.status !== "pending_review" ||
    !bauetLifecycle?.application?.feeNote?.includes("BDT 715") ||
    !bauetLifecycle?.eligibility?.notes?.some(x => x.includes("6.50")) ||
    !bauetLifecycle?.eligibility?.notes?.some(x => x.includes("6.00")) ||
    !bauetLifecycle?.exam?.note?.includes("waiting-list")) {
  throw new Error("BAUET unpublished opening date, fee charge, direct-admission eligibility or post-result gaps are incomplete.");
}

const requiredDetail = id => data.admissionDetails.find(x=>x.id===id);
const kuet = requiredDetail("KUET-ALL-2026-27");
const butex = requiredDetail("BUTEX-ALL-2026-27");
const requiredNotice = id => data.notices.find(x=>x.id===id);
const requiredSource = id => data.sources.find(x=>x.id===id);
if (!data.universities.find(x=>x.id==="SAU") || data.universities.find(x=>x.id==="SAU").institutionGroup!=="specialized_public_institution" ||
    !data.admissionCycles.find(x=>x.id==="SAU-2026-27") || requiredDetail("SAU-AGRI-2026-27")?.seats!==705 ||
    requiredDetail("SAU-AGRI-2026-27")?.application?.feeBDT!==1600 ||
    JSON.stringify(requiredDetail("SAU-AGRI-2026-27")?.circularIds)!=="[]") throw new Error("SAU 2026–27 specialized route, cluster unit, seats, fee or empty circularIds are incomplete.");
if (JSON.stringify(requiredDetail("BAU-AGRI-2026-27")?.circularIds)!=="[]") throw new Error("BAU agricultural shared-cluster detail must not link the AGRI-cycle circular.");
if (requiredDetail("BUET-ALL-2026-27")?.seats!==1309 || requiredDetail("BUET-ALL-2026-27")?.exam?.format?.length>=120 ||
    byEventId("BUET-FEE-DEADLINE")?.startsAt!=="2027-01-08T15:00:00+06:00" ||
    byEventId("BUET-SHORTLIST") || byEventId("BUET-RESULT")) throw new Error("BUET 2026–27 reported seat, payment, shortlist or result details are incomplete.");
if (data.admissionCycles.find(x=>x.id==="RUET-2026-27")?.verification?.status!=="authority_announced" ||
    requiredDetail("RUET-ALL-2026-27")?.seats!==1235 ||
    byEventId("RUET-FEE-DEADLINE")?.startsAt!=="2027-01-10T12:00:00+06:00" ||
    byEventId("RUET-SHORTLIST")?.startsAt!=="2027-01-14T17:00:00+06:00" ||
    byEventId("RUET-SEAT-PLAN")?.startsAt!=="2027-01-17T17:00:00+06:00" ||
    byEventId("RUET-ADMIT-OPEN")?.startsAt!=="2027-01-20T17:00:00+06:00" ||
    byEventId("RUET-RESULT")?.dateOnly!=="2027-02-08") throw new Error("RUET full circular milestones are incomplete or over-verified.");
if (data.admissionDetails.filter(x=>x.cycleId==="MIST-2026-27").length!==4 ||
    requiredDetail("MIST-D-2026-27")?.seats!==240 ||
    byEventId("MIST-D-EXAM")?.startsAt!=="2027-02-06T09:00:00+06:00" ||
    requiredDetail("MIST-D-2026-27")?.exam?.format?.length>=120 ||
    requiredDetail("MIST-D-2026-27")?.verification?.status!=="officially_confirmed") throw new Error("MIST Unit D or revised official schedule is incomplete.");
const duUnits=data.admissionDetails.filter(x=>x.cycleId==="DU-2026-27");
if(duUnits.length!==5 || duUnits.reduce((n,x)=>n+(x.seats||0),0)!==6125 ||
   duUnits.some(x=>x.verification?.status!=="officially_confirmed" || x.eligibility?.secondTimeAllowed!==false || !x.eligibility?.eligibleHscYears?.includes(2026) || !x.exam?.durationMinutes || !x.exam?.format)) throw new Error("DU five-unit seat, eligibility or exam-format details are incomplete.");
if(requiredNotice("DU-CLASSES-START")?.reviewStatus!=="reviewed" || byEventId("DU-CLASSES-START")?.dateOnly!=="2027-03-28") throw new Error("DU expected class start notice is missing.");
if(byEventId("RU-PHOTO-VERIFY-RESULT")?.dateOnly!=="2026-12-08" ||
   byEventId("RU-PHOTO-CORRECTION-WINDOW")?.dateRange?.endsOn!=="2026-12-20" ||
   !requiredNotice("RU-PHOTO-SELFIE-CORRECTION-2026-12-02")?.summary?.includes("220")) throw new Error("RU photo/selfie verification and correction window is incomplete.");
if(["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].reduce((n,id)=>n+(requiredDetail(id)?.seats||0),0)!==1070 ||
   ["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].some(id=>requiredDetail(id)?.application?.feeBDT!==1000)) throw new Error("CoU revised seat allocation or application fee is incomplete.");
if(jnuSeatCheck()!==2957 || requiredNotice("JnU-QUOTA-GUIDELINE-2026-11-29")?.reviewStatus!=="needs_review" ||
   byEventId("JnU-CLASSES-START")?.dateOnly!=="2027-04-04") throw new Error("JnU unit seat/quota/class-start updates are incomplete.");
function jnuSeatCheck(){return data.admissionDetails.filter(x=>x.cycleId==="JnU-2026-27").reduce((n,x)=>n+(x.seats||0),0);}
if(byEventId("CU-APP-OPEN")?.verification?.status!=="pending_review" ||
   requiredNotice("CU-APPLICATION-START-CONFLICT-2026-12-04")?.reviewStatus!=="needs_review" ||
   !requiredDetail("CU-A-2026-27")?.exam?.venue?.includes("University of Dhaka")) throw new Error("CU application-date conflict, centres or supplementary eligibility is incomplete.");
const cuDetails=data.admissionDetails.filter(x=>x.cycleId==="CU-2026-27");
if(cuDetails.length!==7 || cuDetails.some(x=>x.application?.feeBDT!==1000 || x.application?.status!=="pending_review" || x.application?.opensOn!==undefined || !x.eligibility?.notes?.some(n=>n.includes("যোগ্যতার শর্ত এখনো JSON-এ যুক্ত করা হয়নি")))) throw new Error("CU per-unit fee, unresolved application opening or missing-eligibility note is incomplete.");
if(data.admissionCycles.find(x=>x.id==="CoU-2026-27")?.verification?.status!=="authority_announced" || data.universities.find(x=>x.id==="CoU")?.verification?.status!=="authority_announced") throw new Error("CoU revised seats and relaxed GPA must remain authority-announced until the revised full circular is uploaded.");
if(data.admissionCycles.find(x=>x.id==="IUT-2026-27")?.verification?.status!=="awaiting_official_notice" || data.admissionCycles.find(x=>x.id==="CUET-2026-27")?.verification?.status!=="tentative") throw new Error("IUT notice-pending or CUET tentative status is incorrect.");
if(agriDetail?.verification?.status!=="officially_confirmed" || event("AGRI-ADMIT-OPEN")?.verification?.status!=="pending_review") throw new Error("AGRI core schedule confirmation and separate admit-card conflict statuses are incorrect.");
if(kuet.eligibility.minimumSubjectGradePointsTotal!==16 || kuet.eligibility.minimumGradePointPerRequiredSubject!==3 ||
   kuet.exam.negativeMarkingPercent!==25 || kuet.exam.shortlistExpectedOn!=="2026-12-20" || kuet.exam.resultExpectedOn!=="2027-01-21") throw new Error("KUET updated eligibility and milestone fields are incomplete.");
if(JSON.stringify(butex.eligibility.eligibleSscYears)!=="[2023,2024]" || JSON.stringify(butex.eligibility.eligibleHscYears)!=="[2026]" || butex.exam.shortlistLimit!==14000) throw new Error("BUTEX passing years, fee or shortlist limit are incomplete.");
if(requiredSource("src-gst-24-varsity-window")?.sourceType!=="third_party_discovery_only" ||
   requiredSource("src-gst-revised-notice-2026-12-05")?.sourceType!=="official_authority_announcement" ||
   byEventId("GST-APP-OPEN")?.startsAt!=="2026-12-09T12:00:00+06:00" || byEventId("GST-APP-OPEN")?.verification?.status!=="officially_confirmed" ||
   byEventId("GST-APP-DEADLINE")?.startsAt!=="2027-01-10T23:59:00+06:00" || byEventId("GST-APP-DEADLINE")?.verification?.status!=="officially_confirmed") throw new Error("GST revised 5 December application window is missing.");
if(requiredDetail("AGRI-ALL-2026-27")?.eligibility?.minimumCombinedGpa!==8 ||
   byEventId("AGRI-ADMIT-OPEN")?.dateOnly!=="2026-12-27" ||
   byEventId("AGRI-ADMIT-OPEN")?.verification?.status!=="pending_review") throw new Error("AGRI revised GPA/result workflow or live-vs-PDF admit-card conflict is missing.");
const duCycleStats=data.admissionCycles.find(x=>x.id==="DU-2026-27")?.applicationStats;
if(duCycleStats?.totalApplicants!==248224 || duCycleStats?.totalSeats!==6125 || data.admissionDetails.find(x=>x.id==="DU-IBA-2026-27")?.exam?.candidatesAppeared!==10580) throw new Error("DU final application totals or completed IBA attendance count are missing.");
const ruCycleStats=data.admissionCycles.find(x=>x.id==="RU-2026-27")?.applicationStats;
if(ruCycleStats?.totalApplications!==271474 || JSON.stringify(ruCycleStats?.byUnit)!==JSON.stringify({A:122952,B:32166,C:116356}) || data.admissionDetails.filter(x=>x.cycleId==="RU-2026-27").some(x=>x.eligibility?.supplementaryHsc2026?.applyWithinDaysAfterResult!==7)) throw new Error("RU unit-wise application totals or seven-day supplementary/re-scrutiny rule are missing.");
const ruetEligibility=requiredDetail("RUET-ALL-2026-27")?.eligibility;
if(JSON.stringify(ruetEligibility?.eligibleSscYears)!=="[2023,2024]" || ruetEligibility?.minimumSscGpa!==4 || JSON.stringify(ruetEligibility?.eligibleHscYears)!=="[2026]" || ruetEligibility?.minimumSubjectGradePointsTotal!==13 || ruetEligibility?.minimumGradePointPerRequiredSubject!==4 || requiredDetail("RUET-ALL-2026-27")?.exam?.shortlistLimit!==18000) throw new Error("RUET published eligibility and top-18,000 shortlist are incomplete.");
const juExamIds=["JU-A-2026-27","JU-B-2026-27","JU-C-2026-27","JU-C1-2026-27","JU-D-2026-27","JU-E-2026-27","JU-IBA-2026-27"];
if(juExamIds.some(id=>{const x=requiredDetail(id)?.exam;return x?.questionCount!==80 || x?.durationMinutes!==55 || x?.omrExtraMinutes!==5 || x?.totalMarks!==90 || x?.gpaMarks!==10 || x?.negativeMarkPerWrongAnswer!==0.2 || x?.passMarks!==40 || x?.passMarksOutOf!==90 || !x?.venue?.includes("Jahangirnagar University campus");})) throw new Error("JU 80-question/90-mark/55-minute exam, GPA marks, pass mark or campus-only venue data is incomplete.");
if(requiredDetail("MBBS-ALL-2026-27")?.seats!==5270 || requiredDetail("MBBS-ALL-2026-27")?.exam?.totalMarks!==200 ||
   requiredDetail("BDS-ALL-2026-27")?.seats!==545 || requiredDetail("BDS-ALL-2026-27")?.exam?.passMark!==40 ||
   requiredDetail("MBBS-ALL-2026-27")?.application?.combinedMbbsBdsFeePaidCandidates!==93519 ||
   requiredDetail("BDS-ALL-2026-27")?.exam?.attendanceSheetDownload?.availableFromOn!=="2026-12-15" ||
   requiredDetail("MBBS-ALL-2026-27")?.exam?.attendanceSheetDownload?.availableUntilOn!=="2026-12-17") throw new Error("MBBS/BDS public seats, fee-paid applicant count, attendance-sheet window or marks are incomplete.");
if(!requiredDetail("AFMC-ALL-2026-27")?.application?.notes?.some(x=>x.includes("আসন পূর্ণ"))) throw new Error("AFMC full-centre early closure rule is missing.");
if(requiredDetail("AAUB-BSC-2026-27")?.application?.status!=="pending_review" ||
   requiredDetail("AAUB-BSC-2026-27")?.application?.feeBDT!==1000 ||
   requiredDetail("AAUB-BSC-2026-27")?.exam?.dateOnly!=="2027-01-30") throw new Error("AAUB live portal update and pending application window are incomplete.");
if(requiredNotice("SC-STAY-VACATED-2026-11-23")?.reviewStatus!=="reviewed") throw new Error("Appellate Division stay-order legal update is missing.");
for (const collection of ["universities","admissionCycles","admissionDetails","events","examCenters","circulars"]) {
  for (const record of data[collection]) {
    if (["authority_announced","pending_review"].includes(record.verification?.status) &&
        (!record.verification.changeNote?.trim() || !Array.isArray(record.verification.sources) || !record.verification.sources.length)) {
      throw new Error(collection+" "+record.id+" must retain a changeNote and source IDs while not officially confirmed.");
    }
  }
}

process.stdout.write("Admission data valid: " + data.universities.length + " routes, " + data.admissionDetails.length + " unit records, " + data.events.length + " events.\n");

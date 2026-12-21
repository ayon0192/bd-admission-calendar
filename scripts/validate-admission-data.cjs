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
  if (!detail.sharedScheduleId && (!app.opensAt && !app.opensOn || !app.closesAt && !app.closesOn) && !app.status) {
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
for (const detail of data.admissionDetails) {
  if (!detail.sharedScheduleId) continue;
  const shared = data.admissionDetails.find(x => x.id === detail.sharedScheduleId);
  if (!shared || shared.id === detail.id || shared.sharedScheduleId ||
      !shared.application || !shared.exam || !shared.eligibility) {
    throw new Error("Invalid or incomplete shared admission schedule reference: " + detail.id + " -> " + detail.sharedScheduleId);
  }
}
const event = id => data.events.find(x => x.id === id);
if (!event("DU-APP-DEADLINE") || event("DU-APP-DEADLINE").startsAt !== "2026-11-28T00:00:00+06:00") throw new Error("DU extended deadline is missing or incorrect.");
if (event("RU-A-EXAM")?.dateOnly !== "2027-02-20" || event("RU-B-EXAM")?.dateOnly !== "2027-02-12" || event("RU-C-EXAM")?.dateOnly !== "2027-02-13") throw new Error("RU official unit exam dates are missing or incorrect.");
if (event("RU-A-EXAM")?.shifts?.[1]?.startsAt !== "13:00" || event("RU-B-EXAM")?.shifts?.[1]?.startsAt !== "15:00" || event("RU-C-EXAM")?.shifts?.[1]?.startsAt !== "13:00") throw new Error("RU official two-shift examination times are missing or incorrect.");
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
if (event("COU-APP-OPEN")?.dateOnly !== "2026-12-15" || event("COU-APP-OPEN")?.verification?.status !== "officially_confirmed") throw new Error("CoU Registrar-announced 15 December application opening is missing.");
if (event("COU-APP-DEADLINE")?.dateOnly !== "2026-12-31" || event("COU-A-EXAM")?.dateOnly !== "2027-02-05" || event("COU-B-EXAM")?.dateOnly !== "2027-02-06" || event("COU-B-EXAM")?.startsAt !== "2027-02-06T15:30:00+06:00" || event("COU-C-EXAM")?.dateOnly !== "2027-02-07" || event("COU-C-EXAM")?.startsAt !== "2027-02-07T15:30:00+06:00" || data.admissionDetails.filter(x=>x.cycleId==="CoU-2026-27").some(x=>x.application?.opensOn!=="2026-12-15" || x.verification?.status!=="officially_confirmed")) throw new Error("CoU updated application/B Unit times are missing.");
if (event("BUET-EXAM")?.dateOnly !== "2027-02-01" || event("BUET-EXAM")?.verification?.status !== "officially_confirmed" || event("BUET-EXAM")?.startsAt || event("BUET-APP-OPEN")?.dateOnly !== "2026-12-01") throw new Error("BUET final 22 November circular exam date or application opening is missing.");
if (event("CU-APP-OPEN")?.dateOnly !== "2026-12-10" || event("CU-APP-OPEN")?.startsAt !== "2026-12-10T16:00:00+06:00" || event("CU-APP-OPEN")?.verification?.status !== "officially_confirmed" || event("CU-APP-DEADLINE")?.startsAt !== "2027-01-10T23:59:00+06:00" || event("CU-FEE-DEADLINE")?.startsAt !== "2027-01-12T23:59:00+06:00" || event("CU-B-EXAM")?.startsAt !== "2027-02-05T10:30:00+06:00") throw new Error("CU official portal window and unit times missing.");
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
if (event("GST-C-EXAM")?.dateOnly !== "2027-03-19" || event("GST-B-EXAM")?.dateOnly !== "2027-03-20" || event("GST-A-EXAM")?.dateOnly !== "2027-03-27" || event("GST-D-EXAM")?.dateOnly !== "2027-03-27" || event("GST-D-EXAM")?.startsAt !== "2027-03-27T15:00:00+06:00") throw new Error("GST current signed committee exam dates/times missing.");
if (event("CUET-EXAM-TENTATIVE")?.verification?.status !== "tentative") throw new Error("CUET probable date must remain tentative.");
if (event("KUET-APP-OPEN")?.startsAt !== "2026-11-10T10:00:00+06:00" || event("KUET-APP-DEADLINE")?.startsAt !== "2026-12-10T17:00:00+06:00") throw new Error("KUET official application window is incomplete.");
if (event("KUET-ELIGIBLE-LIST")?.dateOnly !== "2026-12-20") throw new Error("KUET eligible-candidate list date is missing.");
if (event("KUET-EXAM")?.startsAt !== "2027-01-08T09:30:00+06:00" || event("KUET-EXAM")?.endsAt !== "2027-01-08T12:30:00+06:00") throw new Error("KUET official exam time is missing.");
if (event("KUET-RESULT")?.dateOnly !== "2027-01-21") throw new Error("KUET merit/department-choice notice date is missing.");
const kuetDetail = data.admissionDetails.find(x => x.id === "KUET-ALL-2026-27");
if (!kuetDetail?.application?.feeNote?.includes("১,৫০০") || !kuetDetail?.application?.feeNote?.includes("১,৮০০") || kuetDetail?.seats !== 1105 || !kuetDetail?.eligibility) throw new Error("KUET center-wise fees, seats or eligibility are incomplete.");
const agriDetail = data.admissionDetails.find(x => x.id === "AGRI-ALL-2026-27");
const bauDetail = data.admissionDetails.find(x => x.id === "BAU-AGRI-2026-27");
const sauDetail = data.admissionDetails.find(x => x.id === "SAU-AGRI-2026-27");
if (agriDetail?.application?.feeBDT !== 1600 || agriDetail?.seats !== 3795 ||
    bauDetail?.seats !== 1066 || sauDetail?.seats !== 705 ||
    bauDetail?.sharedScheduleId !== agriDetail?.id || sauDetail?.sharedScheduleId !== agriDetail?.id ||
    [bauDetail, sauDetail].some(x => ["application", "exam", "eligibility", "circularIds"].some(k => Object.hasOwn(x || {}, k)))) {
  throw new Error("Agricultural Cluster shared schedule references or university seat totals are incorrect.");
}
if (event("AGRI-ADMIT-OPEN")?.dateOnly !== "2026-12-27" || event("AGRI-ADMIT-OPEN")?.verification?.status !== "officially_confirmed" || !event("AGRI-ADMIT-OPEN")?.verification?.changeNote?.includes("27 December")) throw new Error("Agricultural Cluster admit-card date conflict must remain pending review.");
if (event("AGRI-SEAT-PLAN")?.dateOnly !== "2026-12-27" || event("AGRI-RESULT")?.dateOnly !== "2027-01-07") throw new Error("Agricultural Cluster seat-plan or result milestone is missing.");

if (event("BUTEX-ADMIT-PERIOD")?.dateRange?.startsOn !== "2027-01-17" || event("BUTEX-ADMIT-PERIOD")?.dateRange?.endsOn !== "2027-01-24") throw new Error("BUTEX official admit-card window is missing.");
if (event("BUTEX-SHORTLIST")?.verification?.status !== "officially_confirmed" || event("BUTEX-RESULT")?.verification?.status !== "tentative") throw new Error("BUTEX shortlist/result publication statuses are incorrect.");
if ([1500,1200,1200,1400,1200].some((fee,i)=>data.admissionDetails.find(x=>x.id===["DU-IBA-2026-27","DU-SCI-2026-27","DU-ALSS-2026-27","DU-FINE-2026-27","DU-BUS-2026-27"][i])?.application?.feeBDT!==fee)) throw new Error("DU unit-wise application fees are incomplete.");
if (["MBBS-ALL-2026-27","BDS-ALL-2026-27"].some(id=>data.admissionDetails.find(x=>x.id===id)?.exam?.admitCard?.availableFrom!=="2026-12-14T00:00:00+06:00")) throw new Error("MBBS/BDS admit-card window is missing from detail records.");
if (data.admissionDetails.find(x=>x.id==="AFMC-ALL-2026-27")?.exam?.admitCard?.availableFrom!=="2027-01-12T10:00:00+06:00") throw new Error("AFMC admit-card window is missing from detail record.");

if (!["officially_confirmed","pending_review"].includes(data.admissionCycles.find(x => x.id === "JnU-2026-27")?.verification?.status) || event("JnU-APP-OPEN")?.verification?.status !== "officially_confirmed" || event("JnU-APP-OPEN")?.startsAt !== "2026-11-25T12:00:00+06:00") throw new Error("JnU final 25 November opening schedule is missing.");
if (data.admissionDetails.filter(x => x.cycleId === "JnU-2026-27").some(x => !["officially_confirmed","pending_review"].includes(x.verification?.status) || JSON.stringify(x.eligibility?.eligibleHscYears) !== "[2026]" || x.eligibility?.secondTimeAllowed !== false || x.application?.opensAt !== "2026-11-25T12:00:00+06:00")) throw new Error("JnU final HSC 2026-only eligibility and no-second-time rule are incomplete.");
if (data.notices.find(x => x.id === "JnU-ADMISSION-CIRCULAR-REVIEW-2026-27")?.reviewStatus !== "reviewed" || data.notices.find(x => x.id === "JnU-FINAL-GUIDELINE-ELIGIBILITY-2026-11-25")?.reviewStatus !== "reviewed") throw new Error("JnU final guideline and resolved opening/HSC eligibility notice must be recorded.");
if (data.admissionDetails.filter(x => x.cycleId === "RU-2026-27").some(x => x.verification?.status !== "officially_confirmed") || data.admissionDetails.filter(x => x.cycleId === "DU-2026-27").some(x => x.verification?.status !== "officially_confirmed")) throw new Error("DU and RU official unit-specific admission conditions must be confirmed.");


if (data.universities.find(x => x.id === "MIST")?.verification?.status !== "officially_confirmed" || data.admissionCycles.find(x => x.id === "MIST-2026-27")?.verification?.status !== "officially_confirmed") throw new Error("MIST official revised notice must be officially confirmed.");
const mistCycle = data.admissionCycles.find(x => x.id === "MIST-2026-27");
const expectedMistFees = [1300, 1500, 1100, 1300, 1500, 1700];
if (!Array.isArray(mistCycle?.applicationFeeOptions) ||
    JSON.stringify(mistCycle.applicationFeeOptions.map(x => x.feeBDT)) !== JSON.stringify(expectedMistFees) ||
    data.admissionDetails.filter(x => x.cycleId === "MIST-2026-27").some(x => x.application?.feeOptions !== undefined)) {
  throw new Error("MIST shared application fee options must be stored once on its admission cycle.");
}
if (data.admissionDetails.filter(x => x.cycleId === "MIST-2026-27").some(x => x.verification?.status !== "officially_confirmed") || data.events.filter(x => x.cycleId === "MIST-2026-27").some(x => x.verification?.status !== "officially_confirmed")) throw new Error("All MIST revised 2026–27 details and events must be officially confirmed.");
if (data.universities.find(x => x.id === "BAU")?.verification?.status !== "officially_confirmed") throw new Error("BAU cluster participation must be supported by the direct ACAS circular.");



const byEventId = id => data.events.find(x => x.id === id);
const byNoticeId = id => data.notices.find(x => x.id === id);
if (data.admissionCycles.find(x => x.id === "BUET-2026-27")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-APP-OPEN")?.startsAt !== "2026-12-01T10:00:00+06:00" || byEventId("BUET-APP-OPEN")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-EXAM")?.dateOnly !== "2027-02-01" || byEventId("BUET-EXAM")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-APP-DEADLINE")?.verification?.status !== "officially_confirmed" || byEventId("BUET-FEE-DEADLINE")?.verification?.status !== "officially_confirmed" ||
    byEventId("BUET-SHORTLIST")?.dateOnly !== "2027-01-16" || byEventId("BUET-SHORTLIST")?.verification?.status !== "tentative" || byEventId("BUET-RESULT") ||
    byNoticeId("BUET-FINAL-CIRCULAR-2026-11-22")?.reviewStatus !== "reviewed") throw new Error("BUET final circular schedule or milestones are missing or mislabelled.");
const sustDetail = data.admissionDetails.find(x => x.id === "SUST-ALL-2026-27");
if (data.admissionCycles.find(x => x.id === "SUST-2026-27")?.verification?.status !== "officially_confirmed" ||
    sustDetail?.application?.status !== "officially_confirmed" || sustDetail?.application?.opensOn !== "2026-12-20" ||
    sustDetail?.application?.closesAt !== "2027-01-02T23:59:00+06:00" || sustDetail?.application?.feeNote?.includes("১,২৫০") !== true ||
    sustDetail?.eligibility?.eligibleHscYears?.includes(2026) !== true || sustDetail?.eligibility?.eligibleSscYears?.includes(2024) !== true ||
    event("SUST-EXAM-DAY-1")?.startsAt !== "2027-01-17T14:30:00+06:00" || event("SUST-EXAM-DAY-2")?.startsAt !== "2027-01-18T14:30:00+06:00" ||
    data.events.filter(x => x.cycleId === "SUST-2026-27" && x.type === "admission_test").some(x => x.verification?.status !== "officially_confirmed") ||
    byNoticeId("SUST-RESCHEDULE-REPORT-ONLY-2026-27")?.reviewStatus !== "reviewed") throw new Error("SUST official 2026–27 application, eligibility, unit-wise fee and exam schedule must be preserved.");
const juSeatTotal = data.admissionDetails.filter(x => x.cycleId === "JU-2026-27").reduce((n,x) => n + (x.seats || 0), 0);
if (juSeatTotal !== 1848 || byNoticeId("JU-REVISED-CIRCULAR-2026-27")?.reviewStatus !== "reviewed") throw new Error("JU revised circular total must reconcile to 1,848.");
if (byNoticeId("JnU-APPLICATION-LAUNCH-NEWS-2026-27")?.reviewStatus !== "reviewed" || data.admissionDetails.filter(x => x.cycleId === "JnU-2026-27").some(x => !["officially_confirmed","pending_review"].includes(x.verification?.status))) throw new Error("JnU official inauguration and final guideline status are incomplete.");
const ruDetails = data.admissionDetails.filter(x => x.cycleId === "RU-2026-27").sort((a,b) => a.id.localeCompare(b.id));
if (JSON.stringify(ruDetails.map(x => x.application?.feeBDT)) !== "[1320,1100,1320]" ||
    JSON.stringify(ruDetails.map(x => x.seats)) !== "[1876,544,1536]" ||
    ruDetails.some(x => !x.eligibility?.eligibleHscYears?.includes(2025) || !x.exam?.format?.includes("80 questions") || !x.exam?.note)) throw new Error("RU published fees, seats, eligibility or test logistics are incomplete.");
if (ruDetails.some(x => x.verification?.status !== "officially_confirmed") ||
    byNoticeId("RU-ADMIT-CARD-TO-BE-ANNOUNCED-2026-27")?.reviewStatus !== "reviewed" ||
    byNoticeId("RU-POST-TEST-STAGES-2026-27")?.reviewStatus !== "reviewed" || byEventId("RU-APP-OPEN")?.startsAt) throw new Error("RU pending stages or opening-minute conflict are not represented safely.");
if (byNoticeId("RUET-POST-TEST-STAGES-2026-27")?.reviewStatus !== "reviewed") throw new Error("RUET lifecycle notice is missing.");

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
const requiredDetail = id => data.admissionDetails.find(x=>x.id===id);
const kuet = requiredDetail("KUET-ALL-2026-27");
const butex = requiredDetail("BUTEX-ALL-2026-27");
const requiredNotice = id => data.notices.find(x=>x.id===id);
const requiredSource = id => data.sources.find(x=>x.id===id);
if (!data.universities.find(x=>x.id==="SAU") || data.universities.find(x=>x.id==="SAU").institutionGroup!=="specialized_public_institution" ||
    !data.admissionCycles.find(x=>x.id==="SAU-2026-27") || requiredDetail("SAU-AGRI-2026-27")?.seats!==705 ||
    requiredDetail("SAU-AGRI-2026-27")?.sharedScheduleId!=="AGRI-ALL-2026-27" ||
    requiredDetail("BAU-AGRI-2026-27")?.seats!==1066 ||
    requiredDetail("BAU-AGRI-2026-27")?.sharedScheduleId!=="AGRI-ALL-2026-27") {
  throw new Error("SAU/BAU 2026–27 cluster routes must retain their seat counts and reference the shared AGRI schedule.");
}
if (requiredDetail("BUET-ALL-2026-27")?.seats!==1309 || requiredDetail("BUET-ALL-2026-27")?.exam?.format?.length>=120 ||
    byEventId("BUET-FEE-DEADLINE")?.startsAt!=="2027-01-08T15:00:00+06:00" ||
    byEventId("BUET-SHORTLIST")?.dateOnly !== "2027-01-16" || byEventId("BUET-SHORTLIST")?.verification?.status !== "tentative" || byEventId("BUET-RESULT")) throw new Error("BUET 2026–27 reported seat, payment, expected shortlist or result details are incomplete.");
if (data.admissionCycles.find(x=>x.id==="RUET-2026-27")?.verification?.status!=="officially_confirmed" ||
    requiredDetail("RUET-ALL-2026-27")?.seats!==1235 ||
    byEventId("RUET-FEE-DEADLINE")?.startsAt!=="2027-01-10T12:00:00+06:00" ||
    byEventId("RUET-SHORTLIST")?.startsAt!=="2027-01-14T17:00:00+06:00" ||
    byEventId("RUET-SEAT-PLAN")?.startsAt!=="2027-01-17T17:00:00+06:00" ||
    byEventId("RUET-ADMIT-OPEN")?.startsAt!=="2027-01-20T17:00:00+06:00" ||
    byEventId("RUET-RESULT")?.dateOnly!=="2027-02-08" ||
     byEventId("RUET-SHORTLIST")?.verification?.status!=="tentative" ||
     byEventId("RUET-RESULT")?.verification?.status!=="tentative" ||
     !data.sources.some(s=>s.id==="src-ruet-official-circular-2026-12-02" && s.sourceType==="official_university_notice" && s.url==="https://admission.ruet.ac.bd/notices/uploads/2026/02-12-26_Admission_Notice-2026-27_compressed-1-6349d0.pdf") ||
     data.circulars.find(x=>x.id==="RUET-CIRCULAR-2026-27")?.documentUrl!=="https://admission.ruet.ac.bd/notices/uploads/2026/02-12-26_Admission_Notice-2026-27_compressed-1-6349d0.pdf") throw new Error("RUET official circular source, lifecycle milestones or tentative labels are incomplete.");
if (data.admissionDetails.filter(x=>x.cycleId==="MIST-2026-27").length!==4 ||
    requiredDetail("MIST-D-2026-27")?.seats!==240 ||
    byEventId("MIST-D-EXAM")?.startsAt!=="2027-02-06T09:00:00+06:00" ||
    requiredDetail("MIST-D-2026-27")?.exam?.format?.length>=120 ||
    requiredDetail("MIST-D-2026-27")?.verification?.status!=="officially_confirmed") throw new Error("MIST Unit D or revised official schedule is incomplete.");
const duUnits=data.admissionDetails.filter(x=>x.cycleId==="DU-2026-27" && x.id!=="DU-PLAYER-2026-27");
if(duUnits.length!==5 || duUnits.reduce((n,x)=>n+(x.seats||0),0)!==6125 ||
   duUnits.some(x=>x.verification?.status!=="officially_confirmed" || x.eligibility?.secondTimeAllowed!==false || !x.eligibility?.eligibleHscYears?.includes(2026) || !x.exam?.durationMinutes || !x.exam?.format)) throw new Error("DU five-unit seat, eligibility or exam-format details are incomplete.");
if(byEventId("DU-CLASSES-START")?.dateOnly!=="2027-03-28" || byEventId("DU-CLASSES-START")?.verification?.status!=="authority_announced") throw new Error("DU expected class-start event is missing.");
if(byEventId("RU-PHOTO-VERIFY-RESULT")?.dateOnly!=="2026-12-08" ||
   byEventId("RU-PHOTO-CORRECTION-WINDOW")?.dateOnly!=="2026-12-20" || byEventId("RU-PHOTO-CORRECTION-WINDOW")?.startsAt!=="2026-12-20T18:00:00+06:00" ||
   !requiredNotice("RU-PHOTO-SELFIE-CORRECTION-2026-12-02")?.summary?.includes("220")) throw new Error("RU photo/selfie verification and correction window is incomplete.");
if(["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].reduce((n,id)=>n+(requiredDetail(id)?.seats||0),0)!==1060 ||
   ["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].some(id=>requiredDetail(id)?.application?.feeBDT!==1000)) throw new Error("CoU revised seat allocation or application fee is incomplete.");
if(jnuSeatCheck()!==2957 || requiredNotice("JnU-QUOTA-GUIDELINE-2026-11-29")?.reviewStatus!=="needs_review" ||
   byEventId("JnU-CLASSES-START")?.dateOnly!=="2027-04-04") throw new Error("JnU unit seat/quota/class-start updates are incomplete.");
function jnuSeatCheck(){return data.admissionDetails.filter(x=>x.cycleId==="JnU-2026-27").reduce((n,x)=>n+(x.seats||0),0);}
if(byEventId("CU-APP-OPEN")?.verification?.status!=="officially_confirmed" ||
   requiredNotice("CU-APPLICATION-START-CONFLICT-2026-12-04")?.reviewStatus!=="reviewed" ||
   !requiredDetail("CU-A-2026-27")?.exam?.venue?.includes("University of Dhaka")) throw new Error("CU portal start-date conflict resolution or exam-centre detail missing.");
const cuDetails=data.admissionDetails.filter(x=>x.cycleId==="CU-2026-27");
if(cuDetails.length!==7 || cuDetails.some(x=>x.application?.feeBDT!==1000 || x.application?.status!=="officially_confirmed" || x.application?.opensOn!=="2026-12-10" || x.application?.opensAt!=="2026-12-10T16:00:00+06:00" || x.exam?.startsAt?.slice(11,16)!=="10:30" || !x.eligibility?.notes?.some(n=>/মোট.*কমপক্ষে/.test(n)) || x.eligibility?.notes?.some(n=>n.includes("যোগ্যতার শর্ত এখনো JSON-এ যুক্ত করা হয়নি"))) || !requiredSource("src-cu-gpa-update-2026-12-06") || !data.admissionCycles.find(x=>x.id==="CU-2026-27")?.verification?.changeNote?.includes("পোষ্য কোটা বহাল") || data.admissionCycles.find(x=>x.id==="CU-2026-27")?.seats!==undefined) throw new Error("CU GPA criteria, confirmed portal window and pending seats are incomplete.");
if(data.admissionCycles.find(x=>x.id==="CoU-2026-27")?.verification?.status!=="officially_confirmed" || data.universities.find(x=>x.id==="CoU")?.verification?.status!=="officially_confirmed") throw new Error("CoU official guideline and revised seat allocation must remain officially confirmed.");
if(data.admissionCycles.find(x=>x.id==="IUT-2026-27")?.verification?.status!=="awaiting_official_notice" || data.admissionCycles.find(x=>x.id==="CUET-2026-27")?.verification?.status!=="tentative") throw new Error("IUT notice-pending or CUET tentative status is incorrect.");
if(agriDetail?.verification?.status!=="officially_confirmed" || event("AGRI-ADMIT-OPEN")?.verification?.status!=="officially_confirmed") throw new Error("AGRI core schedule confirmation and separate admit-card conflict statuses are incorrect.");
if(kuet.eligibility.minimumSubjectGradePointsTotal!==16 || kuet.eligibility.minimumGradePointPerRequiredSubject!==3 ||
   kuet.exam.negativeMarkingPercent!==25 || kuet.exam.shortlistExpectedOn!=="2026-12-20" || kuet.exam.resultExpectedOn!=="2027-01-21") throw new Error("KUET updated eligibility and milestone fields are incomplete.");
if(JSON.stringify(butex.eligibility.eligibleSscYears)!=="[2023,2024]" || JSON.stringify(butex.eligibility.eligibleHscYears)!=="[2026]" || butex.exam.shortlistLimit!==14000) throw new Error("BUTEX passing years, fee or shortlist limit are incomplete.");
if(requiredSource("src-gst-24-varsity-window")?.sourceType!=="third_party_discovery_only" || requiredSource("src-gst-revised-notice-2026-12-05")?.sourceType!=="official_authority_announcement" || requiredSource("src-gst-pstu-official-notice-2026-12-09")?.sourceType!=="official_university_notice" || requiredSource("src-gst-neu-signed-circular-2026-27")?.sourceType!=="official_university_notice" || byEventId("GST-APP-OPEN")?.startsAt!=="2026-12-15T12:00:00+06:00" || byEventId("GST-APP-OPEN")?.verification?.status!=="officially_confirmed" || byEventId("GST-APP-DEADLINE")?.startsAt!=="2027-01-15T23:59:00+06:00" || byEventId("GST-APP-DEADLINE")?.verification?.status!=="officially_confirmed" || requiredDetail("GST-A-2026-27")?.exam?.dateOnly!=="2027-03-27" || requiredDetail("GST-D-2026-27")?.exam?.startsAt!=="2027-03-27T15:00:00+06:00") throw new Error("GST PSTU notice window and signed exam schedule are missing.");
if(requiredDetail("AGRI-ALL-2026-27")?.eligibility?.minimumCombinedGpa!==8 ||
   byEventId("AGRI-ADMIT-OPEN")?.dateOnly!=="2026-12-27" ||
   byEventId("AGRI-ADMIT-OPEN")?.verification?.status!=="officially_confirmed") throw new Error("AGRI revised GPA/result workflow or live-vs-PDF admit-card conflict is missing.");
const duCycleStats=data.admissionCycles.find(x=>x.id==="DU-2026-27")?.applicationStats;
if(duCycleStats?.totalApplications!==248224 || duCycleStats?.totalSeats!==6125 || data.admissionDetails.find(x=>x.id==="DU-IBA-2026-27")?.exam?.candidatesAppeared!==10580) throw new Error("DU final application totals or completed IBA attendance count are missing.");
const ruCycleStats=data.admissionCycles.find(x=>x.id==="RU-2026-27")?.applicationStats;
if(ruCycleStats?.totalApplications!==271474 || JSON.stringify(ruCycleStats?.byUnit)!==JSON.stringify({A:122952,B:32166,C:116356}) || data.admissionDetails.filter(x=>x.cycleId==="RU-2026-27").some(x=>x.eligibility?.supplementaryHsc2026?.applyWithinDaysAfterResult!==7)) throw new Error("RU unit-wise application totals or seven-day supplementary/re-scrutiny rule are missing.");
const ruetEligibility=requiredDetail("RUET-ALL-2026-27")?.eligibility;
if(JSON.stringify(ruetEligibility?.eligibleSscYears)!=="[2023,2024]" || ruetEligibility?.minimumSscGpa!==4 || JSON.stringify(ruetEligibility?.eligibleHscYears)!=="[2026]" || ruetEligibility?.minimumSubjectGradePointsTotal!==13 || ruetEligibility?.minimumGradePointPerRequiredSubject!==4 || requiredDetail("RUET-ALL-2026-27")?.exam?.shortlistLimit!==18000) throw new Error("RUET published eligibility and top-18,000 shortlist are incomplete.");
const juExamIds=["JU-A-2026-27","JU-B-2026-27","JU-C-2026-27","JU-C1-2026-27","JU-D-2026-27","JU-E-2026-27","JU-IBA-2026-27"];
if(juExamIds.some(id=>{const x=requiredDetail(id)?.exam;return x?.questionCount!==80 || x?.durationMinutes!==55 || x?.omrExtraMinutes!==5 || x?.totalMarks!==100 || x?.gpaMarks!==10 || x?.negativeMarkPerWrongAnswer!==0.2 || x?.passMarks!==40 || x?.passMarksOutOf!==90 || !x?.venue?.includes("Jahangirnagar University campus");})) throw new Error("JU 80-question/90-mark/55-minute exam, GPA marks, pass mark or campus-only venue data is incomplete.");
if(requiredDetail("MBBS-ALL-2026-27")?.seats!==5270 || requiredDetail("MBBS-ALL-2026-27")?.exam?.totalMarks!==200 ||
   requiredDetail("BDS-ALL-2026-27")?.seats!==545 || requiredDetail("BDS-ALL-2026-27")?.exam?.passMark!==40 ||
   requiredDetail("MBBS-ALL-2026-27")?.application?.combinedMbbsBdsFeePaidCandidates!==93519 ||
   requiredDetail("BDS-ALL-2026-27")?.exam?.attendanceSheetDownload?.availableFromOn!=="2026-12-15" ||
   requiredDetail("MBBS-ALL-2026-27")?.exam?.attendanceSheetDownload?.availableUntilOn!=="2026-12-17") throw new Error("MBBS/BDS public seats, fee-paid applicant count, attendance-sheet window or marks are incomplete.");
if(!requiredDetail("AFMC-ALL-2026-27")?.application?.notes?.some(x=>x.includes("আসন পূর্ণ"))) throw new Error("AFMC full-centre early closure rule is missing.");
if(requiredNotice("SC-STAY-VACATED-2026-11-23")?.reviewStatus!=="reviewed") throw new Error("Appellate Division stay-order legal update is missing.");
for (const collection of ["universities","admissionCycles","admissionDetails","events","examCenters","circulars"]) {
  for (const record of data[collection]) {
    if (["authority_announced","pending_review"].includes(record.verification?.status) &&
        (!record.verification.changeNote?.trim() || !Array.isArray(record.verification.sources) || !record.verification.sources.length)) {
      throw new Error(collection+" "+record.id+" must retain a changeNote and source IDs while not officially confirmed.");
    }
  }
}

if (requiredDetail("AFMC-ALL-2026-27")?.application?.closesAt !== "2027-01-04T23:59:00+06:00" || byEventId("AFMC-APP-DEADLINE")?.dateOnly !== "2027-01-04" || byEventId("AFMC-APP-DEADLINE")?.verification?.status !== "authority_announced" || !requiredSource("src-afmc-teletalk-instruction-2026-27")?.url?.includes("afmc.teletalk.com.bd/docs/AFMC")) throw new Error("AFMC Teletalk deadline/source conflict missing.");
if (requiredSource("src-ruet-official-prospectus-2026-27")?.sourceType !== "official_university_notice" || requiredSource("src-ruet-official-fees-2026-12-02")?.sourceType !== "official_university_notice" || !requiredDetail("RUET-ALL-2026-27")?.application?.feeNote?.includes("১,৫০০") || !requiredDetail("RUET-ALL-2026-27")?.application?.feeNote?.includes("১,৭০০") || !requiredDetail("RUET-ALL-2026-27")?.seatNote?.includes("1,235")) throw new Error("RUET official fee source / discrepancy note missing.");

if (data.admissionDetails.filter(x=>x.cycleId==="KU-2026-27").reduce((n,x)=>n+(x.seats||0),0)!==1109 || ["KU-A-2026-27","KU-B-2026-27","KU-C-2026-27","KU-D-2026-27"].some(id=>!requiredDetail(id)?.programmes?.length || !requiredDetail(id)?.eligibility || requiredDetail(id)?.verification?.status!=="officially_confirmed") || byEventId("KU-CLASSES-START")?.dateOnly!=="2027-07-18") throw new Error("KU unit details, 1,109 seats or class-start date missing.");
if (!requiredSource("src-cou-official-guideline-2026-12-15") || !data.circulars.some(x=>x.id==="COU-GUIDELINE-2026-27") || requiredDetail("CoU-A-2026-27")?.seats!==350 || requiredDetail("CoU-B-2026-27")?.seats!==470 || requiredDetail("CoU-C-2026-27")?.seats!==240) throw new Error("CoU official guideline and corrected unit seats missing.");
if (!requiredSource("src-jnu-portal-payment-extension-2026-12-11") || byEventId("JnU-FEE-PAYMENT-EXTENSION")?.startsAt!=="2026-12-11T23:59:00+06:00") throw new Error("JnU limited payment extension missing.");
if (!requiredSource("src-agri-acas-faq-2026-27") || requiredDetail("AGRI-ALL-2026-27")?.admissionProcess?.initialAdmissionConfirmationFeeBDT!==10000 || requiredDetail("AGRI-ALL-2026-27")?.admissionProcess?.automaticMigrationRounds!==3) throw new Error("Agricultural Cluster FAQ post-result process missing.");
if (!requiredSource("src-ruet-official-prospectus-2026-27") || requiredDetail("RUET-ALL-2026-27")?.application?.status!=="officially_confirmed" || !requiredDetail("RUET-ALL-2026-27")?.seatNote?.includes("1,235") || requiredDetail("RUET-ALL-2026-27")?.programmes?.reduce((n,x)=>n+(x.seats||0),0)!==1230 || requiredDetail("RUET-ALL-2026-27")?.programmes?.some(x=>x.name==="Glass and Ceramic Engineering")) throw new Error("RUET current prospectus seat, programme or fee verification missing.");
if (byEventId("RUET-APP-OPEN")?.startsAt!=="2026-12-12T10:00:00+06:00" || byEventId("RUET-APP-DEADLINE")?.startsAt!=="2027-01-07T17:00:00+06:00" || byEventId("RUET-EXAM")?.startsAt!=="2027-01-28T09:30:00+06:00" || byEventId("RUET-EXAM")?.endsAt!=="2027-01-28T13:15:00+06:00") throw new Error("RUET official application/exam timeline is incomplete.");
if (requiredDetail("KU-A-2026-27")?.eligibility?.eligibleHscYears?.join(",")!=="2026" || requiredDetail("KU-A-2026-27")?.exam?.subjectMarks?.mcq?.Mathematics!==20 || requiredDetail("KU-B-2026-27")?.exam?.subjectMarks?.mcq?.Biology!==20 || requiredDetail("KU-C-2026-27")?.exam?.subjectMarks?.mcq?.English!==25 || requiredDetail("KU-D-2026-27")?.exam?.subjectMarks?.mcq?.EnglishLanguageAndGrammar!==50 || ["a","b","c","d"].some(u=>!requiredSource("src-ku-unit-"+u+"-circular-2026-12-14"))) throw new Error("KU unit circular source links or exact subject-wise marks are incomplete.");
if (["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].some(id=>Object.hasOwn(requiredDetail(id)?.exam||{},"passMark"))) throw new Error("Do not publish an unsupported CoU general pass mark.");
if (byEventId("SUST-APP-OPEN")?.dateOnly!=="2026-12-20" || byEventId("SUST-APP-DEADLINE")?.startsAt!=="2027-01-02T23:59:00+06:00" || byEventId("SUST-A-ADMIT-OPEN")?.startsAt!=="2027-01-14T14:30:00+06:00" || byEventId("SUST-B-ADMIT-OPEN")?.startsAt!=="2027-01-15T14:30:00+06:00") throw new Error("SUST application/admit-card events missing.");

const juCycleUpdated = data.admissionCycles.find(x => x.id === "JU-2026-27");
if (juCycleUpdated?.applicationStats?.totalApplications !== 284338 ||
    data.admissionDetails.filter(x => x.cycleId === "JU-2026-27").some(x => x.application?.closesAt !== "2026-12-18T23:59:00+06:00")) throw new Error("JU extended deadline/application count update is incomplete.");
const duPlayer = requiredDetail("DU-PLAYER-2026-27");
if (!duPlayer || duPlayer.application?.feeBDT !== 1200 || byEventId("DU-PLAYER-APP-OPEN")?.dateOnly !== "2026-12-15" ||
    byEventId("DU-PLAYER-APP-DEADLINE")?.dateOnly !== "2026-12-30") throw new Error("DU National Player Unit schedule is missing.");
if (duCycleStats?.totalApplicants !== undefined || requiredDetail("DU-IBA-2026-27")?.exam?.attendanceCount !== undefined ||
    duCycleStats?.totalApplications !== 248224 || requiredDetail("DU-IBA-2026-27")?.exam?.candidatesAppeared !== 10580) {
  throw new Error("DU applicant/attendance counts must use the single canonical fields.");
}
if (requiredDetail("PUST-GST-2026-27")?.application?.opensOn !== "2026-12-15" ||
    requiredDetail("PUST-GST-2026-27")?.application?.closesOn !== "2027-01-15") throw new Error("PUST GST application window is stale.");
if (requiredDetail("MIST-B-2026-27")?.exam?.startsAt !== "2027-02-06T09:00:00+06:00" ||
    requiredDetail("MIST-B-2026-27")?.exam?.architectureDrawingTest?.startsAt !== "2027-02-06T14:00:00+06:00") throw new Error("MIST Unit B written/drawing times are not separated.");
if (data.admissionCycles.find(x=>x.id==="CU-2026-27")?.verification?.status!=="officially_confirmed" || data.admissionDetails.filter(x=>x.cycleId==="CU-2026-27").some(x=>x.verification?.status!=="officially_confirmed")) throw new Error("CU current official circular/portal status is not synchronized.");
if (["GST-A-2026-27","GST-B-2026-27","GST-C-2026-27","GST-D-2026-27"].some(id=>requiredDetail(id)?.application?.applicationRule!=="one_unit_only")) throw new Error("GST one-unit-only application rule is missing.");
if (["GST-A-2026-27","GST-B-2026-27","GST-C-2026-27"].some(id => requiredDetail(id)?.application?.feeBDT !== 1600 ||
    requiredDetail(id)?.exam?.questionCount !== 100 || requiredDetail(id)?.exam?.durationMinutes !== 60)) throw new Error("GST fee or exam format fields are incomplete.");
if (event("MBBS-RESULT")?.dateOnly !== "2026-12-20" || event("BDS-RESULT")?.dateOnly !== "2026-12-20" ||
    event("MBBS-ATTENDANCE-SHEET")?.verification?.status !== "officially_confirmed" ||
    event("BDS-ATTENDANCE-SHEET")?.verification?.status !== "officially_confirmed") throw new Error("Medical result/attendance-sheet updates are missing.");
if (data.examCenters.filter(x => x.cycleId === "GST-2026-27").length !== 25) throw new Error("GST exam centre list must contain 25 centres.");

process.stdout.write("Admission data valid: " + data.universities.length + " routes, " + data.admissionDetails.length + " unit records, " + data.events.length + " events.\n");

const couBDetail=requiredDetail("CoU-B-2026-27");
const couGuideline=requiredSource("src-cou-official-guideline-2026-12-15");
if (!couBDetail?.eligibility?.notes?.some(x=>/English and Law require 40%/.test(x)) ||
    couBDetail.eligibility.notes.join(" ").includes("80%") ||
    !couGuideline?.documentReference?.includes("at least 40%") ||
    !couGuideline.documentReference.includes("pass mark at 33") ||
    ["CoU-A-2026-27","CoU-B-2026-27","CoU-C-2026-27"].some(id=>!requiredDetail(id)?.exam?.format?.includes("pass mark 33"))) {
  throw new Error("CoU English/Law threshold must be 40%, and its official all-unit pass mark must remain 33.");
}
if (requiredDetail("MIST-B-2026-27")?.exam?.startsAt!=="2027-02-06T09:00:00+06:00" ||
    requiredDetail("MIST-B-2026-27")?.exam?.endsAt!=="2027-02-06T12:00:00+06:00" ||
    requiredDetail("MIST-B-2026-27")?.exam?.architectureDrawingTest?.startsAt!=="2027-02-06T14:00:00+06:00" ||
    requiredDetail("PUST-GST-2026-27")?.application?.opensOn!=="2026-12-15" ||
    requiredDetail("PUST-GST-2026-27")?.application?.closesOn!=="2027-01-15") {
  throw new Error("MIST B written/drawing schedule or PUST GST application window has regressed.");
}
const gstUnits=["GST-A-2026-27","GST-B-2026-27","GST-C-2026-27","GST-D-2026-27"];
if (gstUnits.some(id=>requiredDetail(id)?.application?.feeBDT!==1600 ||
    requiredDetail(id)?.application?.architectureDrawingFeeBDT!==600 ||
    requiredDetail(id)?.application?.applicationRule!=="one_unit_only") ||
    ["GST-A-2026-27","GST-B-2026-27","GST-C-2026-27"].some(id=>requiredDetail(id)?.exam?.questionCount!==100 || requiredDetail(id)?.exam?.durationMinutes!==60) ||
    !requiredSource("src-gst-official-guideline-2026-27")?.documentReference?.includes("23 GST public universities") ||
    !requiredSource("src-gst-official-prospectus-2026-27")?.documentReference?.includes("100-mark MCQ in 60 minutes") ||
    ["GST-APP-OPEN","GST-APP-DEADLINE"].some(id=>!byEventId(id)?.description?.includes("২৩টি পাবলিক বিশ্ববিদ্যালয়") || /preliminary|full circular প্রকাশিত হলে যাচাই/.test(byEventId(id)?.description||"")) ||
    ["GST-B-EXAM","GST-C-EXAM"].some(id=>byEventId(id)?.verification?.lastVerifiedAt!=="2026-12-21T09:14:00+06:00" || !byEventId(id)?.verification?.sources?.some(s=>s.sourceId==="src-gst-neu-signed-circular-2026-27")) ||
    !data.circulars.find(x=>x.id==="GST-CIRCULAR-2026-27")?.verification?.sources?.some(s=>s.sourceId==="src-gst-neu-signed-circular-2026-27") ||
    requiredSource("src-gst-24-varsity-window")?.lifecycleStatus!=="archive_superseded") {
  throw new Error("GST final 23-university count, fee, MCQ conditions, revised event descriptions or signed exam source is incomplete.");
}
if (["KU-A-2026-27","KU-B-2026-27","KU-C-2026-27","KU-D-2026-27"].some(id=>requiredDetail(id)?.exam?.negativeMarkingPercent!==25 || Object.hasOwn(requiredDetail(id)?.exam||{},"negativeMarkPerWrongAnswer")) ||
    ["KU-B-2026-27","KU-C-2026-27","KU-D-2026-27"].some(id=>requiredDetail(id)?.exam?.durationMinutes!==90 || requiredDetail(id)?.exam?.windowDurationMinutes!==120 || requiredDetail(id)?.exam?.identityCheckDurationMinutes!==30 || !requiredDetail(id)?.exam?.identityCheck || !requiredDetail(id)?.exam?.note)) {
  throw new Error("KU negative marking must use one percentage field and its 90-minute test/120-minute window distinction must be explicit.");
}
if (data.universities.find(x=>x.id==="SUST")?.verification?.status!=="officially_confirmed" ||
    byNoticeId("SUST-RESCHEDULE-REPORT-ONLY-2026-27")?.reviewStatus!=="reviewed" ||
    /application dates remain unpublished|তারিখ এখনো প্রকাশিত হয়নি/.test(byNoticeId("SUST-RESCHEDULE-REPORT-ONLY-2026-27")?.summary||"")) {
  throw new Error("SUST official portal confirmation and reviewed notice must not retain stale unpublished-date wording.");
}
const ruetUniversity=data.universities.find(x=>x.id==="RUET");
if (!ruetUniversity?.verification?.changeNote?.includes("fees") ||
    !ruetUniversity.verification.changeNote.includes("1,235") ||
    /fee.*not.*mention|ফি-র পরিমাণ.*উল্লেখ নেই/.test(ruetUniversity.verification.changeNote) ||
    !/post-test merit/.test(byNoticeId("RUET-POST-TEST-STAGES-2026-27")?.title||"") ||
    /admit-card.*await|seat-plan.*await|result.*await/i.test(byNoticeId("RUET-POST-TEST-STAGES-2026-27")?.title||"")) {
  throw new Error("RUET university and lifecycle notes must reflect resolved fees/seats and only pending post-test stages.");
}
const cuUniversity=data.universities.find(x=>x.id==="CU");
const cuCycle=data.admissionCycles.find(x=>x.id==="CU-2026-27");
const hasStaleCuApplicationClaim=record=>record?.verification?.sources?.some(s=>
  s.sourceId==="src-cu-gpa-update-2026-12-06" && s.supports?.some(t=>/আবেদন শুরুর তারিখ.*অমীমাংসিত/.test(t))
);
if (byEventId("CU-APP-OPEN")?.verification?.status!=="officially_confirmed" ||
    /Pending Review|অমীমাংসিত/.test(byEventId("CU-APP-OPEN")?.description||"") ||
    hasStaleCuApplicationClaim(cuUniversity) ||
    hasStaleCuApplicationClaim(cuCycle)) {
  throw new Error("CU confirmed application opening must not retain unresolved-start-date wording at university or cycle level.");
}
if (["A","B","C"].some(unit=>{
 const ev=byEventId("RU-"+unit+"-EXAM");
 return !ev?.startsAt?.endsWith("T11:00:00+06:00") || !ev?.endsAt?.endsWith("T12:00:00+06:00") || ev.shifts?.length!==2;
}) || /times.*unannounced|সময়.*ঘোষণা হয়নি/i.test(requiredSource("src-ru-application-portal")?.documentReference||"") ||
    byNoticeId("RU-UNIT-CONDITIONS-2026-27")?.reviewStatus!=="reviewed" ||
    /transcription remains pending|প্রতিলিপি.*বাকি/i.test(byNoticeId("RU-UNIT-CONDITIONS-2026-27")?.summary||"")) {
  throw new Error("RU unit shift times or reviewed unit-condition transcription remain incomplete.");
}
const afmcNotes=[...(requiredDetail("AFMC-ALL-2026-27")?.application?.notes||[]),...(requiredDetail("AFMC-ALL-2026-27")?.eligibility?.notes||[])].join(" ");
if (afmcNotes.includes("8 December") || afmcNotes.includes("৮ ডিসেম্বর") ||
    !afmcNotes.includes("৪ জানুয়ারি ২০২৭") ||
    /8 Dec.*deadline|8 December.*deadline/i.test(requiredSource("src-afmc-instructions-2026-27")?.documentReference||"")) {
  throw new Error("AFMC operative Teletalk deadline must be clear and the obsolete date must not appear as current.");
}
if (byEventId("AGRI-ADMIT-OPEN")?.verification?.status!=="officially_confirmed" ||
    byEventId("AGRI-ADMIT-OPEN")?.dateOnly!=="2026-12-27" ||
    byNoticeId("AGRI-ADMIT-CARD-DATE-RESOLUTION-2026-12-15")?.reviewStatus!=="reviewed" ||
    ["MBBS-ATTENDANCE-SHEET","BDS-ATTENDANCE-SHEET"].some(id=>byEventId(id)?.verification?.status!=="officially_confirmed" || byEventId(id)?.verification?.sources?.[0]?.sourceId!=="src-medical-dgme")) {
  throw new Error("AGRI admit-card resolution or DGME attendance-sheet event verification has regressed.");
}
if (data.universities.find(x=>x.id==="JnU")?.verification?.status!=="pending_review" ||
    data.admissionCycles.find(x=>x.id==="JnU-2026-27")?.verification?.status!=="pending_review" ||
    !byEventId("BUET-SHORTLIST") || byEventId("BUET-SHORTLIST")?.dateOnly!=="2027-01-16") {
  throw new Error("JnU university/cycle status or BUET shortlist event is missing or inconsistent.");
}

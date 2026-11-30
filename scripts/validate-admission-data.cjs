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
if (data.universities.length !== 24) throw new Error("Expected exactly 24 admission routes.");
if (data.admissionCycles.length !== 24) throw new Error("Expected one 2026-27 cycle per route.");
const event = id => data.events.find(x => x.id === id);
if (!event("DU-APP-DEADLINE") || event("DU-APP-DEADLINE").startsAt !== "2026-11-28T00:00:00+06:00") throw new Error("DU extended deadline is missing or incorrect.");
if (event("RU-A-EXAM")?.dateOnly !== "2027-02-20" || event("RU-B-EXAM")?.dateOnly !== "2027-02-12" || event("RU-C-EXAM")?.dateOnly !== "2027-02-13") throw new Error("RU official unit exam dates are missing or incorrect.");
if (["RU-A-EXAM","RU-B-EXAM","RU-C-EXAM"].some(id => event(id)?.startsAt || event(id)?.endsAt)) throw new Error("RU exam times remain unannounced.");
if (event("JU-EXAM-WINDOW")?.verification?.status !== "tentative") throw new Error("JU's tentative exam window must remain visibly tentative.");
if (!event("BUTEX-EXAM") || event("BUTEX-EXAM").startsAt !== "2027-01-29T10:00:00+06:00") throw new Error("BUTEX official exam date/time is missing.");
if (event("COU-APP-OPEN")?.dateOnly !== "2026-12-10" || event("COU-APP-OPEN")?.verification?.status !== "officially_confirmed") throw new Error("Comilla University official application-start announcement is missing or mislabelled.");
if (event("COU-APP-DEADLINE")?.dateOnly !== "2026-12-31" || event("COU-A-EXAM")?.dateOnly !== "2027-02-05" || event("COU-B-EXAM")?.dateOnly !== "2027-02-06" || event("COU-C-EXAM")?.dateOnly !== "2027-02-07") throw new Error("CoU official application or unit exam dates are missing.");
if (event("BUET-EXAM")?.dateOnly !== "2027-02-01" || event("BUET-APP-OPEN")?.dateOnly !== "2026-12-01") throw new Error("BUET 2026–27 dates are missing.");
if (event("CU-APP-OPEN")?.dateOnly !== "2026-12-10" || event("CU-B-EXAM")?.dateOnly !== "2027-02-05" || event("CU-D1-EXAM")?.dateOnly !== "2027-02-08") throw new Error("CU revised dates are missing.");
if (event("KU-A-EXAM")?.dateOnly !== "2027-02-04" || event("KU-D-EXAM")?.dateOnly !== "2027-02-05") throw new Error("Khulna University revised dates are missing.");
if (event("SUST-EXAM-DAY-1")?.dateOnly !== "2027-01-17" || event("SUST-EXAM-DAY-2")?.dateOnly !== "2027-01-18") throw new Error("SUST revised exam dates are missing.");
if (event("RUET-EXAM")?.dateOnly !== "2027-01-28" || event("AGRI-EXAM")?.dateOnly !== "2027-01-02") throw new Error("RUET or Agricultural Cluster test dates are missing.");
if (event("MBBS-EXAM")?.dateOnly !== "2026-12-18" || event("BDS-EXAM")?.dateOnly !== "2026-12-18") throw new Error("Medical/dental test date announcement is missing.");
if (event("GST-B-EXAM")?.dateOnly !== "2027-03-19" || event("GST-A-EXAM")?.dateOnly !== "2027-03-27") throw new Error("GST unit-wise test dates are missing.");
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
if (event("AGRI-ADMIT-OPEN")?.dateOnly !== "2026-12-21" || event("AGRI-ADMIT-OPEN")?.verification?.status !== "pending_review") throw new Error("Agricultural Cluster admit-card date conflict must remain Pending Review.");
if (event("AGRI-SEAT-PLAN")?.dateOnly !== "2026-12-27" || event("AGRI-RESULT")?.dateOnly !== "2027-01-07") throw new Error("Agricultural Cluster seat-plan or result milestone is missing.");

if (event("BUTEX-ADMIT-PERIOD")?.dateRange?.startsOn !== "2027-01-17" || event("BUTEX-ADMIT-PERIOD")?.dateRange?.endsOn !== "2027-01-24") throw new Error("BUTEX official admit-card window is missing.");
if (event("BUTEX-SHORTLIST")?.verification?.status !== "officially_confirmed" || event("BUTEX-RESULT")?.verification?.status !== "tentative") throw new Error("BUTEX shortlist/result publication statuses are incorrect.");
if ([1500,1200,1200,1400,1200].some((fee,i)=>data.admissionDetails.find(x=>x.id===["DU-IBA-2026-27","DU-SCI-2026-27","DU-ALSS-2026-27","DU-FINE-2026-27","DU-BUS-2026-27"][i])?.application?.feeBDT!==fee)) throw new Error("DU unit-wise application fees are incomplete.");
if (["MBBS-ALL-2026-27","BDS-ALL-2026-27"].some(id=>data.admissionDetails.find(x=>x.id===id)?.exam?.admitCard?.availableFrom!=="2026-12-14T00:00:00+06:00")) throw new Error("MBBS/BDS admit-card window is missing from detail records.");
if (data.admissionDetails.find(x=>x.id==="AFMC-ALL-2026-27")?.exam?.admitCard?.availableFrom!=="2027-01-12T00:00:00+06:00") throw new Error("AFMC admit-card window is missing from detail record.");

if (data.admissionDetails.filter(x => x.cycleId === "BUP-2026-27").some(x => x.exam?.admitCard?.availableFrom !== "2027-01-11T00:00:00+06:00" || !x.exam?.note || !x.application?.feeNote)) throw new Error("BUP admit-card, fee or exam instruction details are incomplete.");
if (data.admissionCycles.find(x => x.id === "JnU-2026-27")?.verification?.status !== "pending_review" || event("JnU-APP-OPEN")?.verification?.status !== "pending_review") throw new Error("JnU official-source conflicts must remain Pending Review.");
if (data.admissionDetails.filter(x => x.cycleId === "JnU-2026-27").some(x => x.verification?.status !== "pending_review")) throw new Error("All JnU details affected by official-source conflicts must remain Pending Review.");
if (data.notices.find(x => x.id === "JnU-ADMISSION-CIRCULAR-REVIEW-2026-27")?.reviewStatus !== "needs_review") throw new Error("JnU circular conflict notice must remain in review.");
if (data.admissionDetails.filter(x => x.cycleId === "DU-2026-27" || x.cycleId === "RU-2026-27").some(x => x.verification?.status !== "pending_review")) throw new Error("DU/RU unit details with untranscribed official eligibility/fee information must remain Pending Review.");


if (data.universities.find(x => x.id === "MIST")?.verification?.status !== "pending_review" || data.admissionCycles.find(x => x.id === "MIST-2026-27")?.verification?.status !== "pending_review") throw new Error("MIST archived-only 2026–27 data must remain Pending Review.");
if (data.admissionDetails.filter(x => x.cycleId === "MIST-2026-27").some(x => x.verification?.status !== "pending_review") || data.events.filter(x => x.cycleId === "MIST-2026-27").some(x => x.verification?.status !== "pending_review")) throw new Error("All MIST archived-only 2026–27 details and events must remain Pending Review.");
if (data.universities.find(x => x.id === "BAU")?.verification?.status !== "officially_confirmed") throw new Error("BAU cluster participation must be supported by the direct ACAS circular.");


process.stdout.write("Admission data valid: " + data.universities.length + " routes, " + data.admissionDetails.length + " unit records, " + data.events.length + " events.\n");

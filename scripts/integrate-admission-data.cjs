#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");

function statusLabel(status) {
  return ({officially_confirmed:"২০২৬–২৭ তথ্য সরকারি সূত্রে যাচাইকৃত",authority_announced:"কর্তৃপক্ষ-ঘোষিত তথ্য",tentative:"সম্ভাব্য তারিখ",awaiting_official_notice:"২০২৬–২৭ বিজ্ঞপ্তির অপেক্ষায়",changed:"পরিবর্তিত — পুনরায় যাচাই প্রয়োজন",updated:"হালনাগাদ",pending_review:"যাচাই চলছে"})[status] || "যাচাইয়ের অবস্থা অজানা";
}
function groupLabel(group) {
  return ({general_public_university:"সাধারণ পাবলিক বিশ্ববিদ্যালয়",engineering_university:"প্রকৌশল বিশ্ববিদ্যালয়",specialized_public_institution:"বিশেষায়িত সরকারি প্রতিষ্ঠান",army_administered_private_university:"সামরিক ব্যবস্থাপনাধীন বিশ্ববিদ্যালয়",admission_cluster:"ভর্তি গুচ্ছ",medical_admission:"মেডিকেল ও ডেন্টাল ভর্তি",open_university:"উন্মুক্ত বিশ্ববিদ্যালয়"})[group] || group || "প্রতিষ্ঠান";
}
function examTarget(university) {
  if (university.institutionGroup === "medical_admission" || university.id === "AFMC") return "Medical";
  if (university.institutionGroup === "engineering_university" || ["BUTEX","MIST","IUT"].includes(university.id)) return "Engineering";
  return "General";
}
function sourceUrls(record, sourcesById) {
  return (record && record.verification && Array.isArray(record.verification.sources) ? record.verification.sources : [])
    .map(item => sourcesById.get(item.sourceId)).filter(Boolean).map(source => ({label:source.label,url:source.url}));
}
function eventTime(value) {
  if (typeof value !== "string" || !value.includes("T")) return "";
  return value.slice(11,16);
}
function findArrayEnd(text, openIndex) {
  let depth = 0, inString = false, escaped = false;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "[") depth++;
    else if (ch === "]" && --depth === 0) return i + 1;
  }
  throw new Error("Could not find the end of an embedded JSON array.");
}
function extractArray(text, name) {
  const marker = "const " + name + "=";
  const start = text.indexOf(marker);
  if (start < 0 || text.indexOf(marker, start + marker.length) >= 0) throw new Error("Expected exactly one embedded " + name + " array.");
  const open = text.indexOf("[", start + marker.length);
  if (open < 0) throw new Error("Missing embedded " + name + " array.");
  const end = findArrayEnd(text, open);
  return JSON.parse(text.slice(open, end));
}
function replaceArray(text, name, values) {
  const marker = "const " + name + "=";
  const start = text.indexOf(marker);
  if (start < 0 || text.indexOf(marker, start + marker.length) >= 0) throw new Error("Expected exactly one embedded " + name + " array.");
  const open = text.indexOf("[", start + marker.length);
  if (open < 0) throw new Error("Missing embedded " + name + " array.");
  const end = findArrayEnd(text, open);
  if (text[end] !== ";") throw new Error("Embedded " + name + " array is not terminated with a semicolon.");
  return text.slice(0, open) + JSON.stringify(values) + text.slice(end);
}
function buildEmbeddedData(data) {
  const sourcesById = new Map(data.sources.map(source => [source.id, source]));
  const cyclesById = new Map(data.admissionCycles.map(cycle => [cycle.id, cycle]));
  const universitiesById = new Map(data.universities.map(university => [university.id, university]));
  const detailsById = new Map(data.admissionDetails.map(detail => [detail.id, detail]));

  const universities = data.universities.map(university => ({
    id:university.id,name:university.name,short:university.shortName||university.name,
    institutionGroup:university.institutionGroup,groupLabel:groupLabel(university.institutionGroup),
    group:groupLabel(university.institutionGroup)+" · "+statusLabel(university.verification.status),
    status:university.verification.status,statusLabel:statusLabel(university.verification.status),
    officialWebsite:university.officialWebsite||"",admissionWebsite:university.admissionWebsite||"",
    sources:sourceUrls(university,sourcesById)
  }));
  const cycles = data.admissionCycles.map(cycle => ({id:cycle.id,universityId:cycle.universityId,session:cycle.session||"",label:cycle.cycleLabel||cycle.session||cycle.id,...(cycle.applicationStats?{applicationStats:cycle.applicationStats}:{}),...(cycle.applicationFeeOptions?{applicationFeeOptions:cycle.applicationFeeOptions}:{})}));
  const details = data.admissionDetails.map(detail => {
    const cycle=cyclesById.get(detail.cycleId);
    const shared=detail.sharedScheduleId?detailsById.get(detail.sharedScheduleId):null;
    if(detail.sharedScheduleId && (!shared || shared.sharedScheduleId)) {
      throw new Error("Invalid shared admission schedule reference on " + detail.id + ": " + detail.sharedScheduleId);
    }
    const application={...(shared&&shared.application||{}),...(detail.application||{})};
    if(cycle&&cycle.applicationFeeOptions&&!application.feeOptions) application.feeOptions=cycle.applicationFeeOptions;
    const exam={...(shared&&shared.exam||{}),...(detail.exam||{})};
    const eligibility={...(shared&&shared.eligibility||{}),...(detail.eligibility||{})};
    const circularIds=detail.circularIds!==undefined?detail.circularIds:(shared&&shared.circularIds||[]);
    return {id:detail.id,cycleId:detail.cycleId,universityId:cycle?cycle.universityId:"",unit:detail.unitGroup,
      ...(detail.sharedScheduleId?{sharedScheduleId:detail.sharedScheduleId}:{}),
      seats:detail.seats??null,...(detail.seatNote?{seatNote:detail.seatNote}:{}),programmes:detail.programmes||[],eligibility,
      application,exam,circularIds,
      status:detail.verification.status,statusLabel:statusLabel(detail.verification.status),
      sources:sourceUrls(detail,sourcesById)};
  });
  const events = data.events.map(event => {
    const cycle=cyclesById.get(event.cycleId);
    const university=cycle?universitiesById.get(cycle.universityId):null;
    const detail=event.admissionDetailId?detailsById.get(event.admissionDetailId):null;
    const source=event.verification.sources&&event.verification.sources.length?sourcesById.get(event.verification.sources[0].sourceId):null;
    const status=event.verification.status;
    return {id:event.id,cycleId:event.cycleId,universityId:university?university.id:"",institutionGroup:university?university.institutionGroup:"",
      university:university?university.name:"অজানা প্রতিষ্ঠান",unitId:event.admissionDetailId||"",
      unit:detail?detail.unitGroup:"সকল ইউনিট",appliesToAllUnits:event.appliesToAllUnits===true,
      exam:university?examTarget(university):"General",type:event.type,
      date:event.dateRange?event.dateRange.startsOn:(event.dateOnly||String(event.startsAt||"").slice(0,10)),
      dateEnd:event.dateRange?event.dateRange.endsOn:"",time:eventTime(event.startsAt),
      verified:status==="officially_confirmed",conflict:status==="changed",
      status:status,statusLabel:statusLabel(status),title:event.title||"",
      description:event.description||event.verification.changeNote||"",sourceUrl:source?source.url:"",sourceLabel:source?source.label:""};
  });
  const circulars=data.circulars.map(circular=>{
    const cycle=cyclesById.get(circular.cycleId),university=cycle?universitiesById.get(cycle.universityId):null;
    const source=circular.verification.sources&&circular.verification.sources.length?sourcesById.get(circular.verification.sources[0].sourceId):null;
    return {id:circular.id,universityId:university?university.id:"",university:university?university.name:"",
      title:circular.title||"ভর্তি বিজ্ঞপ্তি",summary:circular.sourceNote||"",url:circular.documentUrl,publishedAt:circular.publishedAt||"",
      sourceUrl:source?source.url:circular.documentUrl,status:circular.verification.status};
  });
  const notices=data.notices.map(notice=>{
    const cycle=cyclesById.get(notice.cycleId),university=cycle?universitiesById.get(cycle.universityId):null,source=sourcesById.get(notice.sourceId);
    return {id:notice.id,universityId:university?university.id:"",university:university?university.name:"",
      title:notice.title||"ভর্তি-সংক্রান্ত বিজ্ঞপ্তি",summary:notice.summary||"",publishedAt:notice.publishedAt||"",
      url:source?source.url:"",reviewStatus:notice.reviewStatus};
  });
  const sources=data.sources.map(source=>({id:source.id,label:source.label,url:source.url,sourceType:source.sourceType,
    retrievedAt:source.retrievedAt,documentReference:source.documentReference||"",...(source.lifecycleStatus?{lifecycleStatus:source.lifecycleStatus}:{})}));
  return {ADMISSION_EVENTS:events,UNIVERSITIES:universities,ADMISSION_CYCLES:cycles,ADMISSION_DETAILS:details,
    ADMISSION_CIRCULARS:circulars,ADMISSION_NOTICES:notices,ADMISSION_SOURCES:sources};
}
function integrate(root = path.resolve(__dirname, "..")) {
  const Core = require(path.join(root, "assets", "js", "admission-core.js"));
  const dataPath = path.join(root, "data", "admission-records.json");
  if (!fs.existsSync(dataPath)) throw new Error("Missing data/admission-records.json.");
  const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const errors = Core.validateDataset(data);
  if (errors.length) throw new Error("Refusing to integrate invalid admission data: " + errors.join(" | "));
  const appPath = path.join(root, "assets", "js", "main-shell.js");
  let app = fs.readFileSync(appPath, "utf8");
  const arrays = buildEmbeddedData(data);
  for (const [name, values] of Object.entries(arrays)) app = replaceArray(app, name, values);
  fs.writeFileSync(appPath, app, "utf8");
  return Object.keys(arrays);
}
if (require.main === module) {
  try {
    const names = integrate();
    process.stdout.write("Synchronized canonical admission data into main-shell.js (" + names.length + " arrays).\n");
  } catch (error) {
    process.stderr.write("Admission data integration failed: " + error.message + "\n");
    process.exitCode = 1;
  }
}
module.exports = { integrate, buildEmbeddedData, replaceArray, extractArray };

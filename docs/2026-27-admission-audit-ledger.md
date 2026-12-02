# ২০২৬–২৭ ভর্তি তথ্য অডিট — Research Ledger

**অডিট-তারিখ:** ৩ ডিসেম্বর ২০২৬ (Asia/Dhaka)  
**পরিধি:** ব্যবহারকারীর নির্ধারিত ২২টি undergraduate admission route only  
**বেসলাইন:** `main` @ `08417d2cd4c6578625ad7893ce52e3d95c4a291b`  
**ওয়ার্কিং ব্রাঞ্চ:** `audit/2026-27-admissions-2026-12-03`  
**অবস্থা:** IN PROGRESS — কোনো প্রতিষ্ঠান বা ব্যাচকে পূর্ণাঙ্গ অডিট সম্পন্ন বলা হচ্ছে না।

## Git / নিরাপত্তা বেসলাইন

- Repository: https://github.com/ayon0192/bd-admission-calendar
- `main`-এর সর্বশেষ দৃশ্যমান commit ছিল `08417d2cd4c6578625ad7893ce52e3d95c4a291b`।
- এই রানটাইমে repository clone নেই; `pwd` ছিল `/` এবং `git status`/local log চালানো যায়নি। GitHub API দিয়ে ওই নির্দিষ্ট commit থেকে আলাদা branch তৈরি করা হয়েছে। তাই remote baseline অক্ষুণ্ণ রাখা হয়েছে, কিন্তু কোনো অদেখা local uncommitted work সম্পর্কে নিশ্চয়তা দেওয়া যাচ্ছে না।
- `main`-এ সরাসরি কোনো commit করা হয়নি। কোনো force-push, merge বা deploy করা হয়নি।
- Repository file list-এ `package.json` পাওয়া যায়নি। README-তে test/build commands আছে; local clone/network access না থাকায় local test/build এখনো চালানো যায়নি।

## স্কিমা ও বিদ্যমান কাঠামো

- Canonical data: `data/admission-records.json`; schemaVersion `1.0.0`।
- Route, admission cycle, detail, events, exam centres, circulars, notices ও sources আলাদা collection-এ থাকে।
- Source metadata fields: `id`, `label`, `sourceType`, `url`, `retrievedAt`, `documentReference`।
- Detail verification ও event verification-এ status, lastVerifiedAt এবং source references রাখা হয়।
- Validation: `scripts/validate-admission-data.cjs`; production build: `scripts/build.cjs`। README-তে `node --test tests/*.test.cjs`, `node scripts/check-release.cjs`, `node scripts/build.cjs`, `node scripts/smoke-test.cjs` উল্লেখ আছে।
- `Project_BD_Admission_Calendar.md` পড়া হয়নি, নির্দেশনা অনুযায়ী বাদ।

## পরিবর্তনের রেকর্ড

1. DU application deadline `2026-11-28T00:00:00+06:00` থেকে `2026-11-28T23:59:00+06:00` করা হয়েছে; official admission portal-এ ২৮ নভেম্বর রাত ১১:৫৯ PM স্পষ্ট। সংশ্লিষ্ট validator assertion-ও সংশোধন করা হয়েছে।
2. JnU application-open event ও পাঁচটি unit detail-এ ২৫ নভেম্বর ১২:০০ PM রাখা হয়েছে—স্বাক্ষরিত circular ও ২৫ নভেম্বরের official inauguration news-এর ভিত্তিতে। পোর্টালে ২২ নভেম্বর ১০:০০ AM timestamp এবং circular-এর বাংলা HSC-year/Unit-E fee text conflict থাকায় verification Pending Review-ই রাখা হয়েছে।
3. RU official portal-এর ৮ ডিসেম্বর photo/selfie Accept/Reject status এবং ২০ ডিসেম্বর সন্ধ্যা ৬টা পর্যন্ত rejected photo/selfie সংশোধনের milestone যোগ করা হয়েছে।
4. AFMC current-cycle instructions অনুযায়ী আবেদনসীমা ৮ ডিসেম্বর ২০২৬ রাত ১১:৫৯ করা হয়েছে; admit-card end date, centre details, physical eligibility ও test marking তথ্য বাড়ানো হয়েছে। একই PDF-এ পুরোনো ২০২৫–২৬ তারিখ পুনরাবৃত্তির কারণে আলাদা Pending Review notice রাখা হয়েছে।
5. CoU official admission archive-এ ২০২৬–২৭-এর detailed prospectus/fee/eligibility/later-stage dates না পাওয়ায় gap notice যোগ হয়েছে; বিদ্যমান application announcement-এর summary সংশোধন করা হয়েছে।
6. IUT-এর ২০২৬–২৭ undergraduate notice না পাওয়ায় একটি explicit `IUT-ALL-2026-27` awaiting-official-notice detail যোগ হয়েছে।
7. MBBS/BDS ও AFMC-এর result/merit/waiting-list/allocation/migration/final-admission তারিখ circular-এ অনুপস্থিত; তারিখ বানানো হয়নি, Pending Review notices যোগ হয়েছে।
8. BUET, SUST, MIST, RUET, CU, KU, ACAS ও IUT-এর সংশ্লিষ্ট official portal/source metadata ৩ ডিসেম্বরের recheck অনুযায়ী হালনাগাদ; কোনো unsupported schedule Verified করা হয়নি।

## Batch 1 — প্রতিষ্ঠান ১–৬

| # | প্রতিষ্ঠান | দেখা রেকর্ড / প্রমাণ | অনুপস্থিত বা অমীমাংসিত ধাপ | অবস্থা |
|---|---|---|---|---|
| 1 | BUET | `BUET-ALL-2026-27`; official portal https://ugadmission.buet.ac.bd/; Tier-3 lead https://bdnews24.com/campus/f5xg6xepjd | Official circular/readable schedule পাওয়া যায়নি; application dates, fee, eligibility, admit card, centres, results and post-result stages independently confirmed নয়। Reported 1 Dec–7 Jan, fee payment 8 Jan, test 1 Feb remains Pending Review. | অসম্পূর্ণ |
| 2 | BUTEX | Official 2026–27 circular and 30 Nov postponement notice: https://www.butex.edu.bd/wp-content/uploads/2026/11/20261119_%E0%A6%AD%E0%A6%B0%E0%A7%8D%E0%A6%A4%E0%A6%BF-%E0%A6%AC%E0%A6%BF%E0%A6%9C%E0%A7%8D%E0%A6%9E%E0%A6%AA%E0%A7%8D%E0%A6%A4%E0%A6%BF.pdf | Application opening revised to 10 Dec; deadline, eligibility, shortlist, admit-card window and test schedule recorded. 15 Feb result is tentative. Result-to-final-admission, subject allocation, waiting list and migration details need later official notice. | অসম্পূর্ণ |
| 3 | কুমিল্লা বিশ্ববিদ্যালয় | Official press releases: https://www.cou.ac.bd/public/upload/news/20260924_1790270649.pdf and https://cou.ac.bd/public/upload/news/20261111_1794403520.pdf | Applications 10–31 Dec; unit tests 5–7 Feb. Official admission archive https://www.cou.ac.bd/admission still exposes older 2025–26 undergraduate materials. Current-cycle fee, full eligibility, admit card, result/merit/waiting list, allocation/migration and final admission remain unresolved. | অসম্পূর্ণ |
| 4 | চট্টগ্রাম বিশ্ববিদ্যালয় | Official portal https://admission.cu.ac.bd/ (JS shell only); Tier-3 schedule report https://www.thedailystar.net/campus/news/cu-admission-applications-open-dec-10-tests-begin-jan-29-4321081 | Dates are authority-announced, not officially confirmed from a readable circular. Application 10 Dec–10 Jan, fee payment deadline 12 Jan, unit tests Jan 29–Feb 8. Fees, detailed eligibility, admit card, centres, results and later admission rounds unresolved. | অসম্পূর্ণ |
| 5 | CUET | Official admission page https://cuet.ac.bd/admission and academic information https://cuet.ac.bd/academic-information | Official admission page says no undergraduate test is presently scheduled; 23 Jan 2027 was only described as probable. Application, fee, eligibility, admit card, centres and later stages unpublished/not confirmed. | অসম্পূর্ণ |
| 6 | ঢাকা বিশ্ববিদ্যালয় | Official portal https://admission.eis.du.ac.bd/en/408b7c8ad06e4d9954fa2d948a01f508/1025155142_1 | Five unit schedules, fees and admit-card windows are published. Application deadline corrected to 28 Nov 23:59. Unit guideline pages exist, but exact GPA/subject eligibility could not be extracted. Results, merit/waiting list, allocation/migration and final admission are future stages, not yet verified. | অসম্পূর্ণ |

**Batch 1 completion:** ০/৬ — কোনো প্রতিষ্ঠান পূর্ণ lifecycle audit-এর মানদণ্ড পূরণ করেনি।

## Batch 2 — প্রতিষ্ঠান ৭–১২

| # | প্রতিষ্ঠান | দেখা রেকর্ড / প্রমাণ | অনুপস্থিত বা অমীমাংসিত ধাপ | অবস্থা |
|---|---|---|---|---|
| 7 | GST গুচ্ছ | Shared route `GST-2026-27`; official portal https://gstadmission.ac.bd/ (not readable during audit); Tier-3 reports https://observerbd.com/news/607738 and https://observerbd.com/news/594050 | Unit B 19 Mar, C/D 20 Mar, A 27 Mar reported by named committee source. Official circular, application window, fee, eligibility, admit-card, centres and post-test stages not confirmed. | অসম্পূর্ণ |
| 8 | জগন্নাথ বিশ্ববিদ্যালয় | Signed circular https://jnu.ac.bd/assets/notice/9ea6d52bc7a947d600093ba06052e3cc.pdf; portal https://admission.jnu.ac.bd/; official inauguration news https://jnu.ac.bd/newsite/newsdetails/139385 | Circular says 25 Nov 12:00–10 Dec 23:59; tests 1/8/15/22/23 Jan. English section says HSC 2026 but Bangla section says 2025; portal shows 22 Nov 10:00. Unit E fee has numeric/word inconsistency. Admit card and post-test stages unresolved. | অসম্পূর্ণ |
| 9 | জাহাঙ্গীরনগর বিশ্ববিদ্যালয় | Revised official circular https://juniv.edu/discussion/18679/file/18084 | Application, fees + 1.2% service charge, eligibility, admit card from 25 Dec and tentative 10–21 Jan exam window verified. Exact unit dates, results, waiting list, allocation/migration and final admission need later notices. | অসম্পূর্ণ |
| 10 | খুলনা বিশ্ববিদ্যালয় | Official portal https://admission.ku.ac.bd/; portal currently says “Launching Soon”; date lead https://www.bssnews.net/news/444300 | A/B 4 Feb and C/D 5 Feb are authority-announced through report of Acting Registrar notice. Application, fee, eligibility, admit card, centres, results and later rounds not published in readable official portal. Feb 5 schedule collision remains flagged. | অসম্পূর্ণ |
| 11 | KUET | Official portal https://admission.kuet.ac.bd/ and prospectus https://admission.kuet.ac.bd/notices/2.Prospectus-Ban.pdf | Application, fee by centre, eligibility, 1,105 seats, eligible list 20 Dec, test 8 Jan 09:30–12:30 and result/merit/department-choice instructions 21 Jan recorded. Admit-card follows eligible list; later allocation/migration/document verification/final payment dates not specified. | অসম্পূর্ণ |
| 12 | সরকারি/বেসরকারি MBBS | DGME official instructions https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dghs/2026/10/f898eda3-f7e1-44c0-8db9-bd4484f8941d.pdf | Application closes 3 Dec 23:59; fee payment 4 Dec 23:59; admit card 14–17 Dec; test 18 Dec 10:00–11:15. Result/merit/waiting-list, college choice/allocation/migration and final admission/payment stages not dated in current instructions. | অসম্পূর্ণ |

**Batch 2 completion:** ০/৬।

## Batch 3 — প্রতিষ্ঠান ১৩–১৭

| # | প্রতিষ্ঠান | দেখা রেকর্ড / প্রমাণ | অনুপস্থিত বা অমীমাংসিত ধাপ | অবস্থা |
|---|---|---|---|---|
| 13 | MIST | Official portal https://admission.mist.ac.bd/; official undergraduate information https://mic.mist.ac.bd/study-with-us/undergraduate | Current portal still shows 2026 cycle (deadline 19 Jan 2026), not 2026–27. 2026–27 dates exist only in third-party archived copy https://students.bd/en/notice/mist-undergraduate-admission-circular-2026-27; all schedule details remain Pending Review. | অসম্পূর্ণ |
| 14 | রাজশাহী বিশ্ববিদ্যালয় | Official portal https://admission.ru.ac.bd/ and notices https://admission.ru.ac.bd/index.php/student/notices | Application 15–30 Nov, fees incl. 10% service charge, broad eligibility, seats, unit dates and test format recorded. Admit card explicitly “To Be Announced”. Photo/selfie status 8 Dec and free correction through 20 Dec 18:00 added; after that a later correction window with BDT 220 penalty will be announced, and rejected status blocks admit-card issuance. Department-specific conditions need full transcription; result/merit/waiting list/allocation/migration/final admission dates absent. | অসম্পূর্ণ |
| 15 | RUET | Official notice archive https://admission.ruet.ac.bd/notices/; Tier-3 named committee report https://www.bssnews.net/news/450074 | Application 12 Dec–7 Jan and test 28 Jan are authority-announced from BSS report of Steering Committee decision; official detailed circular not fetched. Fee, eligibility, admit card, centre, result, merit/waiting list and later admission stages remain Pending Review. | অসম্পূর্ণ |
| 16 | শেরেবাংলা কৃষি বিশ্ববিদ্যালয় / কৃষি গুচ্ছ | Official ACAS portal https://acas.edu.bd/; signed guideline https://acas.edu.bd/api/file/download/notice/c7e7fcdb-24bb-41f6-b460-0f2a8fcb0c3e.pdf | Application 25 Nov–15 Dec, fee BDT 1,500 + transaction charge, eligibility, 3,765 seats, test 2 Jan 11:00–12:00 and result 7 Jan recorded. Merit/waiting lists, preference submission, up to three auto-migrations, initial BDT 10,000 confirmation and final in-person admission process are in guideline. Admit-card start conflict: signed guideline 21 Dec vs live portal 27 Dec. | অসম্পূর্ণ |
| 17 | SUST | Official site https://www.sust.edu/; third-party archived press-release copy https://students.bd/en/notice/sust-admission-test-date-rescheduled-2026-2027 | Official site could not be fetched/read; 17–18 Jan test dates are only in third-party archive. Application window, fee, eligibility, unit allocation, admit card, centres and later stages unresolved. | অসম্পূর্ণ |

**Batch 3 completion:** ০/৫।

## Batch 4 — প্রতিষ্ঠান ১৮–২২

| # | প্রতিষ্ঠান | দেখা রেকর্ড / প্রমাণ | অনুপস্থিত বা অমীমাংসিত ধাপ | অবস্থা |
|---|---|---|---|---|
| 18 | AFMC + ৫টি Army Medical College | Official instructions https://afmc.edu.bd/upload/FileUpload/1795701854.pdf; original circular source https://afmc.edu.bd/upload/FileUpload/1795701753.pdf | Current-cycle instruction summary states application 29 Nov–8 Dec, fee BDT 1,000 payable within 24h, admit card 12–15 Jan, test 15 Jan 10:00–11:15 and centre choice; however, the original official circular source records 4 Jan 2027 as the deadline. The detailed PDF also repeats prior-cycle 29 Nov 2025–4 Jan 2026 in a later paragraph. Application deadline is therefore Pending Review until the issuing authority resolves the document conflict. The seven listed test centres include BNS Isa Khan; it is a test venue, not an additional institution in this calendar's scope. Results are published via site/SMS; AMC result later, but dates, waiting list and final admission/payment deadlines are not specified. | অসম্পূর্ণ |
| 19 | বাংলাদেশ কৃষি বিশ্ববিদ্যালয় (BAU) | Official BAU notice board https://bau.edu.bd/notice-board/1484; shared ACAS portal https://acas.edu.bd/ | BAU is a participant in the nine-university agricultural cluster; shared application, test, result and post-result process are recorded under AGRI to avoid duplicate calendar events. BAU-specific seat allocation and later university-level reporting dates need current notices. | অসম্পূর্ণ |
| 20 | পাবনা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয় (PUST) | Official undergraduate notice page https://pust.ac.bd/admission/undergraduate; shared GST route | PUST official undergraduate notice page shows only 2025–26 admission notices. PUST participates through GST; no separate admission test should be duplicated. Shared GST application, fee, eligibility and post-test schedule remain unresolved. | অসম্পূর্ণ |
| 21 | IUT | Official notice portal https://admission.iutoic-dhaka.edu/notice | Portal still says Admission 2025–2026 and lists notices/migrations for that cycle only. No 2026–27 undergraduate circular/schedule found. Added `IUT-ALL-2026-27` with `awaiting_official_notice`; no prior-cycle dates reused. | অসম্পূর্ণ |
| 22 | সরকারি/বেসরকারি BDS | Same DGME official instructions as MBBS: https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-dghs/2026/10/f898eda3-f7e1-44c0-8db9-bd4484f8941d.pdf | Application/fee/admit-card/test schedule is shared with MBBS and retained as a separate route. Result/merit/waiting-list, dental-college choice/allocation/migration and final admission/document/payment dates not provided. | অসম্পূর্ণ |

**Batch 4 completion:** ০/৫।

## Pending Review — current investigation summary

- **BUET:** official portal inaccessible/readable circular not retrieved; Tier-3 report alone cannot verify schedule.
- **CU:** official portal is JavaScript-only; current schedule is authority-attributed reporting, not a readable official circular.
- **CUET:** official Admission page says no undergraduate test is presently scheduled; 23 Jan remains probable only.
- **JnU:** circular’s Bangla/English HSC year conflict, Unit E fee text conflict and portal opening timestamp conflict remain unresolved.
- **KU:** portal says Launching Soon; dates rely on attributed report.
- **MIST:** current official portal still displays 2026, not 2026–27; archived copy is Tier 3.
- **RU:** admit card still To Be Announced; unit conditions not fully transcribed; result and later stages absent.
- **RUET:** committee decision reported by BSS; detailed official circular not found.
- **AGRI:** admit-card date 21 Dec in signed guideline vs 27 Dec on live portal.
- **SUST:** official website could not be read; third-party copy only.
- **AFMC:** current 2026–27 section says 8 Dec deadline, while same PDF has a prior-cycle date paragraph and original notice source needs cross-document reconciliation.
- **IUT:** official portal remains 2025–26 only.
- **CoU:** current official archive lacks current-cycle prospectus and detailed eligibility/fee/post-test information.
- **MBBS/BDS:** post-test result/merit/waiting-list/allocation/migration/final admission dates not supplied by current instructions.

## Validation / next exact actions

1. Fetch latest branch state and compare against `main`; ensure changed paths are limited to `data/admission-records.json`, `scripts/validate-admission-data.cjs` and this ledger.
2. Run `node scripts/validate-admission-data.cjs`, `node --test tests/*.test.cjs`, `node scripts/check-release.cjs`, `node scripts/build.cjs`, and `node scripts/smoke-test.cjs` in a real clone. This runtime currently has no clone and outbound GitHub clone failed DNS resolution; no local pass is claimed.
3. Inspect full diff and investigate any validator/test/build failures. Do not bypass failures.
4. Continue batch-by-batch until every institution's applicable lifecycle stages are checked. Keep all unresolved items Pending Review.
5. Open PR against `main` only after the full audit and checks; do not merge or deploy.


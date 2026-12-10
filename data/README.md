# 2026–27 admission dataset

Canonical structured dataset: `admission-records.json`.

## Coverage at this revision — checked 10 December 2026

- 29 admission-route records and 29 admission-cycle records are retained, including BUP, AAUB, BMU and four separately tracked Army-operated private universities: BAUST Saidpur, BAUET, BAIUST and BAUST Khulna.
- Current dataset: 55 unit/detail records, 120 calendar events, 15 circular/official-announcement records, 52 notice records (review status tracked) and 99 source records.
- The 2 December cleanup removed seven unreferenced source entries, including obsolete duplicate portal references; all 73 remaining sources (including one additional official RU application-portal corroboration) are linked from an admission route, cycle, detail, event, circular or notice. MBBS and BDS retain separate event rows because they are independently selectable calendar routes despite sharing DGME's combined schedule.
- `exam.admitCard.availableFromOn` and `availableUntilOn` are optional date-only fields for official admit-card windows that publish dates but no daily opening/closing time; timed windows continue using the existing timestamp fields.
- Official circular/portal sources and current-cycle milestones are recorded for DU, RU, JU, JnU, KUET, BUTEX and BMU; JnU's conflicting opening date and HSC-year wording remain Pending Review. Official CoU press releases now confirm its revised application window and unit-wise test schedule.
- BUET and SUST schedule claims are now Pending Review: BUET is supported only by a Tier 3 report without a named responsible official or readable official circular; SUST dates are in a third-party press-release copy while the official site returned 403. CU, KU, RUET and GST remain authority-announced only where the report directly attributes a decision to a responsible official or committee.
- Bangladesh Maritime University (BMU) is added as a public specialized admission route. Its 26 November 2026 official circular covers FEOS (Oceanography and Chemistry), FET (Naval Architecture and Offshore Engineering), FMGP (Maritime Law) and FSA (Port Management and Logistics): applications 5–31 December, BDT 1,000 per faculty including processing, admit-card download 12–28 January, and faculty-wise tests on 29–30 January 2027. Four faculty details, five programmes, five selectable exam-centre options and eight calendar milestones are recorded. The circular does not set dates for result/merit/waiting lists, allocation/migration or final admission; these remain awaiting a subsequent official notice.
- CUET's 23 January 2027 date is explicitly tentative because CUET's own page describes it as a probable date.
- IUT remains awaiting a verifiable 2026–27 undergraduate circular in the sources checked. AFMC's official 26 November circular has since been verified and is documented below.
- PUST and BAU are listed as cluster participants; their shared test dates are shown under the respective GST/Agricultural Cluster routes to avoid duplicate calendar events.
- A schedule-conflict notice flags the 5 February 2027 overlap reported for CU B Unit, Khulna University C Unit and CoU A Unit. No assumed rescheduling has been made.
- DU's official portal lists unit fees: IBA BDT 1,500; Science/ALSS/Business BDT 1,200; Fine Arts BDT 1,400. Admit-card downloads begin 2 December for IBA/Science and 7 December for other units, ending one hour before each test. The special notice extended the application deadline to 28 November 2026 at 00:00; earlier deadlines are superseded.
- RU official sources: application 15–30 November; fees including 10% service charge (A/C BDT 1,320; B BDT 1,100); seats A 1,876, B 544, C 1,536; tests B 12 Feb, C 13 Feb, A 20 Feb 2027 with two shifts each. Admit-card download is explicitly “To Be Announced”; full department-specific conditions and post-test dates remain Pending Review.
- JU's 10–21 January exam period remains tentative; its official circular identifies a probable window rather than final unit dates.
- DU's five official unit-guideline pages (Science, Arts/Law/Social Science, Business Studies, Fine Arts and IBA) are now recorded as published on 11 November. Exact GPA and subject prerequisites remain Pending Review because the accessible pages expose only title/date metadata, not the complete guideline body or attachment. RU now has official fees, broad GPA eligibility, seat totals, test format/shifts and centres; its unit records remain Pending Review only for full department-specific subject conditions and post-test stages. RU's home page says the application opens at 12:00 PM while its guideline says 12:01 PM, so the calendar stores the date without an opening minute. The homepage also renders the unit tests as Feb 11/12/19 at 18:00, six hours earlier than the dates in the signed notice and the separate official application portal; no exam time is inferred.
- JnU's signed circular has two unresolved official-source conflicts: English says HSC 2026 but Bangla says HSC 2025; circular opening is 25 November 12:00 while the official portal last reported 22 November 10:00. These fields remain Pending Review. The circular confirms SSC 2023/2024, supplementary-candidate provisions, unit fees and tests on 1, 8, 15, 22 and 23 January; it does not publish admit-card or post-test admission dates.
- KUET's official prospectus confirms application opening 10 November at 10:00, deadline 10 December at 17:00, center-wise fees (Khulna BDT 1,500; Dhaka/Rajshahi BDT 1,800, service charge extra), 1,105 seats, eligible list 20 December, test 8 January 09:30–12:30 and merit/department-choice/admission instructions on 21 January. Admit-card download follows the eligible list; later department allocation and migration dates are not specified.
- BUTEX's 19 November circular originally scheduled applications for 1 December 2026–10 January 2027. A later official BUTEX notice dated 30 November supersedes the opening date and moves it to 10 December 2026; the notice gives no opening time, so only the date is recorded. The 10 January deadline, 15 January eligible-candidate list, 17 January 10:00–24 January 23:59 admit-card window, and 29 January 10:00–12:00 test remain unchanged. The 15 February result date is probable. Source: https://www.butex.edu.bd/academic-notices/.
- CoU official releases: application 10–31 December 2026; Unit A 5 February 11:00, Unit B 6 February 15:00, Unit C 7 February 11:00.
- CU revised application period: 10 December 2026–10 January 2027; fee payment deadline 12 January. Tests: C 29 January, A 30 January, B1 3 February, B2 4 February, B 5 February, D 6 February and D1 8 February.
- Khulna University test dates: A/B on 4 February and C/D on 5 February. Its application window remained unpublished in the official portal when checked.
- SUST's 17–18 January 2027 dates appear in a third-party copy of a press release; the official SUST website returned 403 in the 1 December audit, so the dates and cycle are Pending Review.
- BUET's 1 December–7 January application dates, 8 January fee-payment deadline and 1 February test are reported by bdnews24, but the article does not name a responsible official or link the circular; the official portal yielded no readable schedule. All related events are Pending Review, and no 10:00 opening time is retained.
- RUET's Steering Committee announced 28 January 2027; application window remains unannounced.
- Agricultural Cluster: the direct ACAS-hosted signed 19 November guideline confirms application 25 November–15 December 2026, fee BDT 1,500 excluding transaction charge, 3,765 seats across nine universities, SSC/HSC eligibility and test 2 January 2027, 11:00–12:00. It also specifies merit/waiting lists, preference submission, up to three auto-migrations, waiting-list calls and two-stage final admission. ACAS currently shows result publication on 7 January. Admit-card date remains Pending Review because the signed guideline says 21 December while the live homepage step shows 27 December; the signed guideline separately sets seat-plan publication for 27 December.
- DGME's official MBBS/BDS schedule is verified: applications 25 November 18:30–3 December 23:59, fee payment through 4 December 23:59, admit cards 14–17 December, and tests 18 December 10:00–11:15; application fee BDT 1,000.
- MIST's third-party archived 2026–27 copy reports application 5–21 January 2027 and tests on 5–6 February, but these dates are Pending Review because the live official portal currently exposes a 2026 programme page rather than a directly verifiable 2026–27 notice.
- GST test schedule: Unit B 19 March, Unit C and D 20 March, Unit A 27 March 2027. Unit D time is 15:00–16:00; other units are 11:00–12:00. Application details remain pending.

## Source policy

- Primary sources include university-issued circulars/press releases, official admission portals, government bodies and official cluster sites.
- Tier 2 includes UGC, Ministry of Education, DGHS, relevant official cluster committees and government gazettes/releases. BSS/PID is Tier 2 only for an official government announcement or press release; ordinary newsroom reporting is Tier 3.
- Tier 3 reporting (Prothom Alo, The Daily Star, bdnews24, ordinary BSS newsroom reports, The Daily Observer and similar outlets) is used as a lead. A report directly attributing a decision to a named responsible official may support `authority_announced`, but it does not by itself make the record `officially_confirmed`; the generated UI keeps `authority_announced` events provisional and does not set the `verified` flag.
- An archive/mirror of a signed university circular is not described as a directly fetched university page. When the issuing portal cannot independently confirm the current-cycle details, the affected records remain `pending_review`; named-authority reporting may remain `authority_announced` but is never presented as `officially_confirmed`.
- `officially_confirmed`, `authority_announced` and `tentative` are distinct states. A published but tentative date is never upgraded to final.
- Dates, times and fees are stored only where a source supports them. Unknown fields are omitted; prior-cycle information is not reused.
- Newer revised notices supersede older dates. Conflicts and collisions are flagged rather than silently resolved.

## Validation

Run:

```sh
node scripts/validate-admission-data.cjs
node scripts/build.cjs
```

The build validates the JSON, generates the shell's university/event/detail/circular/notice/source collections through `scripts/integrate-admission-data.cjs`, and copies the canonical JSON to `dist/data/admission-records.json`. The dashboard, calendar, university directory/detail, admission-information and notices pages consume the generated records. The offline service worker deliberately does not cache the admission dataset.


## Latest audit — 29 November 2026

- Jagannath University's official portal lists an application opening of 22 November 2026 at 10:00, while the signed circular lists 25 November at 12:00. The 29 November official news item confirms an inauguration on 25 November, not the actual portal opening timestamp. The opening remains Pending Review; the 10 December closing date and published unit-wise exam dates are unchanged.
- DGME’s official 25 November MBBS/BDS instructions now confirm applications 25 November–3 December, fee payment through 4 December, admit-card download 14–17 December, and the common test on 18 December 10:00–11:15. Application fee is BDT 1,000. Eligibility and official notice links are recorded separately for MBBS and BDS.
- AFMC’s official 26 November circular covers AFMC, five Army Medical Colleges and one Navy Medical College. Applications run 29 November 2026–4 January 2027; the test is 15 January 2027, 10:00–11:15; application fee BDT 1,000. AFMC-specific physical criteria are distinguished from common academic eligibility.
- BUP’s official 17 November 2026 circular covers undergraduate and postgraduate programmes; this dataset records only Bachelor’s programmes. Application dates are 1 December 2026–5 January 2027, eligible-candidate list 10 January, admit-card download from 11 January, and faculty-wise tests 16–23 January. Wrong answers deduct 0.50 marks; calculators are allowed only for FST/FET/FMS, and one fee covers all three faculties when applying to them together.
- BUP’s circular does not publish a final-result or admission/waitlist schedule; no such dates have been inferred.

- Agricultural Cluster fee and seat count were corrected from the archived secondary circular copy to the direct official circular: BDT 1,500 excluding transaction charge and 3,765 total seats (not the previously reported BDT 1,600 / conflicting seat count).

- Aviation and Aerospace University, Bangladesh (AAUB) has been added as a specialized public-institution route. Its official portal lists four BSc programmes, but the current live page says the BSc test date and application dates are Not Declared. An earlier indexed version displayed 30 January 2027 and venues; that date remains tentative until the detailed notice is published.

- CUET was rechecked against its current official Admission page: it now says no undergraduate admission test is currently scheduled, while the 19 September academic-information notice had only called 23 January 2027 probable. The 23 January date remains tentative; no application dates were inferred.
- IUT's official notice portal was rechecked on 30 November: it still shows the 2025–26 cycle closed and no 2026–27 undergraduate notice. IUT remains awaiting an official 2026–27 notice.

- AAUB's current live portal was rechecked and conflicts with an earlier indexed version: the current page says BSc application dates and test date are Not Declared, and the detailed notice is forthcoming. The earlier 30 January 2027 date is now explicitly tentative, not confirmed; its earlier venue details were removed.


## Latest audit — 30 November 2026

- RUET's 25 November Steering Committee decision, reported by BSS, sets the 2026–27 application window for 12 December 2026–7 January 2027 and the test for 28 January 2027. The application window is recorded as authority-announced (not officially confirmed) until the full RUET circular is published. Source: https://www.bssnews.net/news/450074.

- BMU's 24 November official revised schedule (notice #67) and 26 November circular (notice #68) supersede the 5 October notice #58, which had listed 29–30 December 2026. The current faculty-wise schedule is FEOS 29 January 10:00–11:30, FET 29 January 15:00–16:30, FMGP 30 January 10:00–11:30 and FSA 30 January 15:00–16:30. The official circular does not publish a result date or post-test admission/migration timetable; no such dates were inferred.

- BMU's 26 November circular also specifies programme-level GCE requirements, faculty subject/mark allocation, MCQ method, 0.25 negative marking, subject-wise passing rule, clear photo/signature requirement and selectable exam centres. Its merit-weight paragraph says MCQ 70% + HSC 30% + SSC 10% despite stating a 100-mark total; the 110% arithmetic conflict is Pending Review and no correction is inferred. Classes are only described as expected in May 2027; no exact start date was added.

- AAUB's BSc admission schedule has conflicting official primary sources: the signed Registrar notice dated 17 September lists 5 December 2026; the current official Admission Information page lists 30 January 2027; and the live admission portal says the BSc exam date is Not Declared and a detailed notice will be published soon. The 30 January event remains tentative, the 5 December date is recorded as a conflicting official notice rather than a confirmed event, and the schedule remains pending AAUB clarification. No application dates, fee, or additional eligibility details were inferred.

- JU's revised official 29 November circular prints 1,848 seats; the seven unit/group totals (424+396+402+316+176+64+70) also sum to 1,848. The previous 1,984-versus-1,848 conflict was erroneous and is resolved.

- Revisited the remaining tentative schedules: CUET's 19 September official announcement still calls 23 January 2027 probable, while its current Admission page says no undergraduate test is presently scheduled; IUT's official portal still has no 2026–27 undergraduate notice; BUTEX's 15 January eligible-candidate list is explicitly scheduled in the official circular and is confirmed; only the 15 February result date is probable.

- The canonical admission data lives in `data/admission-records.json`. After changing it, run `node scripts/integrate-admission-data.cjs` to regenerate all seven embedded data arrays in `assets/js/main-shell.js`; do not hand-edit only one copy. The integration regression test checks that the committed bundle matches the canonical dataset.
- Every route record must expose both an official institutional website and an official or shared admission portal. Cluster participants may point to their shared cluster portal; do not invent a separate university portal where none exists.
- Application opening/closing dates are not guessed. If either endpoint is not published, set `application.status` (for example `awaiting_official_notice`) so the UI can distinguish an unpublished window from the exam schedule's overall status.

## Coverage baseline — 1 December 2026

The current dataset contains 29 admission-route records, including the four separately tracked Army-operated private universities; it is not a verified directory of all 59 UGC-listed public universities. A cluster route may serve multiple universities, while MBBS/BDS are national admission routes rather than university records. Do not interpret the route count as full institution coverage.

The UGC homepage currently reports **59 public universities** ([UGC](https://ugc.gov.bd/)). A recent BSS report describes **61 public universities and their affiliated educational institutions** ([BSS](https://www.bssnews.net/special-stories/440883)); these appear to use different counting scopes. The four Army-operated private universities are now separate route records. Full UGC-listed public-university coverage is still pending: UGC reports 59 public universities, while BSS has used a 61-count with a different scope. Each institution must be tracked separately from its shared admission route.

## Army-operated private universities — added 1 December 2026

- BAUST Saidpur: the first-phase page lists a 26 November deadline; an official result notice was published 29 November and a limited-seats second-phase notice 30 November. The homepage currently shows the second phase open, but the attachments do not expose its exact deadline/fee/selection details; the overall application status is Pending Review.
- BAUET: the official Winter-2026 circular confirms the 6 January application deadline, 10 January test, 12 January result, BDT 700 fee plus bKash charge, 435 seats and program-wise eligibility. Admit cards are downloadable after payment verification (normally 24 hours, 72 hours on weekends); selected names are posted and a doctor's recommendation is required. No final reporting/document/fee deadline is published.
- BAIUST: the official notice register lists a Spring 2027 admission notice dated 12 November, but the notice content is not readable; exact undergraduate dates, fees, eligibility, admit-card/test and result stages remain Pending Review.
- BAUST Khulna: the official January-2027 notice covers six Bachelor programmes, HSC 2024–2026 eligibility, program-wise GPA/test rules, spot assessment during form submission and a 21 January 2027 last admission date. The PDF says BDT 700 while the live portal shows BDT 1,000; no fee is asserted until clarified.

The project now tracks these four separately, but the 59-public-university institution directory is not yet complete. Do not claim 61+4 coverage until the official UGC institution list is reconciled and each public university is represented individually.


## Latest audit — 2 December 2026
- DU guideline notices retain `publishedAt: null`: the official portal pages expose a publication date (11 November 2026) but no publication time, so the date is stated in the notice summary/source reference rather than inventing a timestamp.
- Rechecked the five DU unit-guideline pages on the official admission portal. Each is dated 11 November 2026. Five source and notice records now identify the published Science, Arts/Law/Social Science, Business Studies, Fine Arts and IBA guidelines. Exact GPA/subject requirements remain Pending Review because the accessible pages expose title/date metadata but not the complete guideline text or attachment.
- Rechecked the official JU revised circular: the total remains 1,848 seats. Rechecked JnU's official 29 November news item: it confirms the 25 November inauguration, but does not resolve the 22 November 10:00 portal timestamp versus the signed circular's 25 November 12:00 opening.
- Rechecked the official BAUET Winter-2026 circular: the application fee is BDT 700 and the bKash payment amount is BDT 715; it gives programme-specific eligibility and direct-admission viva routes. The circular does not state an application opening date, final reporting deadline or subsequent waiting-list schedule, so those remain Pending Review.
- Rechecked the official BAIUST notice register, BAUST Saidpur result and limited-seats notice pages, and BAUST Khulna January-2027 circular and live portal. BAUST Khulna's PDF states BDT 700 while its portal states BDT 1,000; the structured fee remains unset. BAUST Saidpur's result PDF and second-phase DOCX attachments remain inaccessible for candidate-level results and exact second-phase terms.
- Rechecked RU's official admission notice, eligibility/conditions and seat-table PDFs. Unit-level details remain Pending Review only for full department-specific subject conditions and post-test stages; published fees, broad eligibility, seat totals and test logistics remain supported by official documents.

## Latest audit — 1 December 2026

- RU's official admission portal, application guideline, admission notice, unit-condition PDF, seat table and notice register were retrieved. Published fee, service-charge, broad eligibility, seat and test logistics are now recorded. The opening minute differs (12:00 on the home page vs 12:01 in the guideline); the calendar stores 15 November without a minute. Admit-card download is explicitly To Be Announced; result/merit/waiting-list/migration/final-admission dates are not listed yet.
- BAUST Saidpur's official result notice (29 Nov) and limited-seats second-phase notice (30 Nov) are now recorded. The homepage shows the second phase open; attachment details remain Pending Review.
- BAUST Khulna's official notice confirms the 21 Jan 2027 last admission date, spot assessment during form submission, programme eligibility and test format. Its PDF says BDT 700 while the live portal says BDT 1,000; the structured fee remains unset and Pending Review.
- BAUET's admit-card download process and post-result medical/document steps are recorded; the circular provides no final reporting/fee deadline.
- BAIUST's Spring 2027 notice-register entry and JnU's 29 Nov inauguration news are recorded without resolving inaccessible/conflicting details.
- BUET's report-only schedule and SUST's mirrored press-release dates were downgraded to Pending Review. BUET's unsupported 10:00 opening time was removed.
- JU's revised circular confirms 1,848 seats; the earlier 1,984 discrepancy was a documentation error. RUET's admit-card, seat-plan and result dates remain Pending Review.


## Latest audit — 10 December 2026

- Source policy: prefer issuing university admission portals, signed notices and official university-hosted PDFs. Use independent reporting only for a newer registrar statement when no revised signed university notice exists; mark such data `authority_announced`.
- CU official live portal confirms registration 10 December 2026 at 16:00–10 January 2027 at 23:59, payment/correction through 12 January at 23:59, and all seven unit/sub-unit tests at 10:30. GPA, quota and final seat details remain separately Pending Review.
- CoU: the Acting Registrar's 9 December statement moves applications to 15–31 December and B Unit to 6 February at 15:30; these are authority-announced pending a revised signed circular.
- GST: PSTU's official admission portal notice (9 December) confirms applications 15 December 2026 12:00–15 January 2027 23:59. A signed GST committee notice hosted by Netrokona University confirms C 19 March, B 20 March, A 27 March and Architecture Drawing 27 March 15:00–16:00.
- AFMC: Teletalk-hosted official instructions say applications close 4 January 2027 at 23:59, while AFMC.edu.bd-hosted official PDF copy shows 8 December in its schedule block. Both primary sources are retained and the discrepancy is flagged.
- RUET: official CSE-domain PDF confirms fees Group ক 1,500 BDT and Group খ 1,700 BDT. That PDF prints 3 January deadline and 1,232 seats, conflicting with live portal 7 January and the current 1,235-seat record.

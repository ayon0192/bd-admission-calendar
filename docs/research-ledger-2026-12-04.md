# BDAC 2026–27 Admission Audit — 4 December Refresh

**Checkpoint date:** 4 December 2026  
**Repository:** `ayon0192/bd-admission-calendar`  
**Baseline:** `main` at `1d8a91b61d0c441dec7bd69053ddb6e3a0ffc4ae`  
**Data snapshot:** `data/admission-records.json` blob `a9e495ea8f27b4445734173d6b0d91be2603d50c`  
**Scope:** the same 22 undergraduate admission routes listed in the 3 December checkpoint.  
**Audit state:** incomplete. No route or batch is marked complete.

## 1. Baseline and repository checks

The canonical dataset parses as JSON. Its current inventory is:

- 29 admission routes and 29 admission cycles;
- 69 admission-detail records;
- 130 calendar events;
- 44 notices, 13 circular records and 73 source records.

The 22 in-scope routes contain 22 cycles, 53 admission-detail records, 103 events and 29 notices. Existing event verification states in those 103 records are 65 `officially_confirmed`, 21 `authority_announced`, 14 `pending_review` and 3 `tentative`. The 53 detail records have 16 `officially_confirmed`, 17 `authority_announced`, 19 `pending_review` and 1 `tentative` status. These are the statuses already stored in `main`, not a claim that every field was reverified in this checkpoint.

Structural checks performed against the fetched JSON found:
- no duplicate event IDs;
- no broken event-to-source references;
- no missing admission cycle for an in-scope route;
- all source URL fields use an HTTP(S) URL.

The URL check above validates URL shape only; it is not a live HTTP status/link-health sweep.

The latest `main` commit has successful GitHub Actions runs:
- Repository checks: https://github.com/ayon0192/bd-admission-calendar/actions/runs/47123260084
- Quality checks: https://github.com/ayon0192/bd-admission-calendar/actions/runs/47123259975

These runs validate that commit only. This audit did not run the repository validator, complete Node test suite, production build or smoke test in a local checkout. A local checkout was not available in this run.

## 2. Fresh checks against official admission channels

The following official pages were rechecked. A search-index result or an old-cycle page is not treated as proof of a new admission date.

| Route | Official evidence surfaced on 4 Dec | Audit treatment |
|---|---|---|
| BAIUST | The official notice register lists **“ADMISSION NOTICE: SPRING 2027” dated 12 November 2026**. The indexed official admission portal displays “Admission Notice (Spring-2027)” and “Admission Open. Apply Now”. However, a separately rendered portal snapshot still displays the older Fall-2026 notice, and the Spring-2027 notice body with exact UG dates, fee and eligibility was not retrievable. https://baiust.ac.bd/notices/ and https://admission.baiust.ac.bd/ | Keep the existing Spring-2027 notice as `needs_review` and detail as `pending_review`. Do not infer a start date, deadline, fee, test date or eligibility from “Admission Open”. |
| IUT | The official portal still labels the cycle **Admission 2025–2026**; its notice list contains 2025–26 admissions, calls and migration items, with no 2026–27 undergraduate circular visible on the pages checked. https://admission.iutoic-dhaka.edu/notice and https://admission.iutoic-dhaka.edu/admission-roadmap | Keep `IUT-2026-27` as `awaiting_official_notice`. Do not reuse 2025–26 dates. |
| PUST | The official undergraduate-admission list displays 2025–26 vacant-seat, final-admission and GST phase notices (latest admission-specific entry shown: 30 July 2026); no 2026–27 PUST undergraduate notice is listed on the page checked. https://pust.ac.bd/admission/undergraduate/PUST | Keep PUST's shared-GST route. No PUST-specific calendar event is added; shared GST dates should not be duplicated. |
| MIST | The official application portal still displays **“MIST Undergraduate Programs – 2026”**, with the 19 January 2026 deadline ended; no 2026–27 circular is visible there. https://www.admission.mist.ac.bd/ | Keep the 2027 dates already found only in third-party copies as `pending_review`. Do not upgrade them to official. |
| RUET | The official notices directory currently exposes the 2025–26 circular and related older files, but no 2026–27 circular in the directory listing checked. https://admission.ruet.ac.bd/notices/ | Keep committee-attributed 2026–27 dates as `authority_announced`; the official circular and detailed application conditions remain outstanding. |

**Important scope distinction:** an official page not showing a new notice in the listing checked is recorded as “not found on that page”, not as proof that the university has made no announcement through every possible channel.

## 3. Current in-scope lifecycle gaps

This snapshot is a field-coverage review of the 53 current detail records and 103 events. It does not replace the required full circular-by-circular lifecycle audit.

| Route | Confirmed/current coverage | Missing or unresolved lifecycle information |
|---|---|---|
| BUET | Four schedule events remain `pending_review`. | Fee, eligibility, admit-card/shortlist process and post-test stages need direct official evidence. |
| BUTEX | Application, shortlist, admit-card and test milestones are recorded. | Result date remains tentative; eligibility detail and result-to-final-admission/migration timeline need further review. |
| CoU | Official press releases support the application window and three unit test dates. | Unit fees, eligibility, admit-card, programme/seat detail and post-test stages are not fully represented. |
| CU | Seven unit/sub-unit test dates and application milestones are authority-announced. | Official circular, unit fees, eligibility, admit-card and post-test lifecycle remain incomplete. |
| CUET | One probable test date is recorded as tentative. | Application, fee, eligibility, admit-card and subsequent stages are not established by a current circular. |
| DU | Application, five admit-card windows and five test events are recorded. | All five unit detail records remain `pending_review` for exact GPA/subject prerequisites; post-test results, merit, allocation, migration and final admission are not mapped. |
| GST | Four unit test dates are authority-announced. | Current application window, fee, eligibility, admit-card, result, preference, allocation, migration and final admission stages need official verification. |
| JnU | Closing date and five unit test dates are recorded. | Application opening conflict remains pending; all five unit details lack admit-card and post-test milestones. |
| JU | Application and admit-card opening are recorded; the exam period remains tentative. | Unit-wise test dates, results, waiting lists, subject allocation/migration and final admission remain outstanding. |
| KU | Four unit test dates are authority-announced. | Application, fee, eligibility, admit-card and post-test stages are not fully published/verified in the dataset. |
| KUET | Application, eligible list, test and result/department-choice milestones are recorded. | Center-specific fee representation needs structured review; later allocation, migration and final admission dates are not stated. |
| MBBS | Application, fee payment, admit-card and test milestones are recorded. | Result, merit/waiting lists, college choice/allocation, migration, confirmation and final admission need follow-up. |
| MIST | Six events remain `pending_review`. | No direct current-cycle circular; fees, eligibility, admit-card and post-test stages remain unverified. |
| RU | Unit application and test dates are recorded. | All three unit detail records remain `pending_review` for full department-specific conditions; admit-card is “To Be Announced”; later results/allocation/migration remain outstanding. |
| RUET | Application window and test date are authority-announced. | Official circular, fee, eligibility, admit-card, result and allocation/migration/final-admission stages are not available in the official directory checked. |
| Agricultural Cluster | Application, fee, eligibility, test, seat-plan and result milestones are recorded; post-test process is described in the official guideline. | Admit-card date conflict remains pending (signed guideline vs live portal); later migration/final-admission milestones need individual date verification. |
| SUST | Two test dates are stored as `pending_review`. | Application, fee, eligibility, admit-card and full post-test timeline need direct official confirmation. |
| AFMC | Application, admit-card and test milestones are recorded from the official circular. | Results, merit/waiting lists, medical/college choice and final admission stages need further verification. |
| BAU | Shared agricultural-cluster route and eligibility context are represented. | Do not duplicate shared AGRI events; check any BAU-specific post-test/allocation instructions when officially published. |
| PUST | Shared GST membership is represented. | No individual event is needed for the shared test; verify whether any PUST-specific selection/allocation notice is later published. |
| IUT | No 2026–27 detail or event is present. | Await a verifiable current-cycle undergraduate notice. |
| BDS | Common DGME application, fee, admit-card and test milestones are recorded. | Result, merit/waiting lists, college choice/allocation, migration and final admission need follow-up. |

The current 22-route data has only **3 result-publication events**. Missing events do not prove that results or post-test dates are unpublished; they mean they have not yet been fully found and verified for this dataset.

## 4. Existing audit checkpoint — do not duplicate

Draft PR #64, https://github.com/ayon0192/bd-admission-calendar/pull/64, remains open, in draft state and reported as not mergeable. It contains the RU photo/selfie verification milestone and a 22-route research ledger. Those changes are not part of the current `main` data snapshot. Do not copy its RU milestone into a new change without first reviewing that PR's branch against the current baseline.

A Cloudflare Workers bot comment on PR #64 reported a failed deployment for its head commit `084dae02790f29b1d91a5cdbccd50e9cd842d14d` under the production build environment. This is a reported build/deployment failure for that commit; it does not establish the current live site's availability. The bot's linked logs were not inspected in this run.

## 5. Release and verification status

- No canonical admission data, app code, Worker configuration, secrets or production settings were changed in this checkpoint.
- This branch contains only this research/audit document.
- No merge or deployment was performed.
- The production Worker URL could not be independently fetched during this audit, so production availability/version is **not verified**.
- A fresh PR must pass the repository's validator, Node test suite, release check, production build and smoke test before any merge is considered. The prior Cloudflare deployment failure must also be understood before a production release.
- All 22 routes remain under audit. No route or batch is marked complete.

## 6. Sources

Official primary channels checked:

- BAIUST notice register: https://baiust.ac.bd/notices/
- BAIUST admission portal: https://admission.baiust.ac.bd/
- IUT official notice portal: https://admission.iutoic-dhaka.edu/notice
- IUT official admission roadmap: https://admission.iutoic-dhaka.edu/admission-roadmap
- PUST undergraduate admission notices: https://pust.ac.bd/admission/undergraduate/PUST
- MIST official application portal: https://www.admission.mist.ac.bd/
- RUET official notices directory: https://admission.ruet.ac.bd/notices/

Third-party reporting or archived copies were not used to upgrade any record to `officially_confirmed` in this checkpoint.

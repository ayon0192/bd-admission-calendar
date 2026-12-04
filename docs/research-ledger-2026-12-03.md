# BDAC 2026–27 Admission Audit — Research Ledger

**Checkpoint:** 2026-12-03 03:00:56 +06:00  
**Repository:** `ayon0192/bd-admission-calendar`  
**Baseline:** `main` at `08417d2cd4c6578625ad7893ce52e3d95c4a291b` (2 Dec 2026)  
**Working branch:** `audit/2026-12-03-22-institutions`  
**Scope:** exactly the 22 routes requested; no outside route was edited.  
**Audit state:** in progress. No institution or batch is marked complete.

## Baseline and repository safety

- Remote repository metadata confirms default branch `main`; the checked baseline is the 2 Dec commit above.
- Recent commits include #63 (UI month/navigation work), #62 (UI cleanup), a 2 Dec admission-data source cleanup, and a 1 Dec lifecycle audit.
- GitHub reports `main` protected. The branch was created from the checked main head; no force update was used.
- This run had GitHub API access, not a checked-out local working directory. Consequently local working-directory state, local `git status`, local build/test execution, and a local complete diff cannot be truthfully reported.
- Read the canonical data file, `data/README.md`, and `CONTRIBUTING.md`. Root `package.json` and guessed validation-script path `scripts/validate-data.cjs` are absent (404); the repository tree does contain `scripts/validate-admission-data.cjs` and `scripts/build.cjs`.
- Existing data snapshot: 29 route records, 29 cycles, 69 detail records, 130 events, 73 sources, 44 notices and 13 circulars. The 22 in-scope routes contain 22 cycles, 53 detail records and 104 events before this run's RU addition. Other route records (including BUP, AAUB, BMU and separately tracked army-operated universities) were deliberately left untouched.

## Scope inventory and checkpoint

Counts are from the checked baseline. “Pending” counts indicate explicit `pending_review` statuses only; they do not imply other records are complete.

| # | Route | Detail/event records | Cycle status | Known lifecycle gaps / unresolved evidence |
|---:|---|---:|---|---|
| 1 | BUET | 1 / 4 | Pending Review | Dates and fees rely on Tier 3 reporting; official portal previously unreadable. No verified eligibility transcription, shortlist/admit-card process, result, viva/medical, allocation or final admission stages. |
| 2 | BUTEX | 1 / 6 | Officially confirmed | Application, shortlist/admit-card and test milestones exist; result remains tentative and post-test allocation/migration/final admission are not yet documented. |
| 3 | Comilla University (CoU) | 3 / 5 | Officially confirmed | Official press releases support application window and unit test dates; unit-level eligibility/admit-card instructions and all post-test stages need checking. |
| 4 | University of Chittagong (CU) | 7 / 10 | Authority announced | Schedule and application milestones exist, but detailed eligibility, fee/service charge, admit cards, result, waiting list, subject allocation/migration and final admission need full review. |
| 5 | CUET | 1 / 1 | Tentative | 23 Jan date is described as probable; no confirmed application circular, fee, eligibility, admit-card, result or post-test stages. |
| 6 | Dhaka University (DU) | 5 / 17 | Officially confirmed | Five unit details remain Pending Review for exact GPA/subject conditions because accessible official guideline pages expose insufficient full text. Result, merit, allocation/migration and final admission stages not yet mapped. |
| 7 | GST cluster | 4 / 4 | Authority announced | Unit test dates exist; current-cycle application/fee/eligibility/admit-card and all result, preference, allocation, migration and final admission steps remain to verify. |
| 8 | Jagannath University (JnU) | 5 / 7 | Pending Review | Signed circular conflicts on HSC passing year (English vs Bangla); opening timestamp conflicts with portal. Official inauguration report does not resolve either. Admit-card and post-test steps missing. |
| 9 | Jahangirnagar University (JU) | 7 / 4 | Officially confirmed | Revised circular contains unresolved seat headline/table discrepancy (1,984 vs detailed sum 1,848). Exam window is tentative; results, waiting lists, subject allocation/migration and final admission remain to audit. |
| 10 | Khulna University (KU) | 4 / 4 | Authority announced | Revised test schedule recorded; detailed application information was stated to follow. Application, fees, eligibility, admit cards and post-test lifecycle not yet verified. |
| 11 | KUET | 1 / 5 | Officially confirmed | Prospectus confirms application, fee tiers, eligibility, shortlist, test and result/department-choice notice; later allocation, migration and final admission dates remain to verify. |
| 12 | MBBS (public/private) | 1 / 5 | Officially confirmed | Application, fee, admit-card and test stages are present; result, merit, waiting list, college choice/allocation, migration, confirmation and final admission require follow-up. |
| 13 | MIST | 3 / 6 | Pending Review | Official portal still exposes the 2026 cycle; 2026–27 circular content is only in a third-party archive. Do not upgrade dates or eligibility without direct official confirmation. |
| 14 | Rajshahi University (RU) | 3 / 6 | Officially confirmed | Unit detail records remain Pending Review for full department-specific subject requirements and post-test stages. Admit-card is explicitly “To Be Announced”. Main homepage and signed/secondary official schedule display a six-hour date/time offset; no time inferred. New official photo/selfie verification milestone added in this checkpoint (details below). |
| 15 | RUET | 1 / 3 | Authority announced | Committee test date and application window recorded; detailed eligibility, fee/service charge, admit-card, result, waiting list, department allocation/migration and final admission remain to verify. |
| 16 | Agricultural Cluster (including Sher-e-Bangla Agricultural University) | 1 / 6 | Officially confirmed | Signed circular includes application, fee, eligibility, test, seat plan, result and post-test process. Admit-card date conflicts: signed guideline says 21 Dec; official portal says 27 Dec. Keep Pending Review; migration/final stages need detailed timeline audit. |
| 17 | SUST | 1 / 2 | Pending Review | 17–18 Jan schedule appears in third-party copy of a press release; direct official site access was blocked/403 in prior check. Application and full lifecycle not directly verified. |
| 18 | AFMC + five Army Medical Colleges | 1 / 4 | Officially confirmed | AFMC official circular and initial stages recorded; verify whether the shared route fully captures all five Army Medical Colleges, their seat/choice process, merit/waiting lists, medical fitness and final admission stages. |
| 19 | Bangladesh Agricultural University (BAU) | 1 / 0 | Officially confirmed | Participation in the agricultural cluster and seat count are officially supported; shared milestones are represented under AGRI. Check BAU-specific allocation/choice/migration/final admission details without duplicating shared events. |
| 20 | PUST | 1 / 0 | Authority announced | GST participation is recorded; shared test dates appear under GST. Verify current official GST application, eligibility, fee, admit-card, result, choice, allocation/migration and final admission process. |
| 21 | IUT | 0 / 0 | Awaiting official notice | No verifiable 2026–27 undergraduate cycle details or events currently recorded. Recheck IUT official admissions/notice channels; do not use previous cycle as a substitute. |
| 22 | Public/private Dental (BDS) | 1 / 5 | Officially confirmed | Initial shared DGME stages are recorded; result, merit, waiting list, college choice/allocation, migration, confirmation and final admission require follow-up. |

## New evidence and change made in this checkpoint

### RU photo/selfie verification

Official source checked: https://admission.ru.ac.bd/index.php (Tier 1, official admission portal; retrieved 3 Dec 2026 03:00:56 +06).

The live 2026–27 portal states:
- applicant photo/selfie Accept/Reject status will be published on **8 Dec 2026**;
- rejected photos/selfies may be corrected without penalty from **8 Dec through 20 Dec 2026, 6:00 PM**;
- after that, a **BDT 220** correction charge applies, with the later deadline to be announced;
- applicants whose photo/selfie remains rejected will not receive an admit card.

Changes made on this branch:
- added source `src-ru-photo-selfie-status`;
- added reviewed notice `RU-PHOTO-SELFIE-VERIFICATION-2026-27`;
- added verified event `RU-PHOTO-SELFIE-STATUS-2026-27` for 8 Dec 2026;
- updated RU cycle's last-verified timestamp and source references.
- No fee, eligibility, test date or result was altered. RU unit details remain Pending Review.

## Fresh checks on unresolved items

- **BUET:** the official registration portal now exposes Session 2026–2027 account setup (https://uga1.buet.ac.bd/ug-admission/register). This proves a current-cycle registration route exists, but the page does not expose a readable schedule/circular; the reported 1 Dec–7 Jan / 1 Feb dates remain unverified in the dataset and Pending Review. Tier 3 reporting is not used to upgrade status.
- **MIST:** official portal search result still exposes “Undergraduate Programs – 2026” and deadline 19 Jan 2026, not a directly verifiable 2026–27 circular (https://www.admission.mist.ac.bd/). A third-party PDF copy of a 2026–27 MIST notice was found, but it is not sufficient under the stated evidence policy to mark it Verified.
- **SUST:** official site search results show no current 2026–27 undergraduate circular; the indexed admission references point to 2025–26. The 17–18 Jan dates remain Pending Review.
- **RU:** official admission portal now exposes a specific 8 Dec photo/selfie status publication and 8–20 Dec correction window, added above. The portal still labels admit-card download “To Be Announced”.
- **JnU, DU and Agricultural Cluster:** no newly surfaced official evidence in this run resolved the already-recorded eligibility/opening/admit-card conflicts.

## Source links retained for next pass

- DU official admission portal: https://admission.eis.du.ac.bd/
- JnU signed circular: https://jnu.ac.bd/assets/notice/9ea6d52bc7a947d600093ba06052e3cc.pdf
- JnU official admission portal: https://admission.jnu.ac.bd/
- RU official portal: https://admission.ru.ac.bd/index.php
- RU official notice register: https://admission.ru.ac.bd/index.php/student/notices
- RU signed admission notice: https://admstorage.ru.ac.bd/storage/files/u2h3qHRPTL7pvazKJRwKkar3ZiU7J0nF_1794712872.pdf
- RU unit/department conditions: https://admstorage.ru.ac.bd/storage/files/Lu3Ysp3rkZFxOzRhnqrSvx9n1jU6POIH_1795958906.pdf
- RU department seat table: https://admstorage.ru.ac.bd/storage/files/slSZKsZGyDvrrT8FPdmXber43iEcw5bl_1795382747.pdf
- Agricultural Cluster signed guideline: https://acas.edu.bd/api/file/download/notice/c7e7fcdb-24bb-41f6-b460-0f2a8fcb0c3e.pdf
- Agricultural Cluster portal: https://acas.edu.bd/
- BUET official registration portal: https://uga1.buet.ac.bd/ug-admission/register
- MIST official admission portal: https://www.admission.mist.ac.bd/
- SUST official site: https://www.sust.edu/

## Validation and remaining work

- JSON was parsed successfully in-memory before the RU data update; the updated file was serialized as JSON and committed through GitHub Contents API. A full repository schema validator, duplicate checker, source-link checker, test suite and production build were **not run** because this run has no local checkout/runtime for the repository.
- No complete link-health sweep was run. Search/index availability is not treated as a successful HTTP link check.
- No full diff review was possible locally. The only data-file mutation was the three RU additions/update described above; the research ledger is a separate documentation file.
- Batches 1–4 all remain **incomplete**. Every one of the 22 routes still needs a complete lifecycle pass through the latest available official notice, especially result/merit/waiting-list, allocation, migration, and final admission stages.
- No institution is marked “audit complete”; no unsupported “not published” status was added.
- Do not merge, deploy, alter Cloudflare settings, or claim production verification.

# Lab 6 Status and Handoff to Tanakrit

**Prepared:** 29 November 2026 (Asia/Bangkok)  
**Team:** QuickOrder, Section 31  
**Members:** Patiharn Liangkobkit (66070503489) and Tanakrit Sunthonwetchapong (67070503464)  
**Purpose:** Internal status report and action handoff. This is not the final Lab 6 submission or an acceptance sign-off.

## Executive status

Lab 6 is **not ready to submit yet**. The partner's acceptance of QO-F02 and QO-F03 is still pending, but that is not the only open work. The brief requires one self-contained team PDF covering both roles: QuickOrder as the Product Team and QuickOrder as the independent UAT Team for SlopSoftware.

The clearest current blocker on our independent UAT of SlopSoftware is **UAT-01 = BLOCKED**. UAT-02 through UAT-05 are recorded as PASS. We also need to verify both students' actual participation, add the required readable evidence, and complete the separate QuickOrder product-side defect and release evidence before claiming the Lab 6 work is complete.

The submission deadline is **29 November 2026 at 23:59**. Tanakrit's requested partner decision deadline is **18:00 today**. The Lab 6 brief identifies the independent acceptance decision as a Lab 7 baseline dependency, so it should be resolved before submission if possible.

## What Lab 6 requires

The brief assigns points to four outcomes and says both students must participate and review each other's work. See [Lab_6_Sprint_1_UAT.pdf](../../Lab_6_Sprint_1_UAT.pdf), especially Parts Aâ€“D and the submission checklist on pages 3â€“7.

| Part | Points | Required evidence |
|---|---:|---|
| A â€” UAT preparation and handoff | 20 | At least four executable cases covering a normal journey, a business rule/boundary, forbidden role/ownership, and state/history/persistence; requirement/AC links; exact release, deployed URL, safe account labels, setup, and cleanup. |
| B â€” Independent execution | 25 | Run the other team's agreed cases against its recorded deployed release. Record tester, time, version, inputs, actual result, and PASS/FAIL/BLOCKED. Both students participate. Include readable evidence for a normal journey and a negative/access case. |
| C â€” Defect reporting and triage | 20 | Record all findings and give each a traceable disposition. Critical/major defects block acceptance; minor defects must be fixed or explicitly accepted as known limitations. |
| D â€” Resolution and independent retest | 35 | For accepted defects, show regression test RED on the defective version and GREEN after the fix, broader regression, substantive review, passing CI, release/deployment, and independent partner retest. Record the independent decision against the exact release. |

The final decision must be **Accepted**, **Accepted with explicitly documented minor limitations**, or **Not Accepted**. Only the independent UAT Team may make its acceptance decision. A blocked required test is not a pass, and the report must include contributions, AI use, and limitations.

## Current evidence by Lab 6 part

### Part A â€” QuickOrder handoff to SlopSoftware

**Status: needs confirmation/completion. Owner: Tanakrit (Product Team).**

The [Deliverable 1 Markdown](../CPE334_Deliverable_1_QuickOrder.md) contains QuickOrder requirements, acceptance criteria, and engineering test evidence. In the inspected workspace, I did not find a distinct, complete QuickOrder UAT handoff packet under `submission/lab6`. The available [UAT-handoff.md](../../UAT-other-team/UAT-handoff.md) is for the *opposite direction*: it gives QuickOrder cases to execute against SlopSoftware's Omkoi Station.

Before Part A is called complete, add or identify the QuickOrder packet SlopSoftware is using. It must include at least four usable cases with actions and expected results, the QuickOrder Sprint 1 scope and AC links, the tested release/commit and deployed revision/URL, safe account labels, and setup/cleanup steps. Send credentials privately; keep passwords and tokens out of the repository and PDF.

### Part B â€” QuickOrder's independent UAT of SlopSoftware

**Status: partially complete; one required case remains blocked.** The current execution record is in [UAT-handoff.md](../../UAT-other-team/UAT-handoff.md). The tested application was Omkoi Station, release `v2.6.0`, commit `3ac1ed94af1e9a10f04b0b55908eb90926ff2ea1`, Cloud Run revision `omkoi-queue-00006-8z7`. The recorded session was on 27 November 2026 (UTC+7).

| Case | Recorded result | Evidence gap / next action |
|---|---|---|
| UAT-01 â€” normal customer-to-staff journey | **BLOCKED** | An older Hongtae ticket SB-002 was ahead of the test ticket in the FIFO queue. The blocker and screenshot are documented in [UAT-01-blocker-report.md](../../UAT-other-team/UAT-01-blocker-report.md). Arrange a safe empty queue or coordinate with the ticket owner, then rerun the lifecycle. Do not advance another customer's ticket as test cleanup. |
| UAT-02 â€” duplicate, paused-counter, and validation boundaries | **PASS** | Actual results are recorded. No screenshot was captured; add readable evidence if available, including the rejected action and unchanged ticket state. |
| UAT-03 â€” ownership, staff scope, and sign-out isolation | **PASS** | Actual API/UI results are recorded. No screenshot was captured; add readable negative/access evidence showing the rejection and no disclosure or mutation. |
| UAT-04 â€” state transitions and reload persistence | **PASS** | Actual results are recorded. No screenshot was captured. |
| UAT-05 â€” admin pause/resume | **PASS** | Actual results are recorded. No screenshot was captured. |

**Important case-number mismatch:** Tanakrit's note says SlopSoftware should rerun â€œUAT-02 step 4â€ after Fries stock returned to 2. In our local Omkoi Station handoff, UAT-02 step 4 is the invalid two-character cancellation-reason test; it is unrelated to Fries or QuickOrder inventory. This likely refers to SlopSoftware's UAT of QuickOrder, the opposite test direction. Before sending or recording the rerun, confirm the exact case document, case ID, step, tested QuickOrder revision, and expected result with Tanakrit/SlopSoftware. Do not copy the QuickOrder rerun into our Omkoi Station UAT-02 record.

**Participation and AI disclosure:** The existing UAT tables list both students, but they do not distinguish what each student actually performed. The browser testing in this work session was AI-assisted. Before submission, both students must review the results, accurately record their individual contributions, and ensure the required participation is real. Do not claim that both students personally executed every case unless that is true. Include the AI assistance and its limits in the final PDF.

### Part C â€” Findings and triage

**Status: incomplete pending issue evidence and SlopSoftware's written disposition.** The following QuickOrder product-side updates are based on Tanakrit's message, not independently verified from issue/PR/deployment evidence in this workspace.

| Finding / event | Current reportable status | Evidence or action still needed |
|---|---|---|
| QO-B01 / order `QO-EA03A0201C3D1B6BAF440782` | Tanakrit reports the two-Fries order, pending since 28 November at 14:33 (timezone not stated), was cancelled and Fries stock is now 2. The order's creator and why it remained pending are **unverified**. | Check the order/audit log for origin and state history. Until then, report the cause as unknown and do not attribute it to either tester. Record the cancellation and restored stock as team-reported until independently confirmed. |
| QO-F01 | Tanakrit reports the fix is made; deployment and independent retest are still pending. | Record the linked requirement/AC, severity, issue, fix commit/PR, RED/GREEN test output, review, CI, deployed revision, smoke check, and SlopSoftware retest. Do not call it deployed or closed until those are evidenced. |
| QO-F02 and QO-F03 | Tanakrit proposes that SlopSoftware accept these as minor limitations. **Acceptance has not been recorded yet.** | Send the exact limitations and impact to SlopSoftware and capture their explicit written disposition in the triage and acceptance records. |
| UAT-01 shared-queue blocker on Omkoi Station | Recorded as an execution blocker, not a confirmed product defect. | Keep it separate from product defect counts; resolve the precondition and rerun the case. |

The existing [Omkoi blocker report](../../UAT-other-team/UAT-01-blocker-report.md) describes the one confirmed execution blocker. Add a triage row for every incoming QuickOrder finding and every reproducible finding we report against SlopSoftware, even if the disposition is â€œnot a defectâ€ or â€œnone confirmed.â€

### Part D â€” Resolution, retest, and acceptance

**Status: pending on both sides of the team exchange.** These are two different acceptance decisions and must not be combined:

1. **SlopSoftware's independent acceptance of QuickOrder:** after QO-F01 is deployed, they must rerun the relevant QuickOrder case, and explicitly accept or reject QO-F02/F03 as minor limitations. Record the exact QuickOrder release/revision, testers, date/time, actual retest results, conditions, and decision.
2. **QuickOrder's independent acceptance of Omkoi Station:** our team must first rerun blocked UAT-01, then review the completed UAT results and any findings. Record our own evidence-based decision against the exact Omkoi Station release. Do not sign off while a required case remains BLOCKED.

For QO-F01, if it is an accepted Sprint 1 defect, the record needs a meaningful regression test that fails on the defective code and passes after the fix, relevant regression results, reviewed PR/CI evidence, release to `main`, deployed revision, and SlopSoftware's independent retest. If triage ultimately finds no legitimate accepted defect to demonstrate this workflow, follow the brief's separate controlled-exercise process with the instructor/TA; do not invent a defect or break the live release.

## Actions for Tanakrit

1. **Confirm the incoming SlopSoftware UAT packet for QuickOrder.** Send/attach the exact UAT-02 case and step that refers to Fries, the QuickOrder URL, tested release/commit, and revision `quickorder-00003-55s`. The local Omkoi handoff's UAT-02 step 4 is a different test.
2. **Close the QO-B01 record responsibly.** Check audit history for the order's creator and why it stayed PENDING. If unavailable, mark origin/cause unknown; preserve the reported cancellation and stock restoration without assigning blame.
3. **Prepare QO-F01's traceable fix evidence.** Provide issue/AC and severity, regression test command and actual RED/GREEN output, fix commit/PR and review, CI result, main release, deployed revision, smoke check, and partner retest request.
4. **Document QO-F02/F03 as proposed minor limitations until SlopSoftware decides.** Capture their explicit written acceptance or rejection; a request for acceptance is not acceptance.
5. **Request the final QuickOrder UAT decision by 18:00 today** after QO-F01 deployment and retest. Have SlopSoftware name the exact release and list any accepted limitations in the decision.
6. **Send the QuickOrder Part A packet and all test accounts/setup instructions** to SlopSoftware through the agreed private handoff. Keep secrets out of this report and the PDF.

## Actions for Patiharn and both students

- Coordinate a safe rerun of Omkoi Station UAT-01 and collect a readable screenshot of the normal journey.
- Add selected readable evidence for a negative/access case, showing the rejection and that protected data/state was not disclosed or changed.
- Both students review the case results and document their actual contributions and AI use. Correct the execution records if the listed tester names imply participation that did not occur.
- Assemble the final single PDF with a contents table for Parts Aâ€“D, page/evidence references, complete findings and dispositions, version/decision tables, contribution table, AI declaration, and limitations. Do not include credentials.
- Update [the Lab 6 evidence README](./evidence/patiharn/README.md), which still says no partner details or execution are available. It is stale now that the SlopSoftware UAT run is recorded; it should show the current partial status without claiming acceptance.

## Submission readiness checklist

- [ ] QuickOrder Part A handoff packet is complete and available to SlopSoftware.
- [ ] SlopSoftware's QuickOrder cases/revision are confirmed, including the exact Fries-related UAT-02 step.
- [ ] QO-B01 origin is verified or explicitly left unknown; no unsupported tester attribution.
- [ ] QO-F01 fix has red/green, review, CI, deployment, smoke, and independent retest evidence.
- [ ] QO-F02 and QO-F03 have written minor-limitation dispositions from SlopSoftware.
- [ ] Omkoi Station UAT-01 is rerun; UAT-02 through UAT-05 results/evidence are reviewed.
- [ ] Both students' participation, contributions, and AI use are accurately represented.
- [ ] Both acceptance decisions are recorded separately against exact tested releases.
- [ ] One self-contained Lab 6 PDF is assembled and checked before 23:59 on 29 November.

## Source records

- [Lab 6 assignment brief](../../Lab_6_Sprint_1_UAT.pdf)
- [QuickOrder Deliverable 1](../CPE334_Deliverable_1_QuickOrder.md)
- [QuickOrder team's Omkoi Station UAT handoff and execution record](../../UAT-other-team/UAT-handoff.md)
- [UAT-01 blocker report](../../UAT-other-team/UAT-01-blocker-report.md)
- [Lab 6 work allocation](../../docs/labs/lab-06/work-allocation.md)



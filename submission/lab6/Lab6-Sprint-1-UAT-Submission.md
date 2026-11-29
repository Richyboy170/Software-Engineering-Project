# Lab 6 â€” Sprint 1 User Acceptance Testing

> **Submission draft â€” team review and sign-off required.** This document integrates the available QuickOrder and SlopSoftware UAT evidence. Do not submit it as a final acceptance record until the open items in the final checklist are confirmed by both students.

**Team:** QuickOrder, Section 31  
**Members:** Patiharn Liangkobkit (66070503489); Tanakrit Sunthonwetchapong (67070503464)  
**Course:** CPE 344 â€” Software Engineering  
**Prepared:** 29 November 2026 (Asia/Bangkok)

## 1. Purpose and scope

This report records both sides of the Sprint 1 UAT exchange:

1. QuickOrder as the Product Team, independently tested by SlopSoftware.
2. QuickOrder as the UAT Team, independently testing SlopSoftware's Omkoi Station.

The Lab 6 assignment brief is [Lab_6_Sprint_1_UAT.pdf](../../Lab_6_Sprint_1_UAT.pdf). The two UAT decisions below concern different products and must remain separate. The SlopSoftware report is partner evidence; it does not replace QuickOrder's own review and acceptance decision for Omkoi Station.

## 2. Executive status

| Workstream | Evidence-based status | Decision / remaining action |
|---|---|---|
| SlopSoftware's independent UAT of QuickOrder | Partner report records all five UAT cases passing after the QO-F01 fix. | **Accepted with minor limitations** for QO-F02 and QO-F03, against commit `3b53241` / Cloud Run revision `quickorder-00004-tlw`, as recorded in the partner report. Include the report and verify its decision details during team review. |
| QuickOrder's independent UAT of Omkoi Station | UAT-01 rerun and UAT-02 through UAT-05 are recorded as PASS in the available execution records. | **QuickOrder's final independent acceptance decision is pending student review and sign-off.** The run was AI-assisted; record each student's actual contribution accurately. |
| Final Lab 6 package | This Markdown draft and evidence files are present. | Not yet submission-ready: confirm the QuickOrder test packet used by SlopSoftware, reconcile evidence gaps, complete team review/sign-off, and export/check the required single PDF. |

## 3. QuickOrder tested by SlopSoftware

### 3.1 Release and result

The partner's [UAT execution and conclusion report](../../UAT-other-team/Made-by-SlopSoftware/UAT-execution-conclusion-strategy.pdf) records the retest on QuickOrder commit `3b53241`, after PR #27, on Cloud Run revision `quickorder-00004-tlw`. The report records UAT-01 through UAT-05 as PASS and concludes **Accepted with minor limitations**.

The report identifies QO-F01 as fixed in PR #27 and records QO-F02 and QO-F03 as accepted minor limitations. It also records that the previously blocked fries-stock check was rerun after inventory was restored. Retain the partner report as the source of its exact case results, screenshots, impact descriptions, and acceptance wording.

### 3.2 Incoming findings and disposition

| Finding | Current disposition | Evidence / qualification |
|---|---|---|
| QO-B01 â€” order left PENDING and fries stock depleted | Resolved for retest; fries stock was reported restored to 2 and the affected order cancelled. | Tanakrit's message and the partner report describe the recovery. The order's creator and why it remained PENDING are not established in the records reviewed here; report the cause as unknown unless audit evidence confirms it. Do not attribute it to either tester without evidence. |
| QO-F01 â€” production demo quick-fill behavior | Fixed in PR #27; partner report records successful retesting on `3b53241` / `quickorder-00004-tlw`. | Keep the PR, regression test, CI, deployment, and retest evidence traceable in the partner report. |
| QO-F02 â€” responsive layout overflow | Accepted by SlopSoftware as a minor limitation. | Keep the partner's written disposition and impact description attached or referenced. |
| QO-F03 â€” queue-card text clipping | Accepted by SlopSoftware as a minor limitation. | Keep the partner's written disposition and impact description attached or referenced. |

**QuickOrder product-side decision:** Accepted with the explicitly documented QO-F02 and QO-F03 minor limitations, as stated in SlopSoftware's report. This is SlopSoftware's decision on the tested QuickOrder release, not QuickOrder's acceptance decision for Omkoi Station.

## 4. QuickOrder's independent UAT of Omkoi Station

### 4.1 Test basis

The test plan and original execution records are in [QuickOrder's UAT handoff](../../UAT-other-team/Made-by-QuickOrder/UAT-handoff.md). The tested application was Omkoi Station at `https://omkoi-queue-tdt4pxa64a-as.a.run.app`, release `v2.6.0`, commit `3ac1ed94af1e9a10f04b0b55908eb90926ff2ea1`, Cloud Run revision `omkoi-queue-00006-8z7`. The handoff records `/api/health` and `/api/ready` as healthy and database-connected.

The previous UAT-01 attempt was blocked by a pre-existing shared-queue ticket. The [29 November UAT-01 rerun report](../../UAT-other-team/Made-by-QuickOrder/UAT-01-rerun-2026-11-29.md) records the queue precondition corrected and the rerun passing. It also records a controlled FIFO and customer-visibility probe passing. No new code defect was confirmed in those checks.

### 4.2 Case results

| Case | Scenario | Recorded outcome | Evidence and review status |
|---|---|---|---|
| UAT-01 | Normal customer-to-staff journey | **PASS** on 29 Nov rerun. Ticket SB-005 completed through WAITING â†’ CALLED â†’ SERVING â†’ COMPLETED and remained completed after customer sign-in and reload. | Rerun report and screenshots available. Earlier shared-data blocker retained as historical evidence; it was not confirmed as a code defect. |
| UAT-02 | Duplicate ticket, paused counter, validation boundaries | **PASS** in the 27 Nov execution record. Duplicate and paused-counter joins were rejected; invalid short cancellation reason was rejected; the test ticket was cleaned up. | The handoff says no screenshots were captured. Add evidence if available, or explicitly record the evidence limitation. |
| UAT-03 | Cross-customer ownership, staff scope, sign-out isolation | **PASS** in the 27 Nov execution record. Unauthorized customer and unassigned-staff actions were rejected; sign-out invalidated the session. | The 29 Nov rerun report also includes a customer API request rejected with 403. Review the older case's exact evidence before sign-off. |
| UAT-04 | Invalid state transitions and persistence across reload | **PASS** in the 27 Nov execution record. Invalid transitions were rejected; valid no-show transition and reload persistence were observed. | The handoff says no screenshots were captured. Add evidence if available, or explicitly record the evidence limitation. |
| UAT-05 | Admin pause/resume and customer queue behavior | **PASS** in the 27 Nov execution record. Customer admin calls were rejected; admin resumed the counter, customer joined, and the counter was paused and test ticket cleaned up. | The handoff says no screenshots were captured. Add evidence if available, or explicitly record the evidence limitation. |

### 4.3 Blocker and exploratory findings

| Item | Classification | Disposition |
|---|---|---|
| Earlier UAT-01 ticket ahead of the test ticket | Shared test-data precondition / execution blocker | Resolved before the 29 Nov rerun. The rerun passed. The available evidence does not establish a code defect. |
| FIFO ordering and customer ticket visibility probe | Exploratory check | Passed for the controlled tickets SB-006 and SB-007, as recorded in the rerun report. |
| New reproducible Omkoi Station defect in the 29 Nov rerun | Product finding | None confirmed in the checks recorded in the rerun report. This is limited to those checks and is not a claim that the application is defect-free. |

### 4.4 QuickOrder's independent decision â€” pending

The case records show PASS outcomes, but the final acceptance decision belongs to QuickOrder as the independent UAT Team. Both students must review the execution evidence and record their actual participation before selecting one of the Lab 6 decisions:

- Accepted
- Accepted with explicitly documented minor limitations
- Not Accepted

**Current decision:** Pending review and written student sign-off. Do not convert the case PASS results into a final acceptance decision without that review.

## 5. Preparation and handoff evidence

QuickOrder's Omkoi Station [UAT handoff](../../UAT-other-team/Made-by-QuickOrder/UAT-handoff.md) contains five executable cases, scope and requirement links, release metadata, safe account labels, execution order, setup/reset guidance, expected results, and execution records.

The handoff checklist prepared for the team also notes that the QuickOrder-specific test packet SlopSoftware used should be identified and included in the final evidence package. The Omkoi Station handoff tests SlopSoftware's application; it is not the QuickOrder test packet. Before submission, attach or identify the exact QuickOrder cases/revision that SlopSoftware executed so the two directions of the exchange are traceable.

Passwords and session tokens are intentionally omitted. Test credentials were shared privately and must remain out of this report and repository.

## 6. Participation, review, and AI-use disclosure

The available execution tables list both team members, but the records reviewed do not establish which student personally performed each action. The 29 November UAT-01 browser run was AI-assisted. The rerun report says the students must review the results and make their own acceptance decision.

| Team member | Contribution to confirm before submission |
|---|---|
| Patiharn Liangkobkit (66070503489) | Confirm which preparation, execution, evidence review, defect analysis, and report work Patiharn personally completed. The 29 Nov browser run was performed with AI assistance at Patiharn's request. |
| Tanakrit Sunthonwetchapong (67070503464) | Confirm which preparation, execution, evidence review, defect analysis, and report work Tanakrit personally completed; review the partner report and this submission draft. |

**AI-use statement:** An AI assistant helped with browser-based execution documentation, organizing observations, and drafting this report. The assistant's observations are evidence inputs, not student sign-off. Patiharn and Tanakrit must independently review the source records, confirm actual participation, correct inaccuracies, and make the final acceptance decisions.

## 7. Limitations

- The 29 Nov Omkoi Station UAT-01 rerun used sequential sign-in/sign-out in one browser profile; simultaneous cross-role session behavior was not tested in that rerun.
- The rerun observed UI state and selected API behavior; it did not independently capture every underlying HTTP response or database audit event.
- The original UAT-02, UAT-04, and UAT-05 records state that screenshots were not captured. Preserve this limitation unless additional evidence is found.
- The cause and creator of the QO-B01 pending order remain unverified in the records assembled here.
- The partner's acceptance is specific to QuickOrder commit `3b53241` and revision `quickorder-00004-tlw`; it does not certify other releases or branches.

## 8. Evidence index

- [Lab 6 assignment brief](../../Lab_6_Sprint_1_UAT.pdf)
- [SlopSoftware independent UAT conclusion and fix strategy](../../UAT-other-team/Made-by-SlopSoftware/UAT-execution-conclusion-strategy.pdf)
- [QuickOrder UAT handoff and execution records for Omkoi Station](../../UAT-other-team/Made-by-QuickOrder/UAT-handoff.md)
- [Omkoi Station UAT-01 rerun and exploratory report](../../UAT-other-team/Made-by-QuickOrder/UAT-01-rerun-2026-11-29.md)
- [Omkoi Station UAT-01 blocker report](../../UAT-other-team/Made-by-QuickOrder/UAT-01-blocker-report.md)
- [UAT-01 screenshot â€” Boom's completed ticket](../../UAT-other-team/Made-by-QuickOrder/UAT-01-rerun-2026-11-29-Boom-completed.jpg)
- [UAT-01 screenshot â€” Hongtae's completed ticket](../../UAT-other-team/Made-by-QuickOrder/UAT-01-rerun-2026-11-29-Hongtae-completed.jpg)
- [UAT-01 screenshot â€” customer API forbidden response](../../UAT-other-team/Made-by-QuickOrder/UAT-01-rerun-2026-11-29-customer-api-forbidden.jpg)

## 9. Final submission checklist

- [ ] Tanakrit and Patiharn reviewed this report against the assignment brief and source evidence.
- [ ] The exact QuickOrder test packet and release tested by SlopSoftware are attached or identified.
- [ ] QO-B01 cause is supported by audit evidence or remains explicitly recorded as unknown.
- [ ] QO-F01 fix, regression test, CI, deployment, and partner retest are traceable to the partner report.
- [ ] QO-F02 and QO-F03 written minor-limitation dispositions are included from the partner report.
- [ ] UAT-02, UAT-04, and UAT-05 evidence gaps are addressed or explicitly disclosed.
- [ ] Both students' individual contributions are accurately recorded; no unverified participation is claimed.
- [ ] QuickOrder's independent acceptance decision for Omkoi Station is completed and signed by the UAT Team.
- [ ] The final single PDF is exported, checked for readable evidence and working references, and contains no credentials or tokens.

**Submission status:** Draft pending the checklist above. This file is the editable source; it is not yet the final exported PDF.


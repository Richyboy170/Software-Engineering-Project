# Lab 7 Sprint 1 Maintenance — Preparation Draft

> **Status: preparation only — not an approved change request or final submission.**
> No Lab 7 implementation has started. The Lab 6 independent acceptance decision is
> still pending, and the proposed change below needs a product-owner/team decision
> and recorded TA approval before implementation.

**Prepared:** 29 November 2026, 07:19 Asia/Bangkok  
**Team:** Patiharn Liangkobkit (`66070503489`) and Tanakrit Sunthonwetchapong (`67070503464`)  
**Course brief:** [Lab 7 Sprint 1 Maintenance](../../Lab_7_Sprint_1_Maintenance.pdf)  
**Project:** [QuickOrder repository](https://github.com/Richyboy170/Software-Engineering-Project)

## 1. Current decision and gates

Lab 7 asks for a bounded change to a behavior/business rule that was already
implemented in Sprint 1. It requires the accepted Lab 6 Sprint 1 release as the
reference, an approved change request, updated requirements and tests before code,
and evidence of a regression-safe release. A Sprint 2/3 feature or a corrective
bug fix by itself does not meet that change-request requirement.

| Gate | Current evidence | Status |
|---|---|---|
| Lab 6 accepted Sprint 1 reference | UAT baseline is tag `sprint1-uat-baseline`, commit `12c18be` (`12c18be5fa0571abf374f0b447baa49117826513`), Cloud Run revision `quickorder-00003-55s`. The release is recorded in [QO-F01 issue #26](https://github.com/Richyboy170/Software-Engineering-Project/issues/26), but SlopSoftware's final independent decision is not recorded. | **Pending** |
| QO-F01 correction and independent retest | Fix was merged in [PR #27](https://github.com/Richyboy170/Software-Engineering-Project/pull/27) as main commit `3b53241` on 28 Nov. The [deploy workflow run](https://github.com/Richyboy170/Software-Engineering-Project/actions/runs/46195201727) succeeded for `main` and the QuickOrder demo URL. SlopSoftware's independent retest on that corrected deployment is still pending. | **Retest pending** |
| QO-F02/F03 minor-limitations decision | The handoff requests explicit written acceptance/rejection from SlopSoftware. The only comment currently on [Lab 6 issue #23](https://github.com/Richyboy170/Software-Engineering-Project/issues/23) is our handoff comment; it has no partner response. | **Pending** |
| Fries UAT rerun and QO-B01 origin | Issue #23 records the UAT-02 case-ID mismatch and asks for the correct QuickOrder test case and audit history. The cancelled-order creator/cause and matching rerun result are not evidenced there yet. | **Pending** |
| Lab 7 change request / TA approval | No approved Lab 7 change request or TA approval is in the project records reviewed. | **Not started** |

The accepted Lab 6 release and the current deployed code are different snapshots.
GitHub `main` now points to `3b53241` and contains later-sprint work plus the QO-F01
fix; do not describe it as the accepted Sprint 1 baseline. The deployment workflow
confirms the commit and target service URL, but this review did not obtain the new
Cloud Run revision identifier. Record that identifier before the final readiness
decision.

The repository's Lab 6 notes also state that independent partner UAT is a firm Lab 7
baseline dependency: [Lab 6 blackboard](../../docs/labs/lab-06/blackboard.md) and
[Lab 6 work allocation](../../docs/labs/lab-06/work-allocation.md).

## 2. Part A — proposed change impact and updated contract

### Candidate for team/TA discussion — not approved

**Source behavior:** Sprint 1 `BR-05` allows a customer to cancel an owned order
whenever its status is `PENDING`. Cancellation restores stock. Both the in-memory
store and Prisma adapter enforce the pending-status check; the order already has a
server-created `createdAt` timestamp. See [Sprint 1 feature contract](../../docs/sprints/sprint-1/feature-spec.md),
[order route](../../server/src/routes/order.routes.ts), [in-memory store](../../server/src/store.ts),
[Prisma adapter](../../server/src/persistence/prisma.adapter.ts), and
[Prisma schema](../../server/prisma/schema.prisma).

**Proposed change:** let a customer cancel their own `PENDING` order only until five
minutes after the server-recorded `createdAt`, inclusive. After that deadline, reject
the request with HTTP 400 and code `CANCELLATION_WINDOW_EXPIRED`; leave status and
stock unchanged. Keep ownership checks, customer-only authorization, status
progression, and one-time stock restoration unchanged.

**Reason to validate with the product owner:** if staff have not yet moved a delayed
order out of `PENDING`, a late stock restoration could make an item available again
after the kitchen has already started handling it. The five-minute value and this
operational rationale are a proposal only; neither appears in the current
requirements or partner feedback. The team should reject or revise this candidate if
the product owner/TA does not agree that it is a real requirement change.

**Scope boundaries:** customer cancellation only; no staff cancellation, no
cancellation from `PREPARING`/`READY`/`COMPLETED`, no payment/refund behavior, no
changes to inventory arithmetic or order lifecycle, and no Sprint 2 feature work
such as `F-07` or `F-09`. Because `createdAt` already exists, a database migration is
not expected; verify this against the approved final design.

### Draft acceptance criteria (to replace or approve)

| Draft ID | Given / when | Expected result |
|---|---|---|
| `AC-L7-CANCEL-01` | The authenticated owner cancels their `PENDING` order before the five-minute deadline, including exactly at the deadline. | HTTP 200, status `CANCELLED`, and reserved stock restored once. |
| `AC-L7-CANCEL-02` | The authenticated owner cancels their `PENDING` order after the five-minute deadline. | HTTP 400 `CANCELLATION_WINDOW_EXPIRED`; order remains `PENDING`; stock is unchanged. |
| `AC-L7-CANCEL-03` | The owner attempts cancellation after the order leaves `PENDING`. | Existing HTTP 400 `INVALID_TRANSITION`; no stock change. |
| `AC-L7-CANCEL-04` | A different customer attempts cancellation, before or after the deadline. | Existing HTTP 403 `FORBIDDEN`; no order details or stock changes are exposed. |

The boundary is deliberately written as inclusive (`now <= createdAt + 5 minutes`).
Confirm that product policy before freezing the contract. The server, not a client
timestamp, must decide whether the deadline has passed.

### Impact trace (draft)

| Requirement / artifact | Expected impact | Required action if approved |
|---|---|---|
| `FR-07`, `BR-05`, `AC-ORD-05`, `AC-ORD-06` in [feature contract](../../docs/sprints/sprint-1/feature-spec.md) | Cancellation gains a time boundary in addition to the existing pending-status boundary. | Revise BR-05 and ACs; retain the existing pending-only rule as one independent guard. |
| `TEST-ORD-05`, `TEST-ORD-06` in [Sprint 1 STS](../../docs/sprints/sprint-1/sts.md) | Existing success/status tests remain, but do not test elapsed time. | Add distinct `L7-TEST-CANCEL-*` IDs for before-deadline, exact-boundary, after-deadline, ownership, status, and stock invariants. |
| `POST /api/orders/:id/cancel` in [order route](../../server/src/routes/order.routes.ts) | HTTP error code/message must be made part of the API contract. | Document `CANCELLATION_WINDOW_EXPIRED`; preserve customer-role middleware and response envelope. |
| `cancelOrder` in [in-memory store](../../server/src/store.ts) and [Prisma adapter](../../server/src/persistence/prisma.adapter.ts) | Both adapters must apply the same cutoff; Prisma must retain transactional status/stock behavior. | Test both adapters and the concurrent status/cancellation guard; use server-controlled time. |
| [My Orders UI](../../client/src/pages/MyOrders.tsx) | It currently shows a cancel button for any `PENDING` order. | Decide whether expired orders hide/disable the button or show an explanatory API error; do not rely on the UI for enforcement. |
| `Order.createdAt` in [Prisma schema](../../server/prisma/schema.prisma) | Timestamp already exists in the data model. | Confirm seeded/legacy rows have valid timestamps; document why no migration is needed. |
| F-04 / BR-04 ownership and F-06 / BR-06 staff lifecycle | Unchanged behavior that must remain protected. | Keep cross-customer cancellation forbidden and staff status progression unaffected. |

### Required approval record

Before implementation, attach an approved GitHub Issue/change request and fill in:

| Field | Value |
|---|---|
| Change request / Issue | **Pending** |
| Product owner and reason confirmed | **Pending** |
| Original Sprint 1 requirement and current rule | `FR-07` / `BR-05`: owned orders may be cancelled while `PENDING`. |
| Proposed rule and acceptance criteria | Candidate above; **not approved**. |
| TA approver / approval date / approval evidence | **Pending** |
| Contract/STS reviewer and review date | **Pending** |
| Accepted Lab 6 release and current pre-change commit/revision | Lab 6 reference recorded above; current upstream `main` commit is `3b53241`; current deployed revision ID **pending**. |

## 3. Part B — implementation and safe-delivery plan

Do not begin this sequence until Lab 6 acceptance and the change approval gates are
complete.

1. **Freeze provenance:** record accepted Sprint 1 tag/commit/revision, actual current
   pre-change `main` SHA, current deployed Cloud Run revision, and intervening
   Sprint 2/3 changes. Create a narrowly scoped issue-linked branch.
2. **Contract before code:** update the approved requirement, feature contract,
   impact trace, API error behavior, and STS. Have the teammate review the contract
   before implementation.
3. **RED evidence:** add the approved boundary test first. On the actual pre-change
   code, an owned `PENDING` order older than five minutes should be incorrectly
   accepted by the old implementation, causing the new assertion to fail for the
   missing time rule. Preserve the command, output, SHA, and test setup; do not count
   a compile/fixture failure as RED evidence.
4. **GREEN and regression:** implement the bounded rule in both persistence adapters;
   prove the new test passes. Retain coverage for cancellation within the window,
   non-pending rejection, owner-only access, stock restoration exactly once, order
   placement, and staff status progression. Record exact test command, versions,
   pass/fail/skipped counts, and commit.
5. **Review and delivery:** link issue → contract/test/code commits → substantive
   teammate PR review → CI checks → staging integration → reviewed `main` release →
   GCP deployment. Separate this maintenance change from later-sprint work.
6. **Post-deploy checks:** test cancellation just inside and outside the deadline on
   the deployed release; verify a rejected cancellation leaves stock/status
   unchanged; smoke-check unaffected customer order/history and staff queue paths.
   Record the deployed commit, Cloud Run revision, URLs, tester identities, time, and
   evidence. Use synthetic accounts/data and keep passwords/secrets out of this file.

**Evidence slots:** issue `Pending`; contract review `Pending`; RED commit/output
`Pending`; GREEN commit/output `Pending`; PR/review `Pending`; CI run `Pending`;
staging result `Pending`; main release `Pending`; deployment/revision `Pending`;
post-deploy smoke result `Pending`.

## 4. Part C — repository metrics snapshot

**Scope:** `Richyboy170/Software-Engineering-Project`. **Window:** GitHub calendar
dates 1–29 November 2026 inclusive, using GitHub's displayed UTC timestamps.
**Snapshot time:** 29 November 2026, 07:19 Asia/Bangkok. Counts below are observed
from GitHub Issues, Pull Requests, and Actions records; the local `gh auth status`
was previously reported invalid, so these are GitHub-page/API snapshots, not output
from a successful local `gh` command. Re-run the commands below under the team's
authenticated `gh` account for the final evidence capture.

### Metric 1 — merged pull requests

**Value: 16 merged PRs.** The merge time below is GitHub's `closed_at` timestamp for
each PR returned by the `is:merged` search, in UTC.

| PR | Title | Merged (UTC) |
|---|---|---|
| [#5](https://github.com/Richyboy170/Software-Engineering-Project/pull/5) | feat: Persist QuickOrder state with Prisma | 2026-11-14 13:15:57 |
| [#6](https://github.com/Richyboy170/Software-Engineering-Project/pull/6) | docs: add Project Deliverable 1 report for review | 2026-11-19 17:32:42 |
| [#7](https://github.com/Richyboy170/Software-Engineering-Project/pull/7) | docs: add independent Lab 5 work allocation | 2026-11-16 07:39:07 |
| [#8](https://github.com/Richyboy170/Software-Engineering-Project/pull/8) | docs: Deliverable 1 report fixes (stacked on #6) | 2026-11-16 07:44:15 |
| [#9](https://github.com/Richyboy170/Software-Engineering-Project/pull/9) | feat: prepare Lab 5 CI and release pipeline | 2026-11-16 10:50:21 |
| [#11](https://github.com/Richyboy170/Software-Engineering-Project/pull/11) | chore(lab5): align deploy.sh/teardown.sh with QuickOrder names | 2026-11-19 14:20:13 |
| [#12](https://github.com/Richyboy170/Software-Engineering-Project/pull/12) | chore(lab5): config hygiene — .gitignore, env-driven demo password, accurate env table | 2026-11-20 12:26:31 |
| [#13](https://github.com/Richyboy170/Software-Engineering-Project/pull/13) | fix(lab5): smoke test checks /api/menu with QuickOrder response envelope | 2026-11-20 22:45:46 |
| [#16](https://github.com/Richyboy170/Software-Engineering-Project/pull/16) | docs(lab5): record actual GCP resources and first deployment | 2026-11-20 22:46:05 |
| [#18](https://github.com/Richyboy170/Software-Engineering-Project/pull/18) | release(lab5): Sprint 1 staging to main | 2026-11-21 08:02:27 |
| [#19](https://github.com/Richyboy170/Software-Engineering-Project/pull/19) | docs(lab5): finalize Patiharn evidence and assembly sources | 2026-11-21 09:44:50 |
| [#20](https://github.com/Richyboy170/Software-Engineering-Project/pull/20) | docs(lab5): improve Patiharn PDF layout | 2026-11-25 07:32:51 |
| [#21](https://github.com/Richyboy170/Software-Engineering-Project/pull/21) | docs: confirm Lab 6 and Deliverable 2 work allocation | 2026-11-27 08:56:33 |
| [#24](https://github.com/Richyboy170/Software-Engineering-Project/pull/24) | feat(d2): add Patiharn receipt and Sprint 3 hardening work | 2026-11-26 17:07:23 |
| [#25](https://github.com/Richyboy170/Software-Engineering-Project/pull/25) | docs(lab6): add Sprint 1 UAT cases and handoff for baseline 12c18be | 2026-11-26 23:31:42 |
| [#27](https://github.com/Richyboy170/Software-Engineering-Project/pull/27) | fix(client): hide demo quick-fill outside development builds (#26) | 2026-11-28 22:09:15 |

### Metric 2 — closed issues

**Value: 3 issues closed in the window.** The list is included so the count can be
reconciled without opening a separate export.

| Issue | Title | Closed (UTC) | State at snapshot |
|---|---|---|---|
| [#14](https://github.com/Richyboy170/Software-Engineering-Project/issues/14) | Lab 5: GCP project, budget and IAM (Episode 1) | 2026-11-20 19:04:26 | Closed |
| [#15](https://github.com/Richyboy170/Software-Engineering-Project/issues/15) | Lab 5: First Cloud Run deployment and persistence check (Episode 5, C-04, C-05 restart) | 2026-11-21 08:10:27 | Closed |
| [#26](https://github.com/Richyboy170/Software-Engineering-Project/issues/26) | [UAT] QO-F01 Demo quick-fill buttons fail with 401 on production login | 2026-11-28 22:09:17 | Closed; fix merged in PR #27; partner retest pending |

### Metric 3 — CI workflow runs

**Value: 44 `CI & Docker Build` runs: 39 completed successfully, 3 failed, and 2
cancelled.** The workflow page contains all 44 runs across its two pages. Failed run
numbers: **#21, #26, #32**. Cancelled run numbers: **#34, #38**. The canceled and
failed runs are retained in the denominator; none were silently removed from the
snapshot.

Evidence: [CI & Docker Build workflow runs](https://github.com/Richyboy170/Software-Engineering-Project/actions/workflows/ci-docker.yml).

### Metric 4 — automated test result

**Latest inspected test-bearing CI run in the window:** [run #44](https://github.com/Richyboy170/Software-Engineering-Project/actions/runs/46187695759),
created 28 November 2026 20:41 UTC, on PR commit `9284d3d` (QO-F01 fix branch).
The backend Vitest summary reports **5/5 test files passed and 32/32 tests passed**.
Workflow step: `Install & Test Backend`; command: `npm test` from `server/` (`vitest
run`). The workflow run also completed its frontend build and production Docker build
successfully. This CI result is not SlopSoftware's independent UAT retest.

### Metric 5 — UAT defect and acceptance status

| Record | Status at snapshot | Evidence / limitation |
|---|---|---|
| QO-F01 / issue #26 | Product fix accepted and issue closed; PR #27 merged as main commit `3b53241`; deploy workflow run #3 succeeded. | Partner independent retest on the corrected deployment is still required. The original report tested tag `sprint1-uat-baseline`, commit `12c18be`, revision `quickorder-00003-55s`. |
| QO-F02 / QO-F03 | Written minor-limitation acceptance/rejection pending. | No partner response is present on [issue #23](https://github.com/Richyboy170/Software-Engineering-Project/issues/23) as of this snapshot. |
| QO-B01 | Cancellation/stock correction was team-reported; origin/cause remains unverified in the handoff record. | Do not attribute the order to either tester without audit evidence. The correct Fries rerun case and evidence link are also pending. |
| Lab 6 independent decision | Pending. | Issue #23 contains our action handoff, but no final partner decision. Do not count this as accepted UAT. |

### Metric interpretation (under 100 words)

The window shows 16 merged PRs and 3 closed issues. CI recorded 44 runs, including 3
failures and 2 cancellations; the latest inspected run passed 32 backend tests across
5 files, but that result does not establish independent UAT acceptance. QO-F01 is
fixed in `main`, while partner retest and written QO-F02/F03 dispositions remain
open. **Action:** after SlopSoftware records its final decision, capture the exact
deployed revision and retest evidence, then rerun this metric snapshot with
authenticated `gh` output before final submission.

### Reproducible GitHub CLI commands for final evidence capture

These commands were **not successfully run locally** because the local `gh` token
was previously reported invalid. Re-run them when `gh auth status` succeeds; save
their dated output or JSON export in the PDF evidence appendix.

```powershell
gh auth status
gh pr list -R Richyboy170/Software-Engineering-Project --state merged --search "merged:2026-11-01..2026-11-29" --json number,title,closedAt,url
gh issue list -R Richyboy170/Software-Engineering-Project --state closed --search "closed:2026-11-01..2026-11-29" --json number,title,closedAt,url
gh run list -R Richyboy170/Software-Engineering-Project --workflow ci-docker.yml --limit 100 --json databaseId,number,headSha,status,conclusion,createdAt,url
gh run view 46187695759 -R Richyboy170/Software-Engineering-Project --log
```

## 5. Part D — preliminary release-readiness review

### Decision

**NOT READY for Lab 7 implementation/sign-off yet.** This is a gate decision, not a
claim that the application is unusable: the accepted Lab 6 baseline has not been
independently accepted in the evidence reviewed, QO-F01 partner retest is pending,
QO-F02/F03 dispositions are pending, and no changed requirement has TA approval.

### Maintained Sprint 1 scope snapshot

| Check | Current evidence | Readiness |
|---|---|---|
| Accepted Sprint 1 baseline | `sprint1-uat-baseline` / `12c18be` / `quickorder-00003-55s` is identified, but acceptance is pending. | Blocked |
| Current release identity | `main` commit `3b53241`; deploy workflow run #3 succeeded to the QuickOrder demo URL. Exact Cloud Run revision ID not recorded here. | Incomplete evidence |
| UAT defects | QO-F01 fix merged; independent retest pending. QO-F02/F03 pending written disposition. QO-B01 audit origin and correct retest linkage pending. | Open evidence/actions |
| Automated verification | CI run #44: 5 test files and 32 tests passed; CI summary indicates frontend build and Docker build succeeded. | Pass for that commit/run only |
| Deployment smoke | Deploy workflow run #3 succeeded. Record direct deployed revision and customer/staff path checks for final evidence. | Partial |
| Secrets/configuration | No credentials or secrets are included in this prep file. Confirm deployment config and private test-account handling in final review. | Recheck at release |

### Technical-debt / unresolved-evidence register

| Item | Impact | Priority | Action / owner |
|---|---|---|---|
| QO-F01 product fix has no recorded partner retest on the corrected revision. | Independent acceptance cannot be inferred from CI or the product-team fix. | High, Lab 6 gate | SlopSoftware retest; Tanakrit records evidence. |
| QO-F02/F03 written minor-limitations decisions are absent. | Final Lab 6 acceptance conditions are unknown. | High, Lab 6 gate | SlopSoftware records explicit decisions; Tanakrit updates issue #23. |
| QO-B01 audit creator/cause and Fries rerun case link are unverified. | Tester attribution and UAT case outcome would be unsupported. | High, evidence quality | Tanakrit checks audit history and supplies the correct QuickOrder case; preserve unknown if logs cannot prove it. |
| Exact Cloud Run revision for the latest deployment is not recorded in this packet. | The deployed version cannot be reconciled precisely to UAT evidence. | Medium | Record revision ID and timestamp from Cloud Run/deploy evidence. |
| Proposed five-minute cancellation rule has no stakeholder or TA approval. | Implementing it could change product policy without authorization. | Blocking | Confirm rationale/value and record approval before editing contracts or code. |

### Retrospective — complete after the approved change

- **What helped:** `[Record one specific process/tool/evidence practice and its effect.]`
- **What hurt:** `[Record one observed delay, defect, or coordination problem; cite evidence.]`
- **What changes next time:** `[Record one concrete action, owner, and checkpoint.]`

## 6. Suggested two-person work split

Both team members should make a visible contribution and review the other person's
work, as required by the Lab 7 brief.

| Person | Suggested responsibility | Evidence to keep |
|---|---|---|
| Patiharn Liangkobkit | Maintain the change-impact trace and metric snapshot; add/review the new boundary tests after approval; compile independent post-deploy checks and readiness evidence. | Authored test/contract changes, dated commands/results, UAT record, PDF assembly history. |
| Tanakrit Sunthonwetchapong | Confirm the accepted/pre-change release identities; obtain product/TA approval; implement the bounded server rule after red evidence; provide PR, CI, deployment and revision evidence. | Approved Issue, implementation commits, substantive review/CI links, deployment/revision record. |
| Both | Review the final contract, agree the acceptance criteria and release decision, and write separate retrospective/contribution evidence. | Review comments/approval and individual contribution notes. |

## 7. Immediate next actions

1. Tanakrit obtains SlopSoftware's final Lab 6 decision, the QO-F01 retest result,
   explicit QO-F02/F03 decisions, QO-B01 audit evidence, and the correct Fries rerun
   case/result; update [issue #23](https://github.com/Richyboy170/Software-Engineering-Project/issues/23).
2. The team obtains a real Sprint 1 business-rule change request and TA approval.
   The cancellation-window option above is only a discussion draft.
3. Record both version identities in the handoff: accepted Sprint 1 baseline and
   actual pre-change `main`/deployed revision. Do not use current `main` as the
   accepted Lab 6 baseline.
4. Re-run the five metrics with authenticated `gh`, add a dated evidence snapshot,
   then carry this draft forward into the final one-PDF Lab 7 submission.

---

**Preparation limitation:** this file is a working plan and evidence snapshot. It
does not claim Lab 6 acceptance, TA approval, a completed Lab 7 change, production
readiness, or final-submission status.


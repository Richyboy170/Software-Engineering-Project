# QuickOrder Final Delivery — Independent UAT Handoff

**Status:** Ready to send to SlopSoftware for UAT review/scheduling. Before executing data-changing cases, confirm the tester accounts, controlled test-data plan, and UAT window.  
**Product:** QuickOrder (`Richyboy170/Software-Engineering-Project`)  
**UAT team:** SlopSoftware, Omkoi Station team  
**Prepared:** 11 December 2026 (UTC+7)  
**Scope:** Final Delivery V1, Sprint 1 regression plus completed Sprint 2/3 and approved defect fixes.

## 1. Release gate — v1.0.0 frozen and deployed

**Status:** Ready to send to SlopSoftware for independent UAT. The release is frozen; do not push to `main` unless UAT finds a critical defect. If a critical fix is needed, cut `v1.0.1` and rerun release evidence. Fix cutoff: Saturday, 12 December 2026, 12:00 (Asia/Bangkok).

Release PR [#41](https://github.com/Richyboy170/Software-Engineering-Project/pull/41) is merged. Tanakrit reports `v1.0.0` on `main` at commit `9500a61b2ff2958a67a5fd63ecfd227ba4a15888`, with latest live Cloud Run revision `quickorder-00008-86g` using the same image as `quickorder-00007-jpn`. The [Deploy demo workflow run #6](https://github.com/Richyboy170/Software-Engineering-Project/actions/runs/48780477485) succeeded.

Tanakrit's pre-UAT release evidence (team-produced; **not a substitute for SlopSoftware's independent UAT**) is:
- CI: 60 tests passed; deployment smoke test passed.
- On `quickorder-00007-jpn`: 30/30 post-deploy checks passed for 401/403 access control, cross-user restrictions, business rules, F-07 menu management, and F-10 reports.
- On `quickorder-00008-86g` (same image): NFR-06 persistence passed after redeployment; order `QO-2169A7808597E5A390DFF42C` was retrieved.
- NFR-03 performance: menu median 1.62 ms / p95 4.87 ms; order median 1.90 ms / p95 5.29 ms; target <= 200 ms.

The release note provided an abbreviated image digest `sha256:4aef5189...c9a9c9`; the complete digest was not included. Use the full commit SHA, release tag, and current revision below as the handoff identifiers.

Public checks on 11 December 2026 (UTC+7) found `/api/health` HTTP 200, `/api/ready` HTTP 200 with the database connected, and anonymous `GET /api/reports/sales?from=2026-12-11&to=2026-12-11` returning HTTP 401 `UNAUTHORIZED` as expected. The login page displayed `QuickOrder v1.0 Final Release`. The public health payload does not expose the revision; the live revision below is reported by Tanakrit.

| Field | Release details |
|---|---|
| Release tag | `v1.0.0` |
| Full commit SHA | `9500a61b2ff2958a67a5fd63ecfd227ba4a15888` |
| Deploy workflow | Deploy demo run #6 — Success |
| Cloud Run service URL | `https://quickorder-fzeemousqa-as.a.run.app` |
| Current live Cloud Run revision | `quickorder-00008-86g` (reported by Tanakrit; same image as `quickorder-00007-jpn`) |
| Image digest | `sha256:4aef5189...c9a9c9` (abbreviated in the release note) |
| UAT window / UTC+7 | Coordinate with SlopSoftware |
| Tester names / IDs | SlopSoftware to enter actual testers |

**Sales-report baseline:** At handoff, today's Bangkok report contains one already-completed QuickOrder evidence order totaling **THB 149**. It is not a SlopSoftware test order. Ask testers to record the baseline at UAT start and account for this existing order when comparing F-10 totals.

**Before execution:** At kickoff, record tester, timestamp, release tag/SHA/revision, and verify `/api/health`, `/api/ready`, and the protected sales-report route. QuickOrder and SlopSoftware must confirm working customer A, customer B, and staff test accounts through a private channel and agree on an isolated test dataset or approved maintenance window. Mark cases `BLOCKED` and do not mutate data if those preconditions are not met.

**Stop before changing data** if `/api/ready` is not HTTP 200 with the database connected, the live service/revision differs from the identifiers above, or the UAT accounts/dataset are not confirmed. Do not use fixture account names as proof that accounts are provisioned in the assessed deployment.
## 2. Accounts, access, and safety

Obtain customer A, customer B, and staff test credentials from QuickOrder through a private channel. Never place passwords, session cookies, bearer tokens, or cookie files in this report, screenshots, or Git. Use separate browser profiles for customer and staff sessions. Capture evidence with only test-account data visible.

Use a staging/test database when available. If UAT targets the shared live service, coordinate a test window first and use only menu fixtures/items explicitly approved for testing. Do not change seeded menu stock/prices used by other testers; do not delete items with historical orders; do not use customer data outside the test accounts. Record every created test order and clean up only test data you created. Stop if the next action could affect an unrelated user's order.

QuickOrder must confirm the UAT account roster and provide passwords privately before execution. The current QuickOrder test account identifiers in automated fixtures are `customer@quickorder.local`, `customer2@quickorder.local`, and `staff@quickorder.local`; these are **not proof that equivalent accounts/passwords are provisioned in the assessed deployment** and must not be assumed for UAT.

## 3. Evidence requirements

For every case, record the tester, timestamp (UTC+7), release SHA/revision, role, preconditions, steps, exact observed result, expected result, outcome (`PASS` / `FAIL` / `BLOCKED`), and screenshot/API evidence ID. Capture a screenshot for each UI case and redacted HTTP status/body excerpts for API checks. Never claim a developer's self-check as independent UAT.

Suggested evidence folder: `UAT-other-team/Made-by-SlopSoftware/QuickOrder-Final-Delivery-UAT/` in the team's evidence archive. Keep the original evidence files unchanged after recording their IDs here.

## 4. Execution cases

Run UAT-QO-01 through UAT-QO-10 in order. For stock-mutating or concurrency checks, use an isolated test item and restore its initial values afterward.

| Case | Scope | Steps and expected result | Result / evidence |
|---|---|---|---|
| **UAT-QO-01** | Customer ordering, receipt, persistence (F-02/F-03/F-08; BR-02/03) | As Customer A, browse available menu and place a small order for an approved test item. Verify HTTP/UI success, `PENDING` status, server-side price, order-number, stable 4-character pickup code, line snapshot, and printable receipt. Reload order history and confirm the order/receipt are still present. | Pending |
| **UAT-QO-02** | Order validation (BR-01/02/03) | Submit an empty item list, quantity 0, and a quantity exceeding stock using an isolated fixture; submit a client price override. Expect empty list `INVALID_ITEMS`, non-positive quantity `INVALID_QUANTITY`, insufficient stock `INSUFFICIENT_STOCK`, and server-calculated price. Verify rejected requests do not create an order or change stock. | Pending |
| **UAT-QO-03** | Authentication, ownership, role restrictions (F-01/F-04; NFR-01/02; BR-04/06) | Capture anonymous 401 on a protected endpoint. Customer B attempts to read Customer A's known test order and receipt; expect 403 without order details. Customer attempts staff queue/status and menu/report mutations; expect 403. Confirm the test order remains unchanged. | Pending |
| **UAT-QO-04** | Cancellation boundary and stock restore (F-05; BR-05 v1.1) | Customer cancels a newly created `PENDING` test order within five minutes; verify status becomes `CANCELLED` and stock is restored once. On a separate owned test order aged at least five minutes, attempt cancel; expect HTTP 400 `CANCEL_WINDOW_EXPIRED`, unchanged order and stock. Also confirm a non-PENDING order cannot be cancelled. | Pending |
| **UAT-QO-05** | Kitchen queue lifecycle (F-06; BR-06) | Staff advances a controlled order strictly `PENDING → PREPARING → READY → COMPLETED`. Verify invalid/out-of-order transition is rejected and a customer cannot read the staff queue or change status. Capture pickup code display and ensure buttons/actions match status. | Pending |
| **UAT-QO-06** | Staff menu management (F-07/FR-08) | Staff creates a disposable test item, edits name/description/category/price/stock, verifies availability follows stock, and deletes it while unreferenced. Then place a separate controlled order for another test item and verify deleting that referenced item returns 409 `ITEM_IN_USE`; historical receipt/order snapshots remain unchanged. Anonymous/customer create/edit/delete must return 401/403. | Pending |
| **UAT-QO-07** | Sales analytics (F-10/FR-10) | First record the live Bangkok-day baseline: QuickOrder has one pre-existing completed evidence order totaling THB 149; it is not a SlopSoftware test order. Staff opens a range of at most 31 days, completes a separate controlled order, and compares count/revenue/daily totals/top items against stored snapshots. Confirm non-completed orders are excluded and changing current menu price does not alter historical revenue. Invalid, reversed, and >31-day ranges return 400 `INVALID_RANGE`; customer gets 403 and anonymous gets 401. | Pending |
| **UAT-QO-08** | Responsive UI / reported defects (QO-F02/QO-F03/TD-02) | At 375×667, 768×1024, and 1280×800, inspect navbar, customer order history, kitchen queue, and relevant staff pages; verify `document.documentElement.scrollWidth <= window.innerWidth`. Check pickup-code/status badge wrapping, cancellation success message uses public `orderNumber`, and expired cancellation window no longer presents an enabled Cancel action. Capture each viewport. | Pending |
| **UAT-QO-09** | Readiness, request logs, hardening (F-11/NFR-05) | Verify `/api/health` 200 and `/api/ready` 200. In an approved non-production environment, interrupt DB connectivity and verify health stays 200 while readiness is 503; restore DB and verify readiness recovers. Inspect authorized structured logs for request ID, method, path, and status, with no password/session token/body/header leakage. Do not stop a shared production database for this test. | Pending / staging required for DB-down step |
| **UAT-QO-10** | Persistence and concurrency (F-09/NFR-04/NFR-06) | Using an isolated test item with known stock, submit a controlled concurrent burst competing for the final unit. Verify no oversell, negative stock, or duplicate committed reservation. After a coordinated revision/restart, confirm the controlled order, pickup code, and inventory values persist. Run only in staging or an approved maintenance window. | Pending / coordinated environment required |

## 5. Findings and acceptance record

For each failure, record a reproducible issue with the case ID, release SHA/revision, role, sanitized request/response, impact, severity, and evidence. Do not report missing test access, a blocked precondition, or an out-of-scope feature as a product defect. A fix requires a new release identifier and independent retest.

| Case | PASS / FAIL / BLOCKED | Actual observation | Tester / time | Evidence IDs | Finding / retest |
|---|---|---|---|---|---|
| UAT-QO-01 | | | | | |
| UAT-QO-02 | | | | | |
| UAT-QO-03 | | | | | |
| UAT-QO-04 | | | | | |
| UAT-QO-05 | | | | | |
| UAT-QO-06 | | | | | |
| UAT-QO-07 | | | | | |
| UAT-QO-08 | | | | | |
| UAT-QO-09 | | | | | |
| UAT-QO-10 | | | | | |

**Independent decision:** `PENDING`  
**Unresolved Critical/Major findings:** `PENDING`  
**Accepted minor limitations:** `PENDING`  
**SlopSoftware tester(s) / date:** `PENDING`  
**QuickOrder review/sign-off:** `PENDING`

Do not mark the handoff accepted until the assessed release metadata is filled, all required cases have actual observations, blocked cases are clearly separated from passes, and both teams review the evidence.

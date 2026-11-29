# Lab 7 — Change Request CR-01: Time-limited customer cancellation (BR-05)

**Project:** QuickOrder · **Team:** Patiharn Liangkobkit (66070503489), Tanakrit Sunthonwetchapong (67070503464)
**Issue:** `#28` · **Author:** Tanakrit · **Contract reviewer:** Patiharn
**Contract version:** BR-05 v1.0 (Sprint 1) → **v1.1 (CR-01)**

## 1\. Approval

|Item|Value|
|-|-|
|Approval|Instructor/TA approval not required for Lab 7|
|Contract review before implementation|Patiharn — PR `#<contract PR>` approved `<date/time>` (evidence E7-02)|

## 2\. Versions

|Role|Reference|
|-|-|
|Accepted Sprint 1 release (old behaviour, Lab 6)|`main` `3b53241` (= UAT baseline `sprint1-uat-baseline`/`12c18be` + QO-F01 fix PR #27) · Cloud Run `quickorder-00004-tlw` — **Accepted with minor limitations** (QO-F02, QO-F03) by SlopSoftware (Piti Srisongkram, Kittiphat Noikate), 29 Nov 2026|
|Actual pre-change implementation (RED is run here)|`sprint-1-staging` at `<commit of the test commit's parent>`|
|Intervening development (not part of CR-01)|PR #24 F-08 receipts/pickup code + F-11 login hardening (Sprint 2/3); PR #21, #25 docs; PR #27 QO-F01 Lab 6 correction (merged to `main`, then into staging)|
|Accepted main release / deployed revision|`<filled after release>`|

The `cancelOrder` rule itself is unchanged between `12c18be`, the accepted `3b53241` and the pre-change commit (`12c18be..3b53241` touches only the login quick-fill); the intervening work touches order creation (pickup code) and login, not cancellation.

## 3\. Old and new rule

||Rule|
|-|-|
|**Old (Sprint 1, BR-05 v1.0)**|A customer may cancel their own order while its status is `PENDING`. No time limit.|
|**New (BR-05 v1.1)**|A customer may cancel their own order only while its status is `PENDING` **and** less than **5 minutes (300 s)** have passed since the order was created.|

**Reason.** The kitchen starts preparing items shortly after an order arrives, often before staff press "Start preparing". Unlimited cancellation of `PENDING` orders lets customers cancel food that is already being made, wasting stock and staff time. A fixed 5-minute window gives customers time to correct mistakes while protecting the kitchen.

**Scope.** Backend rule in `POST /api/orders/:id/cancel` (both persistence adapters) and the contract documents. No new endpoint, no schema change, no UI redesign.

## 4\. Precise behaviour

Elapsed time = server clock at the cancel request − `Order.createdAt` (stored by the server at order creation; client time is never used).

Checks are applied in this order:

|#|Condition|Result|State change|
|-|-|-|-|
|1|Order does not exist|404 `NOT\\\\\\\_FOUND`|none|
|2|Caller is not the owner|403 `FORBIDDEN`|none, no order data disclosed|
|3|Status is not `PENDING`|400 `INVALID\\\\\\\_TRANSITION` (unchanged message)|none|
|4|Elapsed ≥ 300 s|**400 `CANCEL\\\\\\\_WINDOW\\\\\\\_EXPIRED`** — "Orders can only be cancelled within 5 minutes of placement."|none — status stays `PENDING`, stock not restored|
|5|Otherwise (owner, `PENDING`, elapsed < 300 s)|200, status `CANCELLED`|stock restored once|

**Boundaries:** 4 min 59 s (299 s) → allowed · exactly 5 min 00 s (300 s) → rejected · 10 min → rejected.
**Access:** unchanged — `CUSTOMER` role and ownership required; `STAFF` still receives 403 from the role guard; unauthenticated 401.

## 5\. Acceptance criteria (v1.1)

* **AC-ORD-05 (revised):** A customer cancelling their own `PENDING` order **within 5 minutes of placement** receives HTTP 200, status becomes `CANCELLED`, and inventory stock is restored.
* **AC-ORD-06 (unchanged):** Cancelling an order whose status is `PREPARING`, `READY` or `COMPLETED` returns HTTP 400 `INVALID\\\\\\\_TRANSITION`.
* **AC-ORD-07 (new):** Cancelling an own `PENDING` order **5 minutes or more** after placement returns HTTP 400 `CANCEL\\\\\\\_WINDOW\\\\\\\_EXPIRED`; the order stays `PENDING` and stock is unchanged. At 4:59 the cancellation still succeeds.

## 6\. Impact analysis

|Requirement|Feature|Affected contract sections|AC|STS tests|Code modules|
|-|-|-|-|-|-|
|FR-07, BR-05|F-05 Cancellation|SRS FR-07, BR-05; Feature SDS Section 1.5; System SDS (My Orders screen, API table, permission matrix); `traceability.md` FR-07/BR-05 rows (FR-07 row previously pointed to AC-ORD-03 by mistake — corrected to AC-ORD-05)|AC-ORD-05 rev, AC-ORD-07 new|TEST-ORD-07, TEST-ORD-08, TEST-ORD-08b (new); TEST-PERSIST-09 (new)|`server/src/cancellation-window.ts` (new); `server/src/store.ts` `cancelOrder`; `server/src/persistence/prisma.adapter.ts` `cancelOrder`|
|BR-04|F-04 Isolation|none (check order unchanged)|AC-SEC-02|TEST-ORD-06, TEST-PERSIST-08 (regression)|same functions — ownership check stays before the window check|
|BR-06|F-06 Staff lifecycle|none|AC-STAFF-03/04|existing permissions tests (regression)|`order.routes.ts` role guard unchanged|
|FR-04, BR-02|F-03 Order creation / stock|none|AC-ORD-01, AC-ORD-03|existing order tests (regression)|stock restore path is only reached on success|

|Area|Impact|Reason|
|-|-|-|
|Callers / dependencies|`POST /api/orders/:id/cancel` route only|No other caller of `cancelOrder`|
|UI|**No code change.** `MyOrders.tsx` already shows the backend error message on failed cancel|Bounded change; showing/hiding the button by time is deferred (technical debt TD-02)|
|API validation|New error code `CANCEL\\\\\\\_WINDOW\\\\\\\_EXPIRED` (HTTP 400)|Documented in Feature SDS 1.5|
|Roles / ownership|Unchanged; window check runs after ownership|Prevents leaking whether another customer's order is inside its window|
|Persistence|Reads existing `Order.createdAt`|No write to new fields|
|Historical data / migration|**Not applicable** — `createdAt` exists for every order; old `PENDING` orders older than 5 minutes become non-cancellable, which is the intended rule|No schema change|
|Duplicated rule|Rule exists in both adapters|New window rule added once in `server/src/cancellation-window.ts` and called from both adapters; both paths tested (in-memory via API tests, Prisma via integration test); remaining duplication recorded as TD-01|

## 7\. Behaviour that must not change, and how it is protected

|Preserved behaviour|Regression tests|
|-|-|
|Owner-only cancellation; other customer gets 403 with no data, also after the window|`permissions.test.ts`, `TEST-PERSIST-08`, `TEST-ORD-08b`|
|Non-`PENDING` orders rejected with `INVALID\\\\\\\_TRANSITION`|`TEST-ORD-06`, `TEST-PERSIST-08`|
|Stock restored exactly once on successful cancel|`TEST-ORD-05`, `TEST-PERSIST-08`|
|Order creation, totals, stock validation|all of `order.test.ts`|
|Login, session, staff lifecycle, receipts (F-08)|`auth.test.ts`, `permissions.test.ts`|

No existing expected result changes: existing tests cancel immediately after creating the order, which is inside the new window.

## 8\. Technical debt noted

|ID|Item|Impact|Priority|Action|
|-|-|-|-|-|
|TD-01|Cancellation checks (ownership, status) duplicated in `store.ts` and `prisma.adapter.ts`; CR-01 puts only the new window rule in a shared module `cancellation-window.ts`|A future rule change can be applied to one adapter only|Medium|Move all cancellation checks into one domain function in Sprint 3 (owner: Tanakrit)|
|TD-02|My Orders still shows the Cancel button after the window|User sees an error instead of a hidden button|Low|Hide/disable using `createdAt` in Sprint 3 (owner: Patiharn)|




# SlopSoftware v3.0.0 UAT — Precheck Record

**Execution date:** 11 December 2026 (UTC+7)  
**Tester:** Codex-assisted UAT execution; student review/sign-off pending  
**Target:** SlopSoftware Omkoi Station `v3.0.0`, commit `6f7045bdf38e8f2715ff6457fae209cce3ba9f60`  
**URL:** `https://omkoi-queue-tdt4pxa64a-as.a.run.app`  
**Scope note:** This record is only for SlopSoftware's Omkoi Station UAT. QuickOrder final-delivery code/release work is a separate task.

## Public pre-session checks

| Check | Actual observation | Result |
|---|---|---|
| `GET /api/health` | `{"status":"ok","version":"6f7045bdf38e8f2715ff6457fae209cce3ba9f60"}` | PASS |
| `GET /api/ready` | `{"status":"ready","db":"connected"}` | PASS; HTTP 200 |
| Web UI release banner | Login page showed `Release 6f7045b` | PASS |
| Anonymous `GET /api/tickets/my`, `/api/tickets`, `/api/analytics/summary`, `/api/staff`, `/api/auth/me` (UAT-17/UAT-20 subchecks) | All returned HTTP 401, `UNAUTHORIZED`, `Authentication required.` | PASS for anonymous checks only |

The browser returned the page observation directly. Screenshot `QO-PRE-01-release-banner.png` is archived.

## Case results to date

| Case | Result | Actual observation |
|---|---|---|
| UAT-01 | PASS | Created `SB-008` with party size 2 and `Omkoi V60`; Barista called, started, and completed it with `Served 2x Gesha V60`; customer history showed it completed after sign-out/sign-in. Sequential profiles were used. Screenshot was not saved during this case. |
| UAT-02 | PASS | Created `SB-009` as the only SB waiting ticket. Second create attempt returned HTTP 409 `DUPLICATE_ACTIVE_TICKET`. Kept `SB-009` for UAT-06/07. Screenshot of duplicate response was not archived. |
| UAT-03 | PASS | RC displayed PAUSED and the customer UI did not offer a Join control. Direct `POST /api/tickets` for category 4 returned HTTP 409 `CATEGORY_CLOSED`. |
| UAT-04 | PASS | Dessert staff saw only the DL tab. Illegal WAITING->serve returned 409 `INVALID_STATE_TRANSITION`; invalid direct completion first returned 400 for the request shape, then a validly shaped illegal completion returned 409 `INVALID_STATE_TRANSITION`. `DL-002` was called, remained CALLED after reload, then became NO_SHOW. A post-terminal serve returned 409 `INVALID_STATE_TRANSITION`. |
| UAT-05 | PASS | Customer created `EB-002`; UI rejected the 2-character cancellation reason, API returned HTTP 400 `VALIDATION_ERROR`, and valid reason `Schedule changed` cancelled the test ticket. |
| UAT-06 | PARTIAL | `SB-009` auto-transitioned to MISSED after the 60-second timer; staff UI showed a restore deadline. Customer-facing missed wording was not checked. Screenshot saved. |
| UAT-07 | PASS | Restored `SB-009` to WAITING, called it next, served and completed it. Queue returned to zero. Screenshots saved for restored/called/completed. |
| UAT-08 | PASS | On `SB-010`, customer added 2× Mae Tuen V60 Gesha at THB 190 with brew note; staff saw the same line and THB 380 total. API quantity 0 and 21 each returned 400 `VALIDATION_ERROR`. Customer/staff screenshots saved. |
| UAT-09 | PASS with execution delay | Recall returned `Recalled 1x` for staff and customer; audit showed `CALLED → CALLED`. The original 60-second timer continued and the ticket became MISSED during the role switch, as specified. The one permitted restore was used afterward; ticket was called, served, and completed. Screenshots saved. |
| UAT-10 | PASS | Customer audit for `SB-010` showed the full status/recall timeline with actors and timestamps. On controlled no-show ticket `DL-002`, staff audit showed the internal note `UAT-04 test guest did not arrive`; the customer audit showed the same events/actors/timestamps without that note. Screenshots saved for both roles. |
| UAT-11 | PASS | Customer submitted 5-star rating and `Balanced jasmine aroma`; reload showed `Rated 5 of 5` and removed the form. Duplicate API rating returned 409 `DUPLICATE_FEEDBACK`. Screenshot saved. |
| UAT-12 | PASS | Staff analytics showed only SB/EB; admin analytics showed all 4 counters; customer direct navigation redirected to `/queue`. Screenshots saved. |
| UAT-13 | PASS; EB restored after UAT-14 | Admin renamed EB to `Highland Espresso Bar UAT`, paused and resumed it; customer queue reflected the renamed label. Editing DL to case-variant `highland espresso bar uat` returned 409 duplicate-name alert. RC remained PAUSED. Screenshots saved. |
| UAT-14 | PASS | SlopSoftware redeployed/restarted commit `6f7045b` and reran `db:migrate + db:seed:prod`. New revision `omkoi-queue-00010-79x`; partner reported image digest `sha256:beb4a244c7e829228a79bab96aed0a031c489ccdf127233d7d08dcfd1a05c90e`, rollback=false, smoke test passed. Browser independently confirmed health version `6f7045bdf38e8f2715ff6457fae209cce3ba9f60`, readiness HTTP 200/database connected, EB rename survived, RC remained PAUSED, and `SB-010` remained COMPLETED with 5/5 rating and `Balanced jasmine aroma`. EB was restored to its original name; RC was rechecked PAUSED. Before/after screenshots saved. |
| UAT-15 | PASS (run last in the first pass) | Five invalid sign-in attempts returned 401 `INVALID_CREDENTIALS`; the next attempt returned 429 and the UI displayed “Too many failed sign-ins. Try again in 15 minutes.” The screenshot is retained locally but excluded from GitHub because it displays a test account email; account details are shared privately only. Other account lockout isolation was not separately probed. Later continuation resumed cases UAT-12 to UAT-20. |
| UAT-16 | PASS (reported by SlopSoftware; screenshots archived) | SlopSoftware reports using separate Normal/Admin and Incognito/Barista sessions. Before revocation, Barista saw SB and EB. After Admin removed EB and saved, the already-open Barista page moved to SB within 10 seconds without a persistent error banner. After Admin restored EB and saved, the EB tab reappeared. Evidence: `QO-UAT16-06-before-revoke-SB-EB.jpg`, `QO-UAT16-07-after-revoke-SB-only.jpg`, and `QO-UAT16-08-after-restore-SB-EB.jpg`. QuickOrder did not independently witness the live transition. |
| UAT-17 | PASS | Signed out, browser Back remained on login, and `/api/auth/me` returned 401. Screenshots saved. |
| UAT-18 | PASS | Staff cancelled controlled `SB-011` with `Machine calibration`; customer history showed the reason. Escape closed the note dialog and focus returned to Cancel. Screenshots saved. |
| UAT-19 | PASS for tested pages | Customer `/queue`, staff `/staff`, admin `/admin`, and admin `/analytics` had no horizontal overflow at 375×667, 768×1024, and 1280×800. `scrollWidth` was <= viewport at every size. Screenshots saved at each viewport/page. Other deep controls were not individually activated at every size. |
| UAT-20 | PASS for executed checks | Hongtae on Boom-owned active `SB-012` received 403 `FORBIDDEN` for cross-owner GET, cancel, items, events, feedback GET and POST; customer ticket list, analytics, staff API, and customer call-next also returned 403. Dessert staff on DL-only scope received 403 for SB call-next and recall of `SB-012`. Boom then reloaded and confirmed `SB-012` remained WAITING, and cancelled the controlled test ticket afterward with `UAT20 cleanup`. Anonymous checks returned 401. Screenshots saved. |

**No overall acceptance decision is made.** The app has shared test data. No pre-session reset or admin counter edit was performed. Controlled UAT tickets were `SB-008`, `SB-009`, `DL-002`, `EB-002`, `SB-010`, `SB-011`, and `SB-012`. Their final states were COMPLETED (`SB-008`, `SB-009`, `SB-010`), NO_SHOW (`DL-002`), and CANCELLED (`EB-002`, `SB-011`, `SB-012`). RC remains PAUSED, and active queues returned to zero after cleanup.

The live health/readiness, release banner, and anonymous API checks pass, but they do not establish the outcomes of all 20 cases. Historical acceptance for v2.6.0 does not transfer to this v3.0.0 target.

## Screenshot evidence

Screenshot evidence included in this public pack:

- `QO-UAT01-01-SB-008-completed.png`
- `QO-UAT03-01-cross-owner-403.png`
- `QO-UAT04-01-DL-only-staff-scope.png`
- `QO-UAT04-02-DL-002-no-show.png`
- `QO-UAT05-01-EB-002-cancelled.png`
- `QO-UAT06-01-SB-009-missed.png`
- `QO-UAT07-01-SB-009-restored.png`
- `QO-UAT07-02-SB-009-called.png`
- `QO-UAT07-03-SB-009-completed.png` (cropped to the test ticket)
- `QO-UAT08-01-SB-010-items.png`
- `QO-UAT08-02-SB-010-staff-items.png`
- `QO-UAT09-01-SB-010-recalled.png`
- `QO-UAT09-02-SB-010-customer-recalled.png`
- `QO-UAT09-03-SB-010-recall-window-expired.png`
- `QO-UAT09-04-SB-010-restored-for-continuation.png`
- `QO-UAT09-05-SB-010-completed-after-restore.png`
- `QO-UAT10-01-SB-010-customer-audit.png`
- `QO-UAT10-02-SB-010-audit-customer.png`
- `QO-UAT10-03-DL-002-customer-audit.png`
- `QO-UAT10-04-DL-002-staff-audit-note.png`
- `QO-UAT11-01-SB-010-rated.png`
- `QO-UAT12-01-staff-analytics.png`
- `QO-UAT12-02-admin-analytics-all-counters.png`
- `QO-UAT12-03-customer-analytics-redirect.png`
- `QO-UAT13-01-admin-initial-counters.png`
- `QO-UAT13-02-EB-paused-renamed.png`
- `QO-UAT13-03-duplicate-name-409.png`
- `QO-UAT13-04-customer-sees-EB-rename.png`
- `QO-UAT14-01-predeploy-counter-state.png`
- `QO-UAT14-02-postdeploy-counter-state.png`
- `QO-UAT14-03-postdeploy-SB-010-rating.png`
- `QO-UAT14-04-EB-restored-RC-paused.png`
- `QO-UAT17-01-signed-out-login.png`
- `QO-UAT17-02-back-protected.png`
- `QO-UAT18-01-SB-011-created.png`
- `QO-UAT18-02-cancel-dialog.png`
- `QO-UAT18-03-SB-011-staff-cancelled.png`
- `QO-UAT18-04-SB-011-customer-cancelled.png`
- `QO-UAT19-375x667-customer-queue.png`
- `QO-UAT19-768x1024-customer-queue.png`
- `QO-UAT19-1280x800-customer-queue.png`
- `QO-UAT19-375x667-staff.png`
- `QO-UAT19-768x1024-staff.png`
- `QO-UAT19-1280x800-staff.png`
- `QO-UAT20-01-SB-012-owner-active.png`
- `QO-UAT20-02-cross-owner-403.png`
- `QO-UAT20-03-dessert-staff-DL-scope.png`
- `QO-UAT20-04-owner-readback-unchanged.png`
- `QO-UAT20-05-SB-012-test-cleanup.png`

- `QO-UAT19-375x667-admin.png`
- `QO-UAT19-768x1024-admin.png`
- `QO-UAT19-1280x800-admin.png`
- `QO-UAT19-375x667-admin-analytics.png`
- `QO-UAT19-768x1024-admin-analytics.png`
- `QO-UAT19-1280x800-admin-analytics.png`
- `QO-UAT16-01-second-tab-shares-admin-session.png`
- `QO-UAT16-05-barista-after-EB-removed.png`
- `QO-UAT16-06-before-revoke-SB-EB.jpg`
- `QO-UAT16-07-after-revoke-SB-only.jpg`
- `QO-UAT16-08-after-restore-SB-EB.jpg`

The UAT-15 lockout screenshot remains in the local evidence folder but is not included here because it shows a test account email; test account details stay private. These files were checked after capture. The duplicate-attempt screenshot for UAT-02 remains outstanding. `QO-PRE-01` was captured for the current release banner; the latest public health/readiness check also returned the expected `6f7045b` commit and HTTP 200 database readiness.

## Acceptance status

No final acceptance decision is issued. UAT-14 passed, and UAT-16 is marked PASS based on SlopSoftware's written result and three supplied screenshots; QuickOrder did not independently witness the live transition. UAT-06 remains PARTIAL because the customer-facing missed wording was not checked. Two-student sign-off is pending. EB's original counter name has been restored, and RC remains PAUSED. UAT-15 was run before the later continuation, so the planned chronology was not preserved; successful sign-in after lockout expiry and isolation from another account were not separately tested.

### UAT-14 deployment and durability evidence

- Partner-reported image tag / `APP_VERSION`: `6f7045bdf38e8f2715ff6457fae209cce3ba9f60`.
- Partner-reported image digest: `asia-southeast1-docker.pkg.dev/omkoi-515303/omkoi-queue/omkoi-queue@sha256:beb4a244c7e829228a79bab96aed0a031c489ccdf127233d7d08dcfd1a05c90e`.
- Partner-reported Cloud Run revision: `omkoi-queue-00010-79x`; rollback=false; migration/seed and smoke test reported successful.
- Browser independently confirmed `/api/health` reports the target full SHA and `/api/ready` returns HTTP 200 with `db: connected`.
- Before the redeploy, EB was `Highland Espresso Bar UAT` and OPEN; RC was PAUSED. After redeploy, EB's UAT rename was still present and RC remained PAUSED.
- `SB-010` remained COMPLETED and rated 5/5 with `Balanced jasmine aroma` after redeploy. Evidence: `QO-UAT14-03-postdeploy-SB-010-rating.png`.
- EB was restored to `Highland Espresso & Artisan Beverage Bar`; final screenshot `QO-UAT14-04-EB-restored-RC-paused.png` shows EB OPEN and RC PAUSED.
- Controlled UAT test ticket `SB-012` was read back unchanged after access-control checks, then cancelled with `UAT20 cleanup`; SB waiting count returned to zero.

## Remaining handoff

UAT-14 and UAT-16 are complete. SlopSoftware supplied UAT-16 results and the before/after/restored screenshots; the report records this as partner-reported rather than independently witnessed by QuickOrder. No further staff assignment change is needed; EB has been restored. Before issuing an overall acceptance decision, review the remaining UAT-06 wording gap and UAT-15 recovery/isolation limitations, then obtain both students' sign-off.

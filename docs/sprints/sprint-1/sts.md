# Software Test Specification (STS) - Sprint 1

**Course:** CPE 334 Deliverable 1  
**Team Members:**  
- **Patiharn Liangkobkit** (`66070503489`, GitHub: [`@Richyboy170`](https://github.com/Richyboy170))  
- **Tanakrit Sunthonwetchapong** (`67070503464`, GitHub: [`@Tanakrit-triton`](https://github.com/Tanakrit-triton))  
**Domain:** QuickOrder System

---

## 1. Test Suite Overview & Verification Mapping

| Test ID | Linked AC | Test Level | Preconditions / Input | Executed Action | Expected Result |
|---|---|---|---|---|---|
| **TEST-AUTH-01** | `AC-AUTH-01` | Integration / API | Seeded Customer account (`customer@quickorder.local`, `<DEMO_USER_PASSWORD>` supplied by local environment). | `POST /api/auth/login` with correct email & password. | HTTP 200, valid session token returned, `user.role == "CUSTOMER"`. |
| **TEST-AUTH-02** | `AC-AUTH-02` | Integration / API | None. | `POST /api/auth/login` with wrong password (`WrongPass!`). | HTTP 401 Unauthorized, error code `INVALID_CREDENTIALS`. |
| **TEST-AUTH-03** | `AC-AUTH-03` | Integration / API | Authenticated customer session token. | `GET /api/auth/me` with `Bearer <token>`. | HTTP 200, matching customer ID, email, and role. |
| **TEST-AUTH-04** | `AC-AUTH-04` | Integration / API | Authenticated session token. | `POST /api/auth/logout`, then subsequent `GET /api/auth/me`. | First call returns HTTP 200; subsequent call returns HTTP 401 Unauthorized. |
| **TEST-MENU-01** | `AC-MENU-01` | Integration / API | Database seeded with menu items. | `GET /api/menu` without auth header. | HTTP 200, array of items with id, name, price, stock $\ge 0$. |
| **TEST-ORD-01** | `AC-ORD-01` | Integration / API | Customer token, item stock = 10. | `POST /api/orders` requesting quantity = 2. | HTTP 201 Created, status `PENDING`, server calculates correct total, stock reduced to 8. |
| **TEST-ORD-02** | `AC-ORD-02` | Unit / API | Customer token. | `POST /api/orders` once with empty `items: []`, then with `quantity: 0`. | HTTP 400 Bad Request; empty array returns `INVALID_ITEMS`; zero quantity returns `INVALID_QUANTITY` (`BR-01`). |
| **TEST-ORD-03** | `AC-ORD-03` | Integration / API | Item has available stock = 1. | `POST /api/orders` requesting quantity = 5. | HTTP 400 Bad Request, error `INSUFFICIENT_STOCK`, stock remains 1 (`BR-02`). |
| **TEST-ORD-04** | `AC-ORD-04` | Integration / API | Item DB price = $149.00$. Customer payload injects `unitPrice: 1.00`. | `POST /api/orders` with tampered pricing. | Stored order and response reflect $149.00 \times \text{qty}$, tampered price discarded (`BR-03`). |
| **TEST-ORD-05** | `AC-ORD-05` | Integration / API | Customer owns an order in `PENDING` state with item qty = 2. | `POST /api/orders/:id/cancel` by owner. | HTTP 200, order status becomes `CANCELLED`, item stock restored (+2). |
| **TEST-ORD-06** | `AC-ORD-06` | Integration / API | Order status is `PREPARING` (advanced by staff). | Customer attempts `POST /api/orders/:id/cancel`. | HTTP 400 Bad Request, error `INVALID_TRANSITION`, order stays `PREPARING` (`BR-05`). |
| **TEST-ORD-07** | `AC-ORD-05`, `AC-ORD-07` | Integration / API (in-memory, fake clock) | Customer owns a `PENDING` order; server clock set to 4 min 59 s after `createdAt`. | Owner `POST /api/orders/:id/cancel`. | HTTP 200, status `CANCELLED`, stock restored (*v1.1 boundary inside window*). |
| **TEST-ORD-08** | `AC-ORD-07` | Integration / API (in-memory, fake clock) | Customer owns a `PENDING` order; server clock set to exactly 5 min 00 s after `createdAt`. | Owner `POST /api/orders/:id/cancel`. | HTTP 400 `CANCEL_WINDOW_EXPIRED`; order stays `PENDING`; stock unchanged (*v1.1 boundary*). |
| **TEST-ORD-08b** | `AC-SEC-02`, `AC-ORD-07` | Integration / API (in-memory, fake clock) | Customer A owns a `PENDING` order; server clock 10 min after `createdAt`. | Customer B `POST /api/orders/:id/cancel`. | HTTP 403 `FORBIDDEN` (ownership checked before the window); no order data; status and stock unchanged (*preserved BR-04*). |

## 2. Final Delivery Additions (Sprint 2–3)

| Test ID | Requirement / AC | Level | Input / Action | Expected Result |
|---|---|---|---|---|
| `TEST-F07-06` | `FR-08`, `AC-F07-08` to `AC-F07-10` | API, in-memory | Staff creates a menu item, edits item details/stock, then deletes an unreferenced item | Create/edit succeeds; availability follows stock; delete returns 204 |
| `TEST-F07-07` | `FR-08`, `AC-F07-11` | API, in-memory | Staff deletes a menu item referenced by an order | HTTP 409 `ITEM_IN_USE`; order history remains |
| `TEST-F07-08` and `TEST-F07-09` | `FR-08`, `AC-F07-12`; published D2 criteria retain their existing mappings | API, in-memory | Customer/anonymous role checks and invalid create input | 401/403; invalid create 400 with no mutation |
| `TEST-F07-10` | `FR-08`, `AC-F07-12` | Manual UI/UAT | Staff uses the Manage Menu screen to create an item, edit its fields, delete an unreferenced item, and trigger the referenced-item error | Changes are visible in the menu; `ITEM_IN_USE` is readable; capture screenshot and release identifier |
| `TEST-F10-01`–`04` | `FR-10`, `AC-F10-01`–`05` | API, in-memory | Completed order snapshots, staff access, invalid range, Bangkok day boundary | Correct snapshot totals and daily report; anonymous/customer 401/403; invalid range 400 |
| `TEST-PERSIST-F07-F10` | `FR-08`, `FR-10`, `AC-F07-09`, `AC-F07-11` | PostgreSQL integration | Create/edit menu item with an attached historical order line, attempt delete, query report, then clean up | Referenced delete returns 409; stored snapshots remain unchanged; F-10 uses line snapshots. Requires `DATABASE_URL`. |
| `TEST-PERF-01` | `NFR-03` | Local Supertest benchmark | 12 `GET /api/menu` and `POST /api/orders` requests each | Median and p95 for both endpoints <= 200 ms; report observed values with the run. |
| `AC-F11-05`–`06` | `NFR-05` | API/unit | Simulated database check failure and captured login request logs | `/api/health` 200 with `/api/ready` 503; logs include request fields and exclude password/session token. |
| **TEST-PERSIST-09** | `AC-ORD-07` | Database integration (PostgreSQL) | `PENDING` order whose stored `createdAt` is 5 minutes in the past. | Owner `POST /api/orders/:id/cancel`. | HTTP 400 `CANCEL_WINDOW_EXPIRED`; database status stays `PENDING`; menu stock unchanged. |
| **TEST-SEC-01** | `AC-SEC-01` | Integration / API | Customer A logged in. Order #200 belongs to Customer B. | Customer A calls `GET /api/orders/200`. | HTTP 403 Forbidden without exposing Customer B's order details (`BR-04`). |
| **TEST-SEC-02** | `AC-SEC-02` | Integration / API | Customer token. | Customer calls `PATCH /api/orders/:id/status` or `GET /api/orders`. | HTTP 403 Forbidden, role guard rejects non-staff access (`BR-06`, `NFR-02`). |
| **TEST-SEC-03** | `AC-SEC-03` | Integration / API | No Authorization header. | Unauthenticated request to `POST /api/orders`. | HTTP 401 Unauthorized (`NFR-01`). |
| **TEST-STAFF-01**| `AC-STAFF-01`| Integration / API | Staff token (`staff@quickorder.local`). | `GET /api/orders` | HTTP 200, returns full list of orders across all customers. |
| **TEST-STAFF-02**| `AC-STAFF-03`| Integration / API | Staff token, order in `PENDING`. | `PATCH /api/orders/:id/status` to `PREPARING`. | HTTP 200, order status updated to `PREPARING`. |
| **TEST-E2E-01** | System Flow | E2E / UI | Clean seeded test environment. | 1. Customer login<br>2. Browse menu<br>3. Add 2 burgers to cart<br>4. Submit order<br>5. Check status in My Orders. | Order appears in My Orders with `PENDING` status and correct price. |
| **TEST-E2E-02** | System Flow | E2E / UI | Staff user logged in. | 1. Open Kitchen Queue<br>2. View customer's order<br>3. Advance to PREPARING<br>4. Advance to READY<br>5. Advance to COMPLETED. | Order cards update visually; customer sees updated status. |

---

## 2. Test Execution Commands & Structure

- **Backend Unit & Integration Tests:**
  ```bash
  cd server
  npm test
  ```
  Runs Vitest / Jest against in-memory or PostgreSQL test database:
  - `server/tests/auth.test.ts` (Authentication, sessions, logout, 401/403)
  - `server/tests/order.test.ts` (Order placement, stock reduction, price calculation, cancellation)
  - `server/tests/permissions.test.ts` (Cross-customer boundary isolation, Staff queue access)
- **Frontend Build & Lint Checks:**
  ```bash
  cd client
  npm run build
  ```

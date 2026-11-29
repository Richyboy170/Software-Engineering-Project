# F-07 Contract: Staff Menu Price and Stock Management (Sprint 2)

**Owner:** Tanakrit Sunthonwetchapong · **Reviewer:** Patiharn Liangkobkit
**Linked requirements:** FR-08 (staff manage menu items and stock), BR-02 (stock never negative), BR-03 (server-authoritative price), NFR-02 (role-based access)
**Scope in this delivery:** update price and/or stock of an existing menu item through the API. **Out of scope (remaining, see D2 plan):** create/delete items, edit name/description/category, staff UI screen.

## Behaviour

- Only `STAFF` may update a menu item. `CUSTOMER` receives 403; no session receives 401.
- A request may change `price`, `stock`, or both. At least one field is required. Unknown fields are ignored.
- `price`: number > 0 and ≤ 100000, at most 2 decimal places (THB satang).
- `stock`: integer ≥ 0. Setting stock to 0 makes the item unavailable; any stock > 0 makes it available (`isAvailable` is derived from stock, as in F-02).
- A rejected request changes nothing.
- Orders already placed keep their stored unit price and subtotal (order snapshot, BR-03); only new orders use the new price.

## API

`PATCH /api/menu/:id` — `Authorization: Bearer <staff token>`

Request: `{ "price": 159, "stock": 25 }` (either field optional, not both absent)

| Case | Status | Body |
|---|---|---|
| Success | 200 | `{ "success": true, "data": { "id", "name", "price": 159, "stock": 25, "isAvailable": true, ... } }` |
| Invalid / empty body | 400 | `{ "success": false, "error": { "code": "INVALID_MENU_UPDATE", "message": "Provide price (> 0, max 2 decimals) and/or stock (integer >= 0)." } }` |
| Unknown item | 404 | `{ "success": false, "error": { "code": "NOT_FOUND", "message": "Menu item not found." } }` |
| No session | 401 | `UNAUTHORIZED` |
| Customer | 403 | `FORBIDDEN` |

## Data

No schema change: `MenuItem.price` (Decimal 10,2) and `MenuItem.stock` (Int) already exist. `isAvailable` is written as `stock > 0` when stock changes.

## Acceptance criteria

- **AC-F07-01:** Staff updates price and stock of an item → 200 with the new values; `GET /api/menu` shows them.
- **AC-F07-02:** Staff sets stock to 0 → item `isAvailable: false`; restocking to a positive number → `isAvailable: true`.
- **AC-F07-03:** A customer → 403 and the item is unchanged.
- **AC-F07-04:** No session → 401 and the item is unchanged.
- **AC-F07-05:** `price` ≤ 0, more than 2 decimals, `stock` < 0, non-integer `stock`, or an empty body → 400 `INVALID_MENU_UPDATE` and the item is unchanged.
- **AC-F07-06:** Unknown item id → 404 `NOT_FOUND`.
- **AC-F07-07:** After a price change, an existing order keeps its original unit price; a new order uses the new price (database).

## STS

| Test ID | AC | Level | Input | Expected |
|---|---|---|---|---|
| TEST-F07-01 | AC-F07-01 | API (in-memory) | Staff `PATCH /api/menu/menu_01` `{price: 159, stock: 25}` | 200; menu shows 159 / 25 |
| TEST-F07-02 | AC-F07-02 | API (in-memory) | Staff stock 0, then stock 5 | `isAvailable` false, then true |
| TEST-F07-03 | AC-F07-03, AC-F07-04 | API (in-memory) | Customer token; no token | 403; 401; item unchanged |
| TEST-F07-04 | AC-F07-05 | API (in-memory) | price 0, -1, 1.005; stock -1, 1.5; `{}` | 400 `INVALID_MENU_UPDATE` each; item unchanged |
| TEST-F07-05 | AC-F07-06 | API (in-memory) | Staff `PATCH /api/menu/no-such-item` | 404 `NOT_FOUND` |
| TEST-PERSIST-10 | AC-F07-01, AC-F07-07 | DB integration (PostgreSQL) | Place order at old price; staff changes price and stock; place new order | DB item updated; old order unit price unchanged; new order at new price |

## Definition of Done

Contract reviewed before implementation · RED test on the code without the route · GREEN in-memory and PostgreSQL (CI) · full suite green · reviewed PR into `sprint-1-staging` · released to `main` and deployed · post-deploy check: staff update visible in `GET /api/menu`, customer 403.

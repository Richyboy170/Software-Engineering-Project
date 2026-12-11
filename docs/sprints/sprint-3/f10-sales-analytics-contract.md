# F-10 Contract: Sales Analytics and Reporting

**Requirement:** FR-10 · **Role:** STAFF only · **Endpoint:** `GET /api/reports/sales?from=YYYY-MM-DD&to=YYYY-MM-DD`

## Rules

- Dates are inclusive calendar dates in `Asia/Bangkok`; maximum range is 31 calendar days. Invalid, reversed, or longer ranges return 400 `INVALID_RANGE`.
- Only `COMPLETED` orders are counted. The current schema records transition time in `Order.updatedAt`; for completed orders this is the completion timestamp. This convention must change if a dedicated immutable `completedAt` field is introduced.
- Revenue is summed from stored `Order.totalPrice` and `OrderItem.subtotal` snapshots. Current menu prices never rewrite historical sales.
- Response includes `orderCount`, `revenue`, `topItems` (maximum five, sorted quantity descending then revenue descending), and sorted `dailyTotals` (`date`, `orderCount`, `revenue`). Monetary values are rounded to two decimal places.
- Unauthenticated callers receive 401; authenticated customers receive 403.

## Acceptance and tests

| AC | Expected behavior | Verification |
|---|---|---|
| AC-F10-01 | Staff sees completed-order totals and daily aggregation | TEST-F10-01 |
| AC-F10-02 | Report revenue uses persisted historical snapshots after a menu price edit | TEST-F10-01 and PostgreSQL integration |
| AC-F10-03 | Report excludes non-completed orders and honors inclusive Bangkok date boundaries | TEST-F10-01, TEST-F10-04; PostgreSQL boundary evidence pending |
| AC-F10-04 | More than 31 days, invalid dates, and reversed dates return 400 `INVALID_RANGE` | TEST-F10-03 |
| AC-F10-05 | Staff only; anonymous 401 and customer 403 | TEST-F10-02 |

The staff screen provides Bangkok date inputs, completed order and revenue cards, the top five items, and daily totals.

# F-09 Contract: Concurrency Protection — No Overselling (Sprint 2)

**Owner:** Tanakrit Sunthonwetchapong · **Reviewer:** Patiharn Liangkobkit
**Linked requirements:** NFR-04 (stock stays consistent under concurrent orders), BR-02 (no order beyond available stock)

## Sequencing disclosure

The protection mechanism was implemented with the Prisma persistence foundation (PR #5, Sprint 2) and is already verified by `TEST-PERSIST-07` (two concurrent orders). This contract is written **after** that implementation and is not presented as contract-first. This delivery adds the missing higher-concurrency verification (`TEST-PERSIST-11`). No production code changes for F-09.

## Chosen strategy

Conditional atomic decrement inside one database transaction per order:

```ts
await tx.menuItem.updateMany({
  where: { id: menuItemId, stock: { gte: quantity } },
  data: { stock: { decrement: quantity } },
});
// count !== 1  →  InsufficientStockError  →  whole transaction rolls back
```

PostgreSQL evaluates the `stock >= quantity` condition and the decrement as one row update under a row lock, so two transactions cannot both take the last unit. A failed line rolls back every earlier line of the same order (no partial order). Explicit `SELECT … FOR UPDATE` was not needed for this rule.

## Acceptance criteria

- **AC-F09-01:** With stock 1, two concurrent single-unit orders → exactly one 201 and one 400 `INSUFFICIENT_STOCK`; stock 0; one order stored.
- **AC-F09-02:** With stock 3, ten concurrent single-unit orders from two customers → exactly three 201 and seven 400 `INSUFFICIENT_STOCK`; stock 0 (never negative); exactly three new orders.
- **AC-F09-03:** A multi-line order that fails on any line stores no order and changes no stock.

## STS

| Test ID | AC | Level | Input | Expected |
|---|---|---|---|---|
| TEST-PERSIST-07 (existing) | AC-F09-01, AC-F09-03 | DB integration (PostgreSQL) | Stock 1, 2 concurrent orders; duplicate lines exceeding stock | 1 success / 1 `INSUFFICIENT_STOCK`; stock 0; rejected multi-line stores nothing |
| TEST-PERSIST-11 (new) | AC-F09-02 | DB integration (PostgreSQL) | Stock 3, 10 concurrent orders via `Promise.all` | 3 × 201, 7 × 400 `INSUFFICIENT_STOCK`; stock 0; +3 orders |

## Definition of Done

Contract reviewed · TEST-PERSIST-11 green in CI on PostgreSQL · full suite green · released to `main`. Remaining after D2: load test beyond a single process, documented in the D2 remaining-work plan.

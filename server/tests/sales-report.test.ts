import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { store } from "../src/store.js";
import { resetLoginRateLimitForTests } from "../src/routes/auth.routes.js";

const bangkokDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
describe("F-10 sales reporting", () => {
  let customerToken = ""; let staffToken = "";
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  beforeEach(async () => {
    store.seedDefaultData(); resetLoginRateLimitForTests();
    customerToken = (await request(app).post("/api/auth/login").send({ email: "customer@quickorder.local", password: "Password123!" })).body.data.token;
    staffToken = (await request(app).post("/api/auth/login").send({ email: "staff@quickorder.local", password: "Password123!" })).body.data.token;
  });
  it("TEST-F10-01 reports completed orders and snapshot line revenue after a current price change", async () => {
    const placed = await request(app).post("/api/orders").set(auth(customerToken)).send({ items: [{ menuItemId: "menu_01", quantity: 2 }] });
    const id = placed.body.data.id;
    for (const status of ["PREPARING", "READY", "COMPLETED"]) await request(app).patch(`/api/orders/${id}/status`).set(auth(staffToken)).send({ status });
    await request(app).patch("/api/menu/menu_01").set(auth(staffToken)).send({ price: 300 });
    const pending = await request(app).post("/api/orders").set(auth(customerToken)).send({ items: [{ menuItemId: "menu_02", quantity: 1 }] });
    expect(pending.status).toBe(201);
    const report = await request(app).get(`/api/reports/sales?from=${bangkokDate()}&to=${bangkokDate()}`).set(auth(staffToken));
    expect(report.status).toBe(200);
    expect(report.body.data).toMatchObject({ orderCount: 1, revenue: 298, topItems: [{ menuItemId: "menu_01", quantity: 2, revenue: 298 }] });
    expect(report.body.data.dailyTotals).toHaveLength(1);
  });
  it("TEST-F10-02 limits report access to staff", async () => {
    const date = bangkokDate();
    expect((await request(app).get(`/api/reports/sales?from=${date}&to=${date}`)).status).toBe(401);
    const denied = await request(app).get(`/api/reports/sales?from=${date}&to=${date}`).set(auth(customerToken));
    expect(denied.status).toBe(403);
  });
  it("TEST-F10-03 rejects malformed, reversed, and over-31-day ranges", async () => {
    const header = auth(staffToken);
    for (const query of ["from=2026-02-30&to=2026-03-01", "from=2026-03-02&to=2026-03-01", "from=2026-01-01&to=2026-02-01"]) {
      const result = await request(app).get(`/api/reports/sales?${query}`).set(header);
      expect(result.status).toBe(400); expect(result.body.error.code).toBe("INVALID_RANGE");
    }
  });

  it("TEST-F10-04 includes the Bangkok day start and excludes the preceding millisecond", async () => {
    const placed = store.createOrder("usr_cust_1", [{ menuItemId: "menu_01", quantity: 1 }]);
    if (!placed.success) throw new Error("Test fixture order could not be created");
    const fixture = store.getOrderById(placed.order.id)!;
    fixture.status = "COMPLETED";
    fixture.updatedAt = new Date("2026-12-09T16:59:59.999Z");
    const before = await request(app).get("/api/reports/sales?from=2026-12-10&to=2026-12-10").set(auth(staffToken));
    expect(before.body.data.topItems).not.toContainEqual(expect.objectContaining({ menuItemId: "menu_01" }));
    fixture.updatedAt = new Date("2026-12-09T17:00:00.000Z");
    const atBoundary = await request(app).get("/api/reports/sales?from=2026-12-10&to=2026-12-10").set(auth(staffToken));
    expect(atBoundary.body.data.topItems).toContainEqual(expect.objectContaining({ menuItemId: "menu_01", revenue: 149 }));
  });
});

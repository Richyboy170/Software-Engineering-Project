import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { store } from "../src/store.js";
import { resetLoginRateLimitForTests } from "../src/routes/auth.routes.js";

const percentile = (values: number[], p: number) => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.ceil(values.length * p) - 1)];
describe("TEST-PERF-01 local API latency", () => {
  let token = "";
  beforeEach(async () => {
    store.seedDefaultData(); resetLoginRateLimitForTests();
    token = (await request(app).post("/api/auth/login").send({ email: "customer@quickorder.local", password: "Password123!" })).body.data.token;
  });
  it("keeps menu listing and order submission median and p95 at or below 200 ms", async () => {
    const menuTimes: number[] = []; const orderTimes: number[] = [];
    for (let i = 0; i < 12; i++) {
      let start = performance.now();
      const menu = await request(app).get("/api/menu");
      menuTimes.push(performance.now() - start); expect(menu.status).toBe(200);
      start = performance.now();
      const order = await request(app).post("/api/orders").set("Authorization", `Bearer ${token}`).send({ items: [{ menuItemId: "menu_01", quantity: 1 }] });
      orderTimes.push(performance.now() - start); expect(order.status).toBe(201);
    }
    console.log(JSON.stringify({ test: "TEST-PERF-01", unit: "ms", menu: { median: percentile(menuTimes, 0.5), p95: percentile(menuTimes, 0.95) }, order: { median: percentile(orderTimes, 0.5), p95: percentile(orderTimes, 0.95) } }));
    expect(percentile(menuTimes, 0.5)).toBeLessThanOrEqual(200);
    expect(percentile(menuTimes, 0.95)).toBeLessThanOrEqual(200);
    expect(percentile(orderTimes, 0.5)).toBeLessThanOrEqual(200);
    expect(percentile(orderTimes, 0.95)).toBeLessThanOrEqual(200);
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { store } from "../src/store.js";
import { resetLoginRateLimitForTests } from "../src/routes/auth.routes.js";

// D2 F-07 (FR-08): staff update menu item price and stock.
describe("Feature F-07: Staff menu price and stock management", () => {
  let staffToken: string;
  let customerToken: string;

  async function login(email: string) {
    const res = await request(app).post("/api/auth/login").send({ email, password: "Password123!" });
    return res.body.data.token as string;
  }

  async function menuItem(id: string) {
    const res = await request(app).get("/api/menu");
    return res.body.data.find((item: { id: string }) => item.id === id);
  }

  beforeEach(async () => {
    store.seedDefaultData();
    resetLoginRateLimitForTests();
    staffToken = await login("staff@quickorder.local");
    customerToken = await login("customer@quickorder.local");
  });

  it("TEST-F07-01 staff updates price and stock and the menu shows the new values", async () => {
    const res = await request(app)
      .patch("/api/menu/menu_01")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ price: 159, stock: 25 });

    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(159);
    expect(res.body.data.stock).toBe(25);
    const item = await menuItem("menu_01");
    expect(item.price).toBe(159);
    expect(item.stock).toBe(25);
    expect(item.isAvailable).toBe(true);
  });

  it("TEST-F07-02 stock 0 makes the item unavailable and restocking makes it available", async () => {
    const soldOut = await request(app)
      .patch("/api/menu/menu_01")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ stock: 0 });
    expect(soldOut.status).toBe(200);
    expect((await menuItem("menu_01")).isAvailable).toBe(false);

    const restocked = await request(app)
      .patch("/api/menu/menu_01")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ stock: 5 });
    expect(restocked.status).toBe(200);
    const item = await menuItem("menu_01");
    expect(item.stock).toBe(5);
    expect(item.isAvailable).toBe(true);
  });

  it("TEST-F07-03 customer gets 403 and no session gets 401; item unchanged", async () => {
    const asCustomer = await request(app)
      .patch("/api/menu/menu_01")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ price: 1, stock: 999 });
    expect(asCustomer.status).toBe(403);
    expect(asCustomer.body.error.code).toBe("FORBIDDEN");

    const anonymous = await request(app).patch("/api/menu/menu_01").send({ stock: 999 });
    expect(anonymous.status).toBe(401);

    const item = await menuItem("menu_01");
    expect(item.price).toBe(149);
    expect(item.stock).toBe(20);
  });

  it("TEST-F07-04 invalid price, invalid stock or empty body gives 400 and changes nothing", async () => {
    const invalidBodies = [
      { price: 0 },
      { price: -1 },
      { price: 1.005 },
      { stock: -1 },
      { stock: 1.5 },
      {},
    ];
    for (const body of invalidBodies) {
      const res = await request(app)
        .patch("/api/menu/menu_01")
        .set("Authorization", `Bearer ${staffToken}`)
        .send(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.error.code).toBe("INVALID_MENU_UPDATE");
    }
    const item = await menuItem("menu_01");
    expect(item.price).toBe(149);
    expect(item.stock).toBe(20);
  });

  it("TEST-F07-05 unknown item gives 404", async () => {
    const res = await request(app)
      .patch("/api/menu/no-such-item")
      .set("Authorization", `Bearer ${staffToken}`)
      .send({ stock: 1 });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("TEST-F07-06 staff creates, edits all details, and deletes an unreferenced menu item", async () => {
    const created = await request(app).post("/api/menu").set("Authorization", `Bearer ${staffToken}`).send({ name: "Test Soup", description: "Daily soup", category: "Sides", price: 50, stock: 0 });
    expect(created.status).toBe(201);
    expect(created.body.data.isAvailable).toBe(false);
    const id = created.body.data.id;
    const updated = await request(app).patch(`/api/menu/${id}`).set("Authorization", `Bearer ${staffToken}`).send({ name: "Soup Special", description: "Updated soup", category: "Mains", price: 55, stock: 4 });
    expect(updated.status).toBe(200);
    expect(updated.body.data).toMatchObject({ name: "Soup Special", description: "Updated soup", category: "Mains", price: 55, stock: 4, isAvailable: true });
    expect((await request(app).delete(`/api/menu/${id}`).set("Authorization", `Bearer ${staffToken}`)).status).toBe(204);
  });

  it("TEST-F07-07 refuses deletion when order history references the item", async () => {
    const order = await request(app).post("/api/orders").set("Authorization", `Bearer ${customerToken}`).send({ items: [{ menuItemId: "menu_01", quantity: 1 }] });
    expect(order.status).toBe(201);
    const result = await request(app).delete("/api/menu/menu_01").set("Authorization", `Bearer ${staffToken}`);
    expect(result.status).toBe(409);
    expect(result.body.error.code).toBe("ITEM_IN_USE");
  });

  it("TEST-F07-08 protects menu create and delete from customers", async () => {
    const body = { name: "Test", description: "Test", category: "Sides", price: 1, stock: 1 };
    expect((await request(app).post("/api/menu").set("Authorization", `Bearer ${customerToken}`).send(body)).status).toBe(403);
    expect((await request(app).delete("/api/menu/menu_01").set("Authorization", `Bearer ${customerToken}`)).status).toBe(403);
    expect((await request(app).post("/api/menu").send(body)).status).toBe(401);
  });

  it("TEST-F07-09 rejects an invalid create request without adding an item", async () => {
    const response = await request(app).post("/api/menu").set("Authorization", `Bearer ${staffToken}`).send({ name: "Invalid", description: "", category: "Sides", price: 0, stock: -1 });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_MENU_ITEM");
    expect((await request(app).get("/api/menu")).body.data).toHaveLength(5);
  });
});

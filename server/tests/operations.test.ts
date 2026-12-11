import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { InMemoryPersistenceAdapter } from "../src/persistence/in-memory.adapter.js";
import { store } from "../src/store.js";

describe("F-11 health and request logging", () => {
  beforeEach(() => store.seedDefaultData());

  it("AC-F11-05 returns liveness 200 while readiness returns 503 when the database check fails", async () => {
    const persistence = new InMemoryPersistenceAdapter();
    persistence.checkReady = async () => { throw new Error("database unavailable"); };
    const app = createApp(persistence);
    expect((await request(app).get("/api/health")).status).toBe(200);
    const ready = await request(app).get("/api/ready");
    expect(ready.status).toBe(503);
    expect(ready.body.status).toBe("not_ready");
  });

  it("AC-F11-06 logs the original API path and excludes passwords and session tokens", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    try {
      const app = createApp(new InMemoryPersistenceAdapter());
      const response = await request(app).post("/api/auth/login").send({ email: "customer@quickorder.local", password: "Password123!" });
      expect(response.status).toBe(200);
      const record = JSON.parse(log.mock.calls.at(-1)?.[0] as string) as Record<string, unknown>;
      expect(record).toMatchObject({ method: "POST", path: "/api/auth/login", status: 200 });
      expect(record.requestId).toBeTruthy();
      expect(JSON.stringify(record)).not.toContain("Password123!");
      expect(JSON.stringify(record)).not.toContain(response.body.data.token);
    } finally {
      log.mockRestore();
    }
  });
});

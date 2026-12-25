import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import { testConfig, useTestDb } from "../test/db.js";

useTestDb();
const app = createApp(testConfig);
const creds = { email: "Kfir@Example.com", password: "correct-horse" };

describe("auth", () => {
  it("registers, sets an httpOnly cookie, and never returns the hash", async () => {
    const res = await request(app).post("/api/auth/register").send(creds);
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("kfir@example.com");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers["set-cookie"][0]).toMatch(/token=.+HttpOnly/);
  });

  it("refuses a second account with the same email", async () => {
    await request(app).post("/api/auth/register").send(creds);
    const res = await request(app).post("/api/auth/register").send(creds);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CONFLICT");
  });

  it("rejects a short password with a validation error", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "a@b.co", password: "123" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION");
  });

  it("rejects a wrong password (the Sombrello bug)", async () => {
    await request(app).post("/api/auth/register").send(creds);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ ...creds, password: "wrong-password" });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe("Email or password is wrong.");
  });

  it("gives the same message for an unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@x.co", password: "whatever1" });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe("Email or password is wrong.");
  });

  it("logs in, reads /me with the cookie, then logs out", async () => {
    await request(app).post("/api/auth/register").send(creds);
    const agent = request.agent(app);
    expect((await agent.post("/api/auth/login").send(creds)).status).toBe(200);
    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("kfir@example.com");
    expect((await agent.post("/api/auth/logout")).status).toBe(204);
    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });

  it("rejects a forged token", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "token=not.a.real.jwt");
    expect(res.status).toBe(401);
  });
});

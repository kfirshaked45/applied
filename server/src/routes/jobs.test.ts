import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import { testConfig, useTestDb } from "../test/db.js";

useTestDb();
const app = createApp(testConfig);

async function loggedIn(email = "kfir@example.com") {
  const agent = request.agent(app);
  await agent
    .post("/api/auth/register")
    .send({ email, password: "correct-horse" });
  return agent;
}

describe("jobs", () => {
  it("needs a login", async () => {
    expect((await request(app).get("/api/jobs")).status).toBe(401);
  });

  it("creates jobs on top of the Saved column", async () => {
    const agent = await loggedIn();
    await agent
      .post("/api/jobs")
      .send({ title: "Backend Dev", company: "Wix" });
    const res = await agent
      .post("/api/jobs")
      .send({ title: "Frontend Dev", company: "Monday" });
    expect(res.status).toBe(201);
    expect(res.body.job).toMatchObject({ status: "saved", position: 0 });
    const list = await agent.get("/api/jobs");
    expect(list.body.jobs.map((j: { company: string }) => j.company)).toEqual([
      "Monday",
      "Wix",
    ]);
  });

  it("rejects a job with no title", async () => {
    const agent = await loggedIn();
    const res = await agent.post("/api/jobs").send({ company: "Wix" });
    expect(res.status).toBe(400);
  });

  it("edits fields", async () => {
    const agent = await loggedIn();
    const { body } = await agent
      .post("/api/jobs")
      .send({ title: "Dev", company: "Wix" });
    const res = await agent
      .patch(`/api/jobs/${body.job.id}`)
      .send({ notes: "Recruiter: Dana" });
    expect(res.body.job.notes).toBe("Recruiter: Dana");
  });

  it("moves a job and the move survives a reload", async () => {
    const agent = await loggedIn();
    const a = (await agent.post("/api/jobs").send({ title: "A", company: "A" }))
      .body.job;
    await agent.post("/api/jobs").send({ title: "B", company: "B" });
    const moved = await agent
      .patch(`/api/jobs/${a.id}/move`)
      .send({ status: "interviewing", position: 0 });
    expect(moved.status).toBe(200);
    const reload = await agent.get("/api/jobs");
    const byTitle = Object.fromEntries(
      reload.body.jobs.map((j: { title: string }) => [j.title, j]),
    );
    expect(byTitle.A).toMatchObject({ status: "interviewing", position: 0 });
    expect(byTitle.B).toMatchObject({ status: "saved", position: 0 });
  });

  it("deletes a job and closes the gap", async () => {
    const agent = await loggedIn();
    await agent.post("/api/jobs").send({ title: "Bottom", company: "X" });
    const top = (
      await agent.post("/api/jobs").send({ title: "Top", company: "X" })
    ).body.job;
    expect((await agent.delete(`/api/jobs/${top.id}`)).status).toBe(204);
    const list = (await agent.get("/api/jobs")).body.jobs;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ title: "Bottom", position: 0 });
  });

  it("hides other users' jobs and answers 404 for them", async () => {
    const kfir = await loggedIn("kfir@example.com");
    const other = await loggedIn("other@example.com");
    const job = (
      await kfir.post("/api/jobs").send({ title: "Secret", company: "X" })
    ).body.job;
    expect((await other.get("/api/jobs")).body.jobs).toEqual([]);
    expect(
      (await other.patch(`/api/jobs/${job.id}`).send({ notes: "hi" })).status,
    ).toBe(404);
    expect(
      (
        await other
          .patch(`/api/jobs/${job.id}/move`)
          .send({ status: "offer", position: 0 })
      ).status,
    ).toBe(404);
    expect((await other.delete(`/api/jobs/${job.id}`)).status).toBe(404);
  });

  it("answers 404 for a malformed id instead of crashing", async () => {
    const agent = await loggedIn();
    expect((await agent.delete("/api/jobs/not-an-id")).status).toBe(404);
  });
});

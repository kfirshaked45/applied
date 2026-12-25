import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import type { Config } from "../config.js";
import { HttpError } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { JOB_STATUSES, Job, toPublicJob } from "../models/Job.js";
import { reorder } from "../services/reorder.js";

const optionalText = z.string().trim().max(50_000).optional();

const JobFields = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  company: z.string().trim().min(1, "Company is required").max(200),
  rawText: optionalText,
  url: z
    .url()
    .max(2000)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  listedAt: z.coerce.date().optional(),
  notes: optionalText,
});

const CreateJob = JobFields.extend({
  status: z.enum(JOB_STATUSES).default("saved"),
});
const UpdateJob = JobFields.partial().strict();
const MoveJob = z.object({
  status: z.enum(JOB_STATUSES),
  position: z.number().int().min(0),
});

const STATUS_ORDER = Object.fromEntries(JOB_STATUSES.map((s, i) => [s, i]));

export function jobsRouter(config: Config) {
  const router = Router();
  router.use(requireAuth(config.JWT_SECRET));

  async function listJobs(userId: string) {
    const jobs = await Job.find({ userId });
    return jobs
      .map(toPublicJob)
      .sort(
        (a, b) =>
          STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
          a.position - b.position,
      );
  }

  /** Loads one job, but only if it belongs to this user. Otherwise 404 (not 403). */
  async function findOwnJob(userId: string, id: string) {
    const job = isValidObjectId(id)
      ? await Job.findOne({ _id: id, userId })
      : null;
    if (!job) throw new HttpError("NOT_FOUND", "Job not found.");
    return job;
  }

  router.get("/", async (req, res) => {
    res.json({ jobs: await listJobs(req.userId!) });
  });

  router.post("/", async (req, res) => {
    const data = CreateJob.parse(req.body);
    // New cards go on top: push everyone in that column down by one.
    await Job.updateMany(
      { userId: req.userId, status: data.status },
      { $inc: { position: 1 } },
    );
    const job = await Job.create({ ...data, userId: req.userId, position: 0 });
    res.status(201).json({ job: toPublicJob(job) });
  });

  router.patch("/:id", async (req, res) => {
    const data = UpdateJob.parse(req.body);
    const job = await findOwnJob(req.userId!, req.params.id);
    job.set(data);
    await job.save();
    res.json({ job: toPublicJob(job) });
  });

  router.patch("/:id/move", async (req, res) => {
    const { status, position } = MoveJob.parse(req.body);
    const job = await findOwnJob(req.userId!, req.params.id);

    const cards = (
      await Job.find(
        { userId: req.userId, status: { $in: [job.status, status] } },
        "status position",
      )
    ).map((j) => ({
      id: j.id as string,
      status: j.status,
      position: j.position,
    }));
    const changed = reorder(cards, job.id, status, position);
    if (changed.length > 0) {
      await Job.bulkWrite(
        changed.map((c) => ({
          updateOne: {
            filter: { _id: c.id, userId: req.userId },
            update: { $set: { status: c.status, position: c.position } },
          },
        })),
      );
    }
    res.json({ jobs: await listJobs(req.userId!) });
  });

  router.delete("/:id", async (req, res) => {
    const job = await findOwnJob(req.userId!, req.params.id);
    await job.deleteOne();
    // Close the gap so positions stay 0..n.
    await Job.updateMany(
      {
        userId: req.userId,
        status: job.status,
        position: { $gt: job.position },
      },
      { $inc: { position: -1 } },
    );
    res.status(204).end();
  });

  return router;
}

// Creates (or resets) the demo account the lecturer can log into.
// Run: npm run seed:demo -w server   (uses MONGODB_URI from server/.env)
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { loadConfig } from "./config.js";
import { Job, type JobStatus } from "./models/Job.js";
import { User } from "./models/User.js";

const DEMO_EMAIL = "demo@applied.dev";
const DEMO_PASSWORD = "demo-applied-2027";

const jobs: Array<{
  title: string;
  company: string;
  status: JobStatus;
  notes?: string;
}> = [
  {
    title: "Junior Backend Developer",
    company: "Northwind Labs",
    status: "saved",
  },
  { title: "Frontend Engineer (React)", company: "Bluefin", status: "saved" },
  {
    title: "Full Stack Developer",
    company: "Cedar Analytics",
    status: "applied",
    notes: "Applied via careers page",
  },
  {
    title: "Software Engineer, New Grad",
    company: "Orbit Systems",
    status: "interviewing",
    notes: "HR call done, tech interview next week",
  },
  {
    title: "QA Automation Engineer",
    company: "Lumen Health",
    status: "closed",
    notes: "Rejected after home task",
  },
];

const config = loadConfig();
await mongoose.connect(config.MONGODB_URI);

const existing = await User.findOne({ email: DEMO_EMAIL });
if (existing) {
  await Job.deleteMany({ userId: existing._id });
  await existing.deleteOne();
}
const user = await User.create({
  email: DEMO_EMAIL,
  passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
});
const positions: Partial<Record<JobStatus, number>> = {};
await Job.insertMany(
  jobs.map((j) => ({
    ...j,
    userId: user._id,
    position: (positions[j.status] = (positions[j.status] ?? -1) + 1),
  })),
);

console.log(
  `Demo account ready: ${DEMO_EMAIL} / ${DEMO_PASSWORD} (${jobs.length} jobs)`,
);
await mongoose.disconnect();

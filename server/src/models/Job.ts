import {
  Schema,
  model,
  type InferSchemaType,
  type HydratedDocument,
} from "mongoose";

export const JOB_STATUSES = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "closed",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

const jobSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: JOB_STATUSES,
      required: true,
      default: "saved",
    },
    position: { type: Number, required: true, min: 0 },
    rawText: { type: String },
    url: { type: String },
    listedAt: { type: Date },
    notes: { type: String },
  },
  { timestamps: true },
);

// The board query is always "my jobs, by column, in order".
jobSchema.index({ userId: 1, status: 1, position: 1 });

export type JobDoc = HydratedDocument<InferSchemaType<typeof jobSchema>>;
export const Job = model("Job", jobSchema);

export function toPublicJob(job: JobDoc) {
  return {
    id: job.id as string,
    title: job.title,
    company: job.company,
    status: job.status as JobStatus,
    position: job.position,
    rawText: job.rawText ?? undefined,
    url: job.url ?? undefined,
    listedAt: job.listedAt ?? undefined,
    notes: job.notes ?? undefined,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

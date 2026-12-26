// Mirrors docs/API_CONTRACT.md. If the contract changes, change this file first.

export const JOB_STATUSES = [
  "saved",
  "applied",
  "interviewing",
  "offer",
  "closed",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const STATUS_LABEL: Record<JobStatus, string> = {
  saved: "Saved",
  applied: "Applied",
  interviewing: "Interviewing",
  offer: "Offer",
  closed: "Closed",
};

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  status: JobStatus;
  position: number;
  rawText?: string;
  url?: string;
  listedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type JobInput = Pick<Job, "title" | "company"> &
  Partial<Pick<Job, "rawText" | "url" | "notes" | "status">>;

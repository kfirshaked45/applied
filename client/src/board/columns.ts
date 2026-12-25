import { JOB_STATUSES, type Job, type JobStatus } from "../api/types";

export type Columns = Record<JobStatus, string[]>;

/** Group jobs into columns of ids, each sorted by position. */
export function toColumns(jobs: Job[]): Columns {
  const cols = Object.fromEntries(
    JOB_STATUSES.map((s) => [s, [] as string[]]),
  ) as Columns;
  [...jobs]
    .sort((a, b) => a.position - b.position)
    .forEach((j) => cols[j.status].push(j.id));
  return cols;
}

export function findColumn(cols: Columns, id: string): JobStatus | undefined {
  if ((JOB_STATUSES as readonly string[]).includes(id)) return id as JobStatus;
  return JOB_STATUSES.find((s) => cols[s].includes(id));
}

/** Move one id to (status, index) and return new columns. Pure, so it is easy to test. */
export function moveInColumns(
  cols: Columns,
  id: string,
  to: JobStatus,
  index: number,
): Columns {
  const next = Object.fromEntries(
    JOB_STATUSES.map((s) => [s, cols[s].filter((x) => x !== id)]),
  ) as Columns;
  const clamped = Math.max(0, Math.min(index, next[to].length));
  next[to].splice(clamped, 0, id);
  return next;
}

/** Apply columns back onto jobs (status + position), for the optimistic cache update. */
export function applyColumns(jobs: Job[], cols: Columns): Job[] {
  const place = new Map<string, { status: JobStatus; position: number }>();
  JOB_STATUSES.forEach((s) =>
    cols[s].forEach((id, position) => place.set(id, { status: s, position })),
  );
  return jobs.map((j) => ({ ...j, ...place.get(j.id) }));
}

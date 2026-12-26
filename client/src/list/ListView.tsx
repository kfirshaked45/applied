import { useMemo, useState } from "react";
import {
  JOB_STATUSES,
  STATUS_LABEL,
  type Job,
  type JobStatus,
} from "../api/types";
import { sinceLabel } from "../board/time";
import { useJobActions } from "../board/useJobs";
import { Button, ErrorText } from "../ui/Field";

type Filter = JobStatus | "all";

const FILTER_LABEL: Record<Filter, string> = {
  ...STATUS_LABEL,
  saved: "To send",
  all: "All",
};
const FILTERS: Filter[] = [...JOB_STATUSES, "all"];

const PILL: Record<JobStatus, string> = {
  saved: "bg-neutral-500/15 text-neutral-300",
  applied: "bg-sky-500/15 text-sky-300",
  interviewing: "bg-amber-500/15 text-amber-300",
  offer: "bg-accent/15 text-accent",
  closed: "bg-neutral-700/30 text-neutral-500",
};

/**
 * The home page: every job as a row. Tick the ones you want, then act on all of them.
 * "To send" (status saved) is the default, because picking what to apply to is the main job of the app.
 */
export function ListView({
  jobs,
  search,
  onOpen,
}: {
  jobs: Job[];
  search: string;
  onOpen: (job: Job) => void;
}) {
  const [filter, setFilter] = useState<Filter>("saved");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const { setStatus, removeMany } = useJobActions();

  const counts = useMemo(() => {
    const c = Object.fromEntries(FILTERS.map((f) => [f, 0])) as Record<
      Filter,
      number
    >;
    jobs.forEach((j) => c[j.status]++);
    c.all = jobs.length;
    return c;
  }, [jobs]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs
      .filter((j) => filter === "all" || j.status === filter)
      .filter((j) => !q || `${j.title} ${j.company}`.toLowerCase().includes(q))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [jobs, filter, search]);

  const allTicked = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  // Only act on ticked rows that are still shown (a row can move away after a bulk action).
  const ids = rows.filter((r) => selected.has(r.id)).map((r) => r.id);
  const busy = setStatus.isPending || removeMany.isPending;

  return (
    <div className="mx-auto max-w-5xl">
      <nav className="mb-4 flex flex-wrap gap-1" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => {
              setFilter(f);
              setSelected(new Set());
            }}
            className={`rounded-md px-3 py-1.5 text-sm transition ${
              filter === f
                ? "bg-white/10 text-neutral-100"
                : "text-muted hover:bg-white/5"
            }`}
          >
            {FILTER_LABEL[f]}{" "}
            <span className="ml-1 font-mono text-[11px] text-neutral-500">
              {counts[f]}
            </span>
          </button>
        ))}
      </nav>

      <div
        className={`mb-3 flex items-center gap-2 rounded-lg border border-line bg-panel px-3 py-2 transition ${
          ids.length ? "" : "invisible"
        }`}
        aria-hidden={!ids.length}
      >
        <span className="mr-auto text-sm text-neutral-300">
          {ids.length} selected
        </span>
        <Button
          disabled
          title="Tailored CVs come in Step 3 (you write that part)"
        >
          Prepare CVs
        </Button>
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() =>
            setStatus.mutate(
              { ids, status: "applied" },
              { onSuccess: () => setSelected(new Set()) },
            )
          }
        >
          Mark as applied
        </Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={() =>
            confirm(`Delete ${ids.length} job${ids.length > 1 ? "s" : ""}?`) &&
            removeMany.mutate(ids, { onSuccess: () => setSelected(new Set()) })
          }
        >
          Delete
        </Button>
      </div>
      <ErrorText error={setStatus.error ?? removeMany.error} />

      <div className="overflow-hidden rounded-xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-panel text-left font-mono text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="w-10 px-3 py-2">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  className="accent-[var(--color-accent)]"
                  checked={allTicked}
                  onChange={() =>
                    setSelected(
                      allTicked ? new Set() : new Set(rows.map((r) => r.id)),
                    )
                  }
                />
              </th>
              <th className="px-3 py-2 font-normal">Role</th>
              <th className="px-3 py-2 font-normal">Status</th>
              <th
                className="px-3 py-2 font-normal"
                title="Match score comes in Step 3"
              >
                Match
              </th>
              <th className="px-3 py-2 text-right font-normal">Last change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((job) => (
              <tr
                key={job.id}
                onClick={() => onOpen(job)}
                className={`cursor-pointer border-t border-line transition hover:bg-white/[0.03] ${
                  selected.has(job.id) ? "bg-accent/[0.04]" : ""
                }`}
              >
                <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    aria-label={`Select ${job.title} at ${job.company}`}
                    className="accent-[var(--color-accent)]"
                    checked={selected.has(job.id)}
                    onChange={() => toggle(job.id)}
                  />
                </td>
                <td className="px-3 py-3">
                  <p className="font-medium text-neutral-100" dir="auto">
                    {job.title}
                  </p>
                  <p className="text-xs text-muted" dir="auto">
                    {job.company}
                    {job.url && (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="ml-2 text-accent hover:underline"
                      >
                        posting ↗
                      </a>
                    )}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${PILL[job.status]}`}
                  >
                    {STATUS_LABEL[job.status]}
                  </span>
                </td>
                <td className="px-3 py-3 font-mono text-xs text-neutral-600">
                  —
                </td>
                <td className="px-3 py-3 text-right font-mono text-xs text-neutral-500">
                  {sinceLabel(job.updatedAt)}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-10 text-center text-sm text-muted"
                >
                  {filter === "saved"
                    ? "Nothing to send. Add a job you want to apply to."
                    : "No jobs here."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

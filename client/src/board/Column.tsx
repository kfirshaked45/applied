import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { STATUS_LABEL, type Job, type JobStatus } from "../api/types";
import { SortableJobCard } from "./JobCard";

export function Column({
  status,
  jobs,
  onOpen,
}: {
  status: JobStatus;
  jobs: Job[];
  onOpen: (job: Job) => void;
}) {
  // The column itself is a drop target, so you can drop into an empty column.
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section className="flex w-64 shrink-0 flex-col rounded-xl bg-panel/60">
      <header className="flex items-center justify-between px-3 pb-2 pt-3">
        <h2 className="text-xs font-medium uppercase tracking-wider text-muted">
          {STATUS_LABEL[status]}
        </h2>
        <span className="font-mono text-[11px] text-neutral-500">
          {jobs.length}
        </span>
      </header>
      <SortableContext
        id={status}
        items={jobs.map((j) => j.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul
          ref={setNodeRef}
          className={`flex min-h-32 flex-1 flex-col gap-2 rounded-b-xl p-2 transition ${isOver ? "bg-accent/5" : ""}`}
        >
          {jobs.map((job) => (
            <SortableJobCard key={job.id} job={job} onOpen={onOpen} />
          ))}
          {jobs.length === 0 && (
            <li className="list-none rounded-lg border border-dashed border-line p-4 text-center text-xs text-neutral-600">
              Drop here
            </li>
          )}
        </ul>
      </SortableContext>
    </section>
  );
}

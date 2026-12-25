import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Job } from "../api/types";
import { sinceLabel } from "./time";

export function JobCardView({
  job,
  dragging = false,
}: {
  job: Job;
  dragging?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border border-line bg-card p-3 text-left transition hover:border-neutral-600 ${
        dragging
          ? "rotate-1 shadow-2xl shadow-black/60 ring-1 ring-accent/40"
          : ""
      }`}
    >
      <p className="truncate text-sm font-medium text-neutral-100" dir="auto">
        {job.title}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <p className="truncate text-xs text-muted" dir="auto">
          {job.company}
        </p>
        <span
          className="shrink-0 font-mono text-[10px] text-neutral-500"
          title="Since last change"
        >
          {sinceLabel(job.updatedAt)}
        </span>
      </div>
    </div>
  );
}

export function SortableJobCard({
  job,
  onOpen,
}: {
  job: Job;
  onOpen: (job: Job) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`cursor-grab touch-none list-none active:cursor-grabbing ${isDragging ? "opacity-30" : ""}`}
      onClick={() => onOpen(job)}
      {...attributes}
      {...listeners}
    >
      <JobCardView job={job} />
    </li>
  );
}

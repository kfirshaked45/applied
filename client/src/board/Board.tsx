import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import { JOB_STATUSES, type Job } from "../api/types";
import { useAuthActions, useMe } from "../auth/useAuth";
import { Button, ErrorText } from "../ui/Field";
import { Column } from "./Column";
import { findColumn, moveInColumns, toColumns, type Columns } from "./columns";
import { JobCardView } from "./JobCard";
import { JobForm } from "./JobForm";
import { useJobActions, useJobs } from "./useJobs";

export function Board() {
  const { data: me } = useMe();
  const { logout } = useAuthActions();
  const { data: jobs = [], isLoading, error } = useJobs();
  const { move } = useJobActions();
  const [editing, setEditing] = useState<Job | "new" | null>(null);
  const [search, setSearch] = useState("");

  // While dragging, we keep our own copy of the columns so cards can jump
  // between columns live. When the drag ends, the server becomes the truth again.
  const [dragCols, setDragCols] = useState<Columns | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const byId = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? jobs.filter((j) => `${j.title} ${j.company}`.toLowerCase().includes(q))
      : jobs;
  }, [jobs, search]);
  const cols = dragCols ?? toColumns(visible);

  const sensors = useSensors(
    // 5px before a drag starts, so a normal click still opens the card.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
    setDragCols(toColumns(visible));
  }

  function onDragOver(e: DragOverEvent) {
    const overId = e.over?.id;
    if (!dragCols || overId === undefined) return;
    const id = String(e.active.id);
    const from = findColumn(dragCols, id);
    const to = findColumn(dragCols, String(overId));
    if (!from || !to || from === to) return;
    // Entering another column: drop in at the hovered card's index, or at the end.
    const overIndex = dragCols[to].indexOf(String(overId));
    setDragCols(
      moveInColumns(
        dragCols,
        id,
        to,
        overIndex === -1 ? dragCols[to].length : overIndex,
      ),
    );
  }

  function onDragEnd(e: DragEndEvent) {
    const id = String(e.active.id);
    const current = dragCols;
    setActiveId(null);
    setDragCols(null);
    if (!current || !e.over) return;
    const to = findColumn(current, String(e.over.id));
    if (!to) return;
    const overIndex = current[to].indexOf(String(e.over.id));
    const finalCols = moveInColumns(
      current,
      id,
      to,
      overIndex === -1 ? current[to].length : overIndex,
    );
    const position = finalCols[to].indexOf(id);
    const before = byId.get(id);
    if (before && (before.status !== to || before.position !== position)) {
      move.mutate({ id, status: to, position });
    }
  }

  const activeJob = activeId ? byId.get(activeId) : undefined;
  const filtering = search.trim() !== "";

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-line px-6 py-3">
        <span className="font-mono text-sm text-accent">applied</span>
        <input
          className="ml-4 w-64 rounded-md border border-line bg-bg px-3 py-1.5 text-sm outline-none placeholder:text-neutral-600 focus:border-accent/60"
          placeholder="Search role or company"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted sm:inline">
            {me?.email}
          </span>
          <Button variant="ghost" onClick={() => logout.mutate()}>
            Log out
          </Button>
          <Button onClick={() => setEditing("new")}>+ Add job</Button>
        </div>
      </header>

      <main className="flex-1 overflow-x-auto p-6">
        <ErrorText error={error ?? move.error} />
        {isLoading ? (
          <p className="text-sm text-muted">Loading your board…</p>
        ) : jobs.length === 0 ? (
          <div className="mx-auto mt-24 max-w-sm text-center">
            <p className="text-neutral-200">No jobs yet.</p>
            <p className="mt-1 text-sm text-muted">
              Add the first job you're thinking of applying to.
            </p>
            <Button className="mt-4" onClick={() => setEditing("new")}>
              + Add job
            </Button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={filtering ? undefined : onDragStart}
            onDragOver={filtering ? undefined : onDragOver}
            onDragEnd={filtering ? undefined : onDragEnd}
            onDragCancel={() => {
              setActiveId(null);
              setDragCols(null);
            }}
          >
            {filtering && (
              <p className="mb-3 text-xs text-muted">
                Clear the search to drag cards.
              </p>
            )}
            <div className="flex gap-4">
              {JOB_STATUSES.map((status) => (
                <Column
                  key={status}
                  status={status}
                  jobs={cols[status]
                    .map((id) => byId.get(id))
                    .filter((j): j is Job => !!j)}
                  onOpen={setEditing}
                />
              ))}
            </div>
            <DragOverlay>
              {activeJob ? <JobCardView job={activeJob} dragging /> : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      {editing && (
        <JobForm
          job={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

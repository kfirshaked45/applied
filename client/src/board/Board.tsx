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
import { ErrorText } from "../ui/Field";
import { Column } from "./Column";
import { findColumn, moveInColumns, toColumns, type Columns } from "./columns";
import { JobCardView } from "./JobCard";
import { useJobActions } from "./useJobs";

/** The "Track" tab: kanban columns with drag and drop. Jobs and search come from the shell. */
export function Board({
  jobs,
  search,
  onOpen,
}: {
  jobs: Job[];
  search: string;
  onOpen: (job: Job) => void;
}) {
  const { move } = useJobActions();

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
    <>
      <ErrorText error={move.error} />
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
              onOpen={onOpen}
            />
          ))}
        </div>
        <DragOverlay>
          {activeJob ? <JobCardView job={activeJob} dragging /> : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}

import type { JobStatus } from "../models/Job.js";

export interface Placed {
  id: string;
  status: JobStatus;
  position: number;
}

/**
 * Pure function: move one card to (status, position) and renumber every
 * affected column 0..n. Returns only the cards whose status or position changed,
 * so the caller writes as little as possible.
 *
 * Kept free of Mongoose on purpose, so it can be unit-tested without a database.
 */
export function reorder(
  cards: Placed[],
  id: string,
  toStatus: JobStatus,
  toPosition: number,
): Placed[] {
  const moving = cards.find((c) => c.id === id);
  if (!moving) throw new Error(`card ${id} not found`);
  const fromStatus = moving.status;

  const column = (status: JobStatus) =>
    cards
      .filter((c) => c.status === status && c.id !== id)
      .sort((a, b) => a.position - b.position);

  const target = column(toStatus);
  const index = Math.max(0, Math.min(toPosition, target.length));
  target.splice(index, 0, { ...moving, status: toStatus });

  const next = new Map<string, Placed>();
  target.forEach((c, i) => next.set(c.id, { ...c, position: i }));
  if (fromStatus !== toStatus) {
    column(fromStatus).forEach((c, i) => next.set(c.id, { ...c, position: i }));
  }

  return cards
    .filter((c) => next.has(c.id))
    .map((c) => next.get(c.id)!)
    .filter((n) => {
      const old = cards.find((c) => c.id === n.id)!;
      return old.status !== n.status || old.position !== n.position;
    });
}

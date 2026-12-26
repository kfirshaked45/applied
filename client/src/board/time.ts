/** "today", "1d", "12d": how long since the card last changed. */
export function sinceLabel(iso: string, now: Date = new Date()): string {
  const days = Math.floor(
    (now.getTime() - new Date(iso).getTime()) / 86_400_000,
  );
  return days <= 0 ? "today" : `${days}d`;
}

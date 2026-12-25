import { useEffect, useState, type FormEvent } from "react";
import type { Job, JobInput } from "../api/types";
import { Button, ErrorText, Input, TextArea } from "../ui/Field";
import { useJobActions } from "./useJobs";

/** One modal for both "add job" (no job given) and "edit job". */
export function JobForm({ job, onClose }: { job?: Job; onClose: () => void }) {
  const { create, update, remove } = useJobActions();
  const [form, setForm] = useState<JobInput>({
    title: job?.title ?? "",
    company: job?.company ?? "",
    url: job?.url ?? "",
    rawText: job?.rawText ?? "",
    notes: job?.notes ?? "",
  });
  const saving = job ? update : create;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key: keyof JobInput) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    const done = { onSuccess: onClose };
    if (job) update.mutate({ id: job.id, input: form }, done);
    else create.mutate(form, done);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[10vh]"
      onMouseDown={onClose}
    >
      <form
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-lg space-y-4 rounded-xl border border-line bg-panel p-6"
        aria-label={job ? "Edit job" : "Add job"}
      >
        <h2 className="text-lg font-semibold text-neutral-100">
          {job ? "Edit job" : "Add job"}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Role"
            required
            value={form.title}
            onChange={set("title")}
            placeholder="Junior Backend Developer"
            dir="auto"
          />
          <Input
            label="Company"
            required
            value={form.company}
            onChange={set("company")}
            placeholder="Acme"
            dir="auto"
          />
        </div>
        <Input
          label="Link (optional)"
          type="url"
          value={form.url}
          onChange={set("url")}
          placeholder="https://…"
        />
        <TextArea
          label="Job post (optional)"
          value={form.rawText}
          onChange={set("rawText")}
          placeholder="Paste the posting here. AI reads it in Step 2."
        />
        <TextArea
          label="Notes (optional)"
          value={form.notes}
          onChange={set("notes")}
        />
        <ErrorText error={saving.error ?? remove.error} />
        <div className="flex items-center justify-between pt-2">
          {job ? (
            <Button
              type="button"
              variant="danger"
              disabled={remove.isPending}
              onClick={() =>
                confirm(`Delete "${job.title}"?`) &&
                remove.mutate(job.id, { onSuccess: onClose })
              }
            >
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving.isPending}>
              {saving.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

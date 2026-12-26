import { useState } from "react";
import type { Job } from "./api/types";
import { useAuthActions, useMe } from "./auth/useAuth";
import { Board } from "./board/Board";
import { JobForm } from "./board/JobForm";
import { useJobs } from "./board/useJobs";
import { ListView } from "./list/ListView";
import { Button, ErrorText } from "./ui/Field";

type Tab = "list" | "track";
const TAB_LABEL: Record<Tab, string> = { list: "Jobs", track: "Track" };

/** Logged-in layout: top bar, tabs, and the shared add/edit modal. Both tabs show the same jobs. */
export function Shell() {
  const { data: me } = useMe();
  const { logout } = useAuthActions();
  const { data: jobs = [], isLoading, error } = useJobs();
  const [tab, setTab] = useState<Tab>("list");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Job | "new" | null>(null);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-line px-6 py-3">
        <span className="font-mono text-sm text-accent">applied</span>
        <nav className="ml-4 flex gap-1" role="tablist">
          {(Object.keys(TAB_LABEL) as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-md px-3 py-1.5 text-sm transition ${
                tab === t
                  ? "bg-white/10 text-neutral-100"
                  : "text-muted hover:bg-white/5"
              }`}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </nav>
        <input
          className="ml-4 w-56 rounded-md border border-line bg-bg px-3 py-1.5 text-sm outline-none placeholder:text-neutral-600 focus:border-accent/60"
          placeholder="Search role or company"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted md:inline">
            {me?.email}
          </span>
          <Button variant="ghost" onClick={() => logout.mutate()}>
            Log out
          </Button>
          <Button onClick={() => setEditing("new")}>+ Add job</Button>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-6">
        <ErrorText error={error} />
        {isLoading ? (
          <p className="text-sm text-muted">Loading your jobs…</p>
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
        ) : tab === "list" ? (
          <ListView jobs={jobs} search={search} onOpen={setEditing} />
        ) : (
          <Board jobs={jobs} search={search} onOpen={setEditing} />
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

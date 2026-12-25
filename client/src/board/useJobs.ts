import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Job, JobInput, JobStatus } from "../api/types";
import { applyColumns, moveInColumns, toColumns } from "./columns";

export const jobsKey = ["jobs"] as const;

export function useJobs() {
  return useQuery({
    queryKey: jobsKey,
    queryFn: async () => (await api.listJobs()).jobs,
  });
}

export function useJobActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: jobsKey });

  const move = useMutation({
    mutationFn: (v: { id: string; status: JobStatus; position: number }) =>
      api.moveJob(v.id, v.status, v.position),
    // Optimistic: show the card in its new place right away, roll back if the server says no.
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: jobsKey });
      const before = qc.getQueryData<Job[]>(jobsKey);
      if (before) {
        qc.setQueryData(
          jobsKey,
          applyColumns(
            before,
            moveInColumns(toColumns(before), v.id, v.status, v.position),
          ),
        );
      }
      return { before };
    },
    onError: (_e, _v, ctx) =>
      ctx?.before && qc.setQueryData(jobsKey, ctx.before),
    onSuccess: ({ jobs }) => qc.setQueryData(jobsKey, jobs),
  });

  return {
    create: useMutation({
      mutationFn: (input: JobInput) => api.createJob(input),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: (v: { id: string; input: Partial<JobInput> }) =>
        api.updateJob(v.id, v.input),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => api.deleteJob(id),
      onSuccess: refresh,
    }),
    move,
  };
}

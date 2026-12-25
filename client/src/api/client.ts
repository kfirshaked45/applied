import type { Job, JobInput, JobStatus, User } from "./types";

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin", // send the httpOnly auth cookie
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.error?.code ?? "INTERNAL",
      data?.error?.message ??
        "Couldn't reach the server. Check your connection and try again.",
    );
  }
  return data as T;
}

export const api = {
  me: () => request<{ user: User }>("GET", "/auth/me"),
  register: (email: string, password: string) =>
    request<{ user: User }>("POST", "/auth/register", { email, password }),
  login: (email: string, password: string) =>
    request<{ user: User }>("POST", "/auth/login", { email, password }),
  logout: () => request<void>("POST", "/auth/logout"),

  listJobs: () => request<{ jobs: Job[] }>("GET", "/jobs"),
  createJob: (input: JobInput) => request<{ job: Job }>("POST", "/jobs", input),
  updateJob: (id: string, input: Partial<JobInput>) =>
    request<{ job: Job }>("PATCH", `/jobs/${id}`, input),
  moveJob: (id: string, status: JobStatus, position: number) =>
    request<{ jobs: Job[] }>("PATCH", `/jobs/${id}/move`, { status, position }),
  deleteJob: (id: string) => request<void>("DELETE", `/jobs/${id}`),
};

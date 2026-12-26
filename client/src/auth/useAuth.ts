import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, api } from "../api/client";

export const meKey = ["me"] as const;

/** The logged-in user, or null. 401 is a normal answer here, not an error. */
export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: async () => {
      try {
        return (await api.me()).user;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    staleTime: Infinity,
    retry: false,
  });
}

export function useAuthActions() {
  const qc = useQueryClient();
  const onLoggedIn = ({ user }: Awaited<ReturnType<typeof api.login>>) =>
    qc.setQueryData(meKey, user);

  return {
    login: useMutation({
      mutationFn: (v: { email: string; password: string }) =>
        api.login(v.email, v.password),
      onSuccess: onLoggedIn,
    }),
    register: useMutation({
      mutationFn: (v: { email: string; password: string }) =>
        api.register(v.email, v.password),
      onSuccess: onLoggedIn,
    }),
    logout: useMutation({
      mutationFn: api.logout,
      onSuccess: () => {
        // Order matters: first say "nobody is logged in" (this unmounts the board),
        // then drop everything else so the next user never sees these jobs.
        qc.setQueryData(meKey, null);
        qc.removeQueries({ predicate: (q) => q.queryKey[0] !== meKey[0] });
      },
    }),
  };
}

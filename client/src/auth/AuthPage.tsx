import { useState, type FormEvent } from "react";
import { Button, ErrorText, Input } from "../ui/Field";
import { useAuthActions } from "./useAuth";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, register } = useAuthActions();
  const action = mode === "login" ? login : register;

  function submit(e: FormEvent) {
    e.preventDefault();
    action.mutate({ email, password });
  }

  return (
    <main className="flex min-h-full items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-5 rounded-xl border border-line bg-panel p-8"
      >
        <div>
          <p className="font-mono text-xs text-accent">applied</p>
          <h1 className="mt-1 text-xl font-semibold text-neutral-100">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
        </div>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ErrorText error={action.error} />
        <Button type="submit" className="w-full" disabled={action.isPending}>
          {action.isPending ? "…" : mode === "login" ? "Log in" : "Sign up"}
        </Button>
        <p className="text-center text-sm text-muted">
          {mode === "login" ? "No account yet? " : "Already have one? "}
          <button
            type="button"
            className="text-accent hover:underline"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              action.reset();
            }}
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </form>
    </main>
  );
}

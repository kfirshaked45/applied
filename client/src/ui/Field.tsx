import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const base =
  "w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-600 outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20";

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted">
      {children}
    </span>
  );
}

export function Input({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <input className={base} {...props} />
    </label>
  );
}

export function TextArea({
  label,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <textarea className={`${base} min-h-24 resize-y`} dir="auto" {...props} />
    </label>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
}) {
  const styles = {
    primary: "bg-accent text-black hover:bg-accent/90",
    ghost: "text-neutral-300 hover:bg-white/5",
    danger: "text-red-400 hover:bg-red-500/10",
  }[variant];
  return (
    <button
      className={`rounded-md px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

export function ErrorText({ error }: { error: unknown }) {
  if (!error) return null;
  const message =
    error instanceof Error ? error.message : "Something went wrong.";
  return (
    <p role="alert" className="text-sm text-red-400">
      {message}
    </p>
  );
}

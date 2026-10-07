import Link from "next/link";
import type { ReactNode } from "react";

/* Shared admin styling — the site's language, tuned for working screens. */

export const LABEL = "text-[10px] tracking-[0.3em] text-ink/55";
export const FIELD =
  "w-full border-b border-ink/20 bg-transparent py-2.5 text-[15px] text-ink transition-colors placeholder:text-ink/35 focus:border-ink focus:outline-none";
export const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 px-6 text-[10px] tracking-[0.26em] transition-colors disabled:opacity-50";
export const PRIMARY = `${BUTTON} bg-ink text-ivory hover:bg-brown`;
export const SECONDARY = `${BUTTON} border border-ink/25 hover:border-ink`;

export function PageTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className={LABEL}>{eyebrow}</p>
        <h1 className="mt-4 font-display text-[clamp(2.4rem,5vw,3.5rem)] leading-none">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-[11px] tracking-[0.24em] text-ink/60 transition-colors hover:text-ink"
    >
      ← {children}
    </Link>
  );
}

export function Notice({ state }: { state: { error?: string; message?: string } }) {
  if (!state.error && !state.message) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={`border-l-2 pl-4 text-sm ${
        state.error ? "border-[#9b3b2f] text-[#9b3b2f]" : "border-ink text-ink"
      }`}
    >
      {state.error ?? state.message}
    </p>
  );
}

export function Toggle({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-1 size-4 shrink-0 cursor-pointer accent-ink"
      />
      <span>
        <span className="text-[15px]">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-ink/50">{hint}</span>}
      </span>
    </label>
  );
}

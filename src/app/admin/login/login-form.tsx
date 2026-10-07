"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { signIn, type SignInState } from "../auth-actions";

const FIELD =
  "w-full border-b border-ivory/25 bg-transparent py-3 text-[15px] text-ivory transition-colors placeholder:text-ivory/30 focus:border-ivory focus:outline-none";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {
    error: initialError,
  });

  return (
    <form action={action} className="mt-12 flex flex-col gap-7">
      <label className="flex flex-col gap-1">
        <span className="text-[10px] tracking-[0.3em] text-ivory/60">EMAIL</span>
        <input name="email" type="email" required autoComplete="username" className={FIELD} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-[10px] tracking-[0.3em] text-ivory/60">PASSWORD</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={FIELD}
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-[#e0a291]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="group mt-3 inline-flex min-h-12 items-center justify-center gap-3 bg-ivory px-7 text-[10px] tracking-[0.28em] text-ink transition-colors hover:bg-gold disabled:opacity-70"
      >
        {pending ? "SIGNING IN…" : "SIGN IN"}
        {!pending && <ArrowRight className="size-3.5" strokeWidth={1.25} />}
      </button>
    </form>
  );
}

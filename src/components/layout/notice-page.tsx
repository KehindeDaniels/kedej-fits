import type { ReactNode } from "react";
import { Navigation } from "@/components/layout/navigation";

export const NOTICE_ACTION =
  "inline-flex min-h-13 items-center justify-center px-7 text-[11px] tracking-[0.26em] transition-colors duration-300";

/** A page with one thing to say: not found, or something went wrong. */
export function NoticePage({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <main className="relative flex flex-1 flex-col bg-ink text-ivory">
      <Navigation />
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-6 pt-40 pb-24 sm:px-10 xl:px-16">
        <h1 className="max-w-[16ch] font-display text-[clamp(2.75rem,7vw,5rem)] leading-[0.98]">
          {title}
        </h1>
        <p className="mt-7 max-w-[44ch] text-[15px] leading-relaxed text-ivory/75 sm:text-base">
          {children}
        </p>
        <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
      </div>
    </main>
  );
}

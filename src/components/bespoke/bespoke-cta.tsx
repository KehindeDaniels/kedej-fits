import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ShineSweep } from "@/components/ui/shine-sweep";

/**
 * Deliberately no photography here yet — the comp shows a close-up craft/
 * hands shot we don't have (only the one hero plate, already reused for the
 * hero and collection cards). A solid field keeps this honest instead of
 * repeating that photo a third time; swap in real craft photography once
 * available and this becomes a two-column image + copy layout.
 */
export function BespokeCTA() {
  return (
    <section className="bg-brown py-24 text-ivory sm:py-32">
      <div className="mx-auto flex max-w-[1600px] px-6 sm:px-10 xl:px-16 flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-lg">
          <p data-reveal="fade" className="mb-4 text-[11px] tracking-[0.3em] text-ivory/60">
            BESPOKE
          </p>
          <h2 data-reveal="heading" className="font-display text-4xl leading-tight sm:text-5xl">
            A Personal Approach.
          </h2>
          <p data-reveal="fade" className="mt-5 max-w-[34ch] font-display text-[1.1rem] leading-snug md:text-[1.3rem] text-ivory/70">
            Your style. Your fit. Your story. Book a fitting or speak with
            our team to create something exceptional.
          </p>
        </div>

        <Link
          href="/bespoke"
          data-reveal="fade"
          className="group relative flex min-h-12 w-fit items-center gap-3 overflow-hidden border border-ivory/60 px-7 py-4 text-xs tracking-[0.2em] transition-colors hover:border-ivory hover:bg-ivory hover:text-brown"
        >
          <ShineSweep />
          <span className="relative z-10 flex items-center gap-3">
            BOOK A FITTING
            <ArrowRight className="size-4" strokeWidth={1.5} />
          </span>
        </Link>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/*
 * Same motion vocabulary as the hero entrance (globals.css):
 * power3.out, 0.6–0.9s, small rises, short staggers. Below the hero the
 * page should settle into place as it's reached, never perform.
 */

/**
 * Site-wide scroll reveals. Elements opt in with `data-reveal`, so server
 * components stay server components:
 *
 * - `heading` — each line rises out of its own mask (SplitText).
 * - `fade`    — eyebrows, copy and CTAs lift 14px and fade in, batched.
 * - `card`    — a catalogue card rises while its photo settles from a
 *               slight zoom, staggered across whatever enters together.
 * - `line`    — a hairline divider draws in from the left.
 *
 * Scrubbed (tied to the scrollbar, reversible):
 * - `words`   — intro copy brightens word by word as it's scrolled through.
 * - `unveil`  — a photograph opens from a cropped frame to full bleed.
 * - `data-parallax="<yPercent>"` — hero layers drift apart as it scrolls
 *   away (md and up); add `data-parallax-fade` to fade a layer out too.
 *
 * Triggered reveals play once. Only elements still below the fold at setup are hidden, so
 * nothing already on screen (or restored above the viewport on back
 * navigation) blinks out and back. Under prefers-reduced-motion nothing is
 * registered and the page is simply static.
 *
 * The animation library (about 50 KB) loads once the browser is idle, and not at
 * all under prefers-reduced-motion. Until it does, everything is just visible.
 */
export function ScrollReveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const root = scope.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanUp: (() => void) | undefined;
    const start = async () => {
      const setup = await import("@/components/motion/scroll-reveal-setup");
      if (!cancelled) cleanUp = setup.setUpReveals(root);
    };
    // Safari has no requestIdleCallback.
    let cancelStart: () => void;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 2000 });
      cancelStart = () => window.cancelIdleCallback(id);
    } else {
      const id = setTimeout(start, 300);
      cancelStart = () => clearTimeout(id);
    }
    return () => {
      cancelled = true;
      cancelStart();
      cleanUp?.();
    };
  }, [pathname]);

  return (
    <div ref={scope} className="contents">
      {children}
    </div>
  );
}

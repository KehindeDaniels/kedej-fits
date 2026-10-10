"use client";

import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/*
 * Same motion vocabulary as the hero entrance (use-hero-entrance.ts):
 * power3.out, 0.6–0.9s, small rises, short staggers. Below the hero the
 * page should settle into place as it's reached, never perform.
 */
const EASE = "power3.out";
const START = "top 88%";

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
 */
export function ScrollReveal({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const belowFold = (kind: string) =>
          gsap.utils
            .toArray<HTMLElement>(`[data-reveal='${kind}']`, root)
            .filter((el) => el.getBoundingClientRect().top >= window.innerHeight);

        belowFold("heading").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (split) =>
              gsap.fromTo(
                split.lines,
                { yPercent: 100 },
                {
                  yPercent: 0,
                  duration: 0.9,
                  stagger: 0.09,
                  ease: EASE,
                  scrollTrigger: { trigger: el, start: START, once: true },
                  // Restore the original markup once landed — masks would
                  // otherwise clip descenders at the headings' tight leading.
                  onComplete: () => split.revert(),
                },
              ),
          });
        });

        const fades = belowFold("fade");
        if (fades.length) gsap.set(fades, { opacity: 0, y: 14 });
        ScrollTrigger.batch(fades, {
          start: START,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.07,
              ease: EASE,
              clearProps: "opacity,transform",
            }),
        });

        // Card photos keep their own CSS hover zoom (catalogue-plate.tsx), so
        // the card moves as a whole — tweening the img would fight that
        // transition.
        const cards = belowFold("card");
        if (cards.length) gsap.set(cards, { opacity: 0, y: 28 });
        ScrollTrigger.batch(cards, {
          start: START,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.12,
              ease: EASE,
              clearProps: "opacity,transform",
            }),
        });

        /* ---- Scrubbed: progress follows the scrollbar, both ways ---- */

        // Intro copy brightens word by word as it's read down the page.
        belowFold("words").forEach((el) => {
          SplitText.create(el, {
            type: "words",
            autoSplit: true,
            onSplit: (split) =>
              gsap.fromTo(
                split.words,
                { opacity: 0.18 },
                {
                  opacity: 1,
                  stagger: 0.1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top 85%",
                    end: "bottom 50%",
                    scrub: true,
                  },
                },
              ),
          });
        });

        // A photograph opens from a cropped frame to full bleed.
        belowFold("unveil").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(12% 8% 12% 8%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 95%",
                end: "top 45%",
                scrub: true,
              },
            },
          );
        });

        const lines = belowFold("line");
        if (lines.length) gsap.set(lines, { scaleX: 0, transformOrigin: "left center" });
        ScrollTrigger.batch(lines, {
          start: START,
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              scaleX: 1,
              duration: 0.9,
              ease: EASE,
              clearProps: "transform",
            }),
        });
      });

      // Scrubbed depth as a full-height section scrolls away: each
      // `data-parallax` layer drifts by its own yPercent (bigger = further
      // back), and `data-parallax-fade` layers fade out on the way. Progress
      // 0 is the untouched layout, so nothing needs hiding up front.
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.utils
            .toArray<HTMLElement>("[data-parallax]", root)
            .forEach((el) => {
              const section = el.closest("section");
              if (!section) return;
              gsap.to(el, {
                yPercent: Number(el.dataset.parallax),
                ...(el.hasAttribute("data-parallax-fade") && { opacity: 0 }),
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: "bottom top",
                  scrub: true,
                },
              });
            });
        },
      );

      return () => mm.revert();
    },
    { scope, dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <div ref={scope} className="contents">
      {children}
    </div>
  );
}

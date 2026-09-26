"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const modelOffset = (_i: number, target: HTMLElement) =>
  target.dataset.heroFrom === "right" ? 6 : -6;

/**
 * Shared entrance choreography for the hero variants. Elements opt in via
 * `data-hero` attributes rather than per-file timelines, so desktop and
 * mobile stay visually independent (per mobileref.md) while sharing one
 * motion thesis: the models drift in from the edges they're cropped against,
 * then the headline and remaining chrome reveal behind them. Runs once on
 * mount — the hero is the first thing a visitor sees, so there's no scroll
 * relationship to key off of.
 *
 * Nav is deliberately not part of this timeline. It's `position: fixed` and
 * shared across every page, not hero-specific chrome, so it now renders
 * outside the hero's DOM entirely (see cinematic-hero.tsx) — both to escape
 * the hero section's `isolate` (which would otherwise trap its stacking
 * behind every later page section once scrolled) and to keep its behavior
 * consistent with the pages that don't have a hero at all.
 *
 * Uses explicit gsap.set(...) starting states + .to(...) rather than
 * gsap.from(...), and clears the inline styles once each tween lands. A
 * `.from()` tween infers its end state from whatever the element's current
 * computed style happens to be — in React 19 dev, effects can run twice in
 * quick succession, and if the second run reads that style mid-flight
 * through the first run's animation, it can lock in a near-invisible end
 * state permanently. Explicit set+to targets are immune to that: a
 * re-triggered run just replays the same fixed values.
 *
 * Reduced motion drops the spatial slide entirely and cross-fades instead,
 * per the brief's requirement that `prefers-reduced-motion` degrade to a
 * static/simplified experience rather than disable feedback outright.
 */
export function useHeroEntrance<T extends HTMLElement>() {
  const scope = useRef<T | null>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const models = root.querySelectorAll<HTMLElement>("[data-hero='model']");
      const headlineLines = root.querySelectorAll<HTMLElement>(
        "[data-hero='headline'] > *",
      );
      const reveals = root.querySelectorAll<HTMLElement>("[data-hero='reveal']");

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        gsap.set([models, headlineLines, reveals], { opacity: 0 });
        gsap.to([models, headlineLines, reveals], {
          opacity: 1,
          duration: 0.5,
          stagger: 0.04,
          ease: "power1.out",
          clearProps: "opacity",
        });
        return;
      }

      gsap.set(models, { opacity: 0, xPercent: modelOffset });
      gsap.set(headlineLines, { opacity: 0, y: 28 });
      gsap.set(reveals, { opacity: 0, y: 14 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(models, {
        opacity: 1,
        xPercent: 0,
        duration: 0.9,
        stagger: 0.12,
        clearProps: "opacity,transform",
      })
        .to(
          headlineLines,
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.09,
            clearProps: "opacity,transform",
          },
          "-=0.55",
        )
        .to(
          reveals,
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.07,
            clearProps: "opacity,transform",
          },
          "-=0.45",
        );
    },
    { scope },
  );

  return scope;
}

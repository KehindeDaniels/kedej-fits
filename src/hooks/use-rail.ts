"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface RailState {
  /** Content is wider than the viewport — arrows are worth showing. */
  overflow: boolean;
  canPrev: boolean;
  canNext: boolean;
  /** Scroll position, 0–1. */
  progress: number;
  /** Visible share of the content, 0–1 — the progress thumb's width. */
  visible: number;
}

const INITIAL: RailState = {
  overflow: false,
  canPrev: false,
  canNext: false,
  progress: 0,
  visible: 1,
};

/**
 * Native horizontal scroller (touch swipe, trackpad, keyboard focus all work
 * for free) with arrow stepping by one item. Items opt in with
 * `data-rail-item`.
 */
export function useRail<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState(INITIAL);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const next: RailState = {
        overflow: max > 2,
        canPrev: el.scrollLeft > 2,
        canNext: el.scrollLeft < max - 2,
        progress: max > 0 ? el.scrollLeft / max : 0,
        visible: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
      };
      setState((prev) =>
        prev.overflow === next.overflow &&
        prev.canPrev === next.canPrev &&
        prev.canNext === next.canNext &&
        Math.abs(prev.progress - next.progress) < 0.005 &&
        Math.abs(prev.visible - next.visible) < 0.005
          ? prev
          : next,
      );
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const step = useCallback((direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const item = el.querySelector<HTMLElement>("[data-rail-item]");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const distance = item ? item.offsetWidth + gap : el.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * distance, behavior: reduce ? "auto" : "smooth" });
  }, []);

  return { ref, step, state };
}

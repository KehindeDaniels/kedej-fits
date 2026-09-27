"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { CRAFT_STAGES } from "@/lib/data/craft-collections";

/** Divider positions as fractions of stage width. `rest` shows the fabric
 * dominant with the garment half-revealed (as in the approved comp); `min`
 * clears the fabric off the garment entirely; `max` covers it. */
interface Geometry {
  min: number;
  rest: number;
  max: number;
}

const DESKTOP: Geometry = { min: 0.295, rest: 0.585, max: 0.84 };
const MOBILE: Geometry = { min: 0.04, rest: 0.54, max: 0.96 };

/** Reveal progress (0 = rest, 1 = garment fully revealed) for each stage. */
const STAGE_ANCHORS = [0, 0.24, 0.42, 0.6, 0.78, 1];

const INTRO_OFFSET = 0.14;

const geometry = () =>
  window.matchMedia("(min-width: 768px)").matches ? DESKTOP : MOBILE;

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

const progressAt = (split: number, g: Geometry) =>
  clamp((g.rest - split) / (g.rest - g.min), 0, 1);

const splitAt = (progress: number, g: Geometry) =>
  g.rest - progress * (g.rest - g.min);

function stageAt(progress: number) {
  let nearest = 0;
  for (let i = 1; i < STAGE_ANCHORS.length; i++) {
    if (
      Math.abs(STAGE_ANCHORS[i] - progress) <
      Math.abs(STAGE_ANCHORS[nearest] - progress)
    ) {
      nearest = i;
    }
  }
  return nearest;
}

/**
 * Drives the fabric/garment divider. Position lives in a ref and a `--split`
 * CSS variable on the stage, so dragging never re-renders React — only
 * crossing into a new craft stage does.
 */
export function useCraftSplit() {
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const split = useRef(DESKTOP.rest);
  const tween = useRef(0);
  const moveFrame = useRef(0);
  const pending = useRef(0);
  const drag = useRef({ active: false, moved: false, startX: 0, offset: 0 });
  const stageIndexRef = useRef(0);
  const [stageIndex, setStageIndex] = useState(0);

  const apply = useCallback((value: number) => {
    const g = geometry();
    const x = clamp(value, g.min, g.max);
    split.current = x;
    stageRef.current?.style.setProperty("--split", `${x * 100}%`);
    handleRef.current?.setAttribute("aria-valuenow", String(Math.round(x * 100)));
    const next = stageAt(progressAt(x, g));
    if (next !== stageIndexRef.current) {
      stageIndexRef.current = next;
      setStageIndex(next);
    }
  }, []);

  const animateTo = useCallback(
    (
      target: number,
      duration: number,
      ease: (t: number) => number = easeInOutCubic,
      onDone?: () => void,
    ) => {
      cancelAnimationFrame(tween.current);
      if (duration <= 0 || reducedMotion()) {
        apply(target);
        onDone?.();
        return;
      }
      const from = split.current;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        apply(from + (target - from) * ease(t));
        if (t < 1) tween.current = requestAnimationFrame(step);
        else onDone?.();
      };
      tween.current = requestAnimationFrame(step);
    },
    [apply],
  );

  // Park the fabric slightly over the garment before first paint, so the
  // scroll-in draw-back starts from there instead of jumping.
  useLayoutEffect(() => {
    const g = geometry();
    apply(reducedMotion() ? g.rest : g.rest + INTRO_OFFSET);
  }, [apply]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        animateTo(geometry().rest, 1600, easeOutQuart);
      },
      { threshold: 0.35 },
    );
    observer.observe(stage);

    const query = window.matchMedia("(min-width: 768px)");
    const onBreakpoint = (e: MediaQueryListEvent) => {
      const from = e.matches ? MOBILE : DESKTOP;
      apply(splitAt(progressAt(split.current, from), geometry()));
    };
    query.addEventListener("change", onBreakpoint);

    return () => {
      observer.disconnect();
      query.removeEventListener("change", onBreakpoint);
      cancelAnimationFrame(tween.current);
      cancelAnimationFrame(moveFrame.current);
    };
  }, [animateTo, apply]);

  const fractionAt = (clientX: number) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return (clientX - rect.left) / rect.width;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const g = geometry();
    const x = fractionAt(e.clientX);
    const onHandle = handleRef.current?.contains(e.target as Node) ?? false;
    // Outside the working band the stage belongs to the copy columns.
    if (!onHandle && (x < g.min - 0.03 || x > g.max + 0.03)) return;

    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      offset: onHandle ? split.current - x : 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.dragging = "true";
    if (onHandle) cancelAnimationFrame(tween.current);
    else animateTo(x, 420, easeOutQuart);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    if (!d.moved && Math.abs(e.clientX - d.startX) < 4) return;
    if (!d.moved) {
      d.moved = true;
      cancelAnimationFrame(tween.current);
    }
    pending.current = fractionAt(e.clientX) + d.offset;
    if (!moveFrame.current) {
      moveFrame.current = requestAnimationFrame(() => {
        moveFrame.current = 0;
        apply(pending.current);
      });
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    drag.current.active = false;
    delete e.currentTarget.dataset.dragging;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onHandleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const g = geometry();
    const moves: Record<string, () => void> = {
      ArrowLeft: () => apply(split.current - 0.025),
      ArrowDown: () => apply(split.current - 0.025),
      ArrowRight: () => apply(split.current + 0.025),
      ArrowUp: () => apply(split.current + 0.025),
      PageDown: () => animateTo(split.current - 0.1, 360),
      PageUp: () => animateTo(split.current + 0.1, 360),
      Home: () => animateTo(g.min, 700),
      End: () => animateTo(g.max, 700),
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    move();
  };

  const goToStage = useCallback(
    (index: number) => {
      animateTo(splitAt(STAGE_ANCHORS[index], geometry()), 900);
    },
    [animateTo],
  );

  /** The fabric sweeps a little further over the garment, then draws back to
   * rest — played when switching collection, under the crossfade. */
  const sweep = useCallback(() => {
    const g = geometry();
    animateTo(g.rest + INTRO_OFFSET * 0.7, 420, easeInOutCubic, () =>
      animateTo(g.rest, 1200, easeOutQuart),
    );
  }, [animateTo]);

  return {
    stageRef,
    handleRef,
    stageIndex,
    stageLabel: CRAFT_STAGES[stageIndex],
    goToStage,
    sweep,
    stageHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
    onHandleKeyDown,
  };
}

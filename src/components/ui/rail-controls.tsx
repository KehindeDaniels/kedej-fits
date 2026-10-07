"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

type Tone = "light" | "dark";

const ARROW_TONE: Record<Tone, string> = {
  light:
    "border-ink/30 text-ink hover:border-ink hover:bg-ink/5 focus-visible:outline-ink",
  dark: "border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory/10 focus-visible:outline-ivory",
};

export function RailArrows({
  tone,
  controls,
  label,
  canPrev,
  canNext,
  onStep,
  className = "",
}: {
  tone: Tone;
  /** id of the scroller these arrows drive. */
  controls: string;
  label: string;
  canPrev: boolean;
  canNext: boolean;
  onStep: (direction: 1 | -1) => void;
  className?: string;
}) {
  const button = `flex size-12 items-center justify-center rounded-full border transition-[color,background-color,border-color,opacity] duration-300 focus-visible:outline-1 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-30 xl:size-14 ${ARROW_TONE[tone]}`;
  return (
    <div className={`flex items-center gap-3 xl:gap-4 ${className}`}>
      <button
        type="button"
        aria-controls={controls}
        aria-label={`Previous ${label}`}
        disabled={!canPrev}
        onClick={() => onStep(-1)}
        className={button}
      >
        <ArrowLeft className="size-4.5" strokeWidth={1.25} />
      </button>
      <button
        type="button"
        aria-controls={controls}
        aria-label={`Next ${label}`}
        disabled={!canNext}
        onClick={() => onStep(1)}
        className={button}
      >
        <ArrowRight className="size-4.5" strokeWidth={1.25} />
      </button>
    </div>
  );
}

/** Hairline scroll indicator — the touch counterpart to the arrows. */
export function RailProgress({
  tone,
  progress,
  visible,
  className = "",
}: {
  tone: Tone;
  progress: number;
  visible: number;
  className?: string;
}) {
  const width = Math.max(visible, 0.12) * 100;
  return (
    <div
      aria-hidden
      className={`relative h-px overflow-hidden ${tone === "light" ? "bg-ink/15" : "bg-ivory/15"} ${className}`}
    >
      <div
        className={`absolute inset-y-0 left-0 ${tone === "light" ? "bg-ink" : "bg-ivory"}`}
        style={{
          width: `${width}%`,
          transform: `translateX(${(progress * (100 - width) * 100) / width}%)`,
        }}
      />
    </div>
  );
}

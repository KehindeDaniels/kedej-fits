"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { CraftStage } from "@/components/craft/craft-stage";
import {
  CRAFT_COLLECTIONS,
  CRAFT_STAGES,
  type CraftCollection,
} from "@/lib/data/craft-collections";
import { useCraftSplit } from "@/hooks/use-craft-split";

const pad = (n: number) => String(n).padStart(2, "0");

const INTRO =
  "More than clothing — a journey of craftsmanship, culture and character. Drag the line to see how it comes together.";

export function CollectionCraftSection({
  collections = CRAFT_COLLECTIONS,
}: {
  collections?: CraftCollection[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(() => new Set([0]));
  const split = useCraftSplit();

  const count = collections.length;
  const current = collections[active];
  const prev = (active - 1 + count) % count;
  const next = (active + 1) % count;

  const warm = (index: number) =>
    setMounted((set) => (set.has(index) ? set : new Set(set).add(index)));

  // Other collections load only once this section is near, and idle.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(
          () => setMounted(new Set(collections.map((_, i) => i))),
          1500,
        );
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [collections]);

  const show = (index: number) => {
    warm(index);
    // A freshly mounted layer needs a frame at opacity 0 to crossfade in.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setActive(index);
        split.sweep();
      }),
    );
  };

  const controls = (size: string) => (
    <div className="flex items-center gap-3 md:gap-4">
      <CircleButton
        size={size}
        label={`Previous collection: ${collections[prev].title}`}
        onClick={() => show(prev)}
        onIntent={() => warm(prev)}
      >
        <ArrowLeft className="size-4.5" strokeWidth={1.25} />
      </CircleButton>
      <CircleButton
        size={size}
        label={`Next collection: ${collections[next].title}`}
        onClick={() => show(next)}
        onIntent={() => warm(next)}
      >
        <ArrowRight className="size-4.5" strokeWidth={1.25} />
      </CircleButton>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="craft"
      aria-labelledby="craft-heading"
      className="relative overflow-hidden bg-[#0c0a08] text-ivory md:h-[max(100svh,720px)]"
    >
      <p className="sr-only" aria-live="polite">
        {`${current.title} collection, ${active + 1} of ${count}`}
      </p>

      {/* ---------------- Mobile: category → title → visual → stages → CTA */}
      <div className="px-6 pt-24 pb-9 sm:px-10 md:hidden">
        <p className="text-[11px] tracking-[0.34em] text-ivory/65">OUR CRAFT</p>
        <h2 className="mt-5 font-display text-[clamp(2.75rem,12.5vw,3.75rem)] leading-[0.95] tracking-[-0.01em]">
          From Fabric
          <br />
          to Form.
        </h2>
        <p className="mt-5 max-w-88 font-display text-[1.1rem] leading-snug text-ivory/75">
          {INTRO}
        </p>
      </div>

      <div className="flex items-end justify-between px-6 pb-5 sm:px-10 md:hidden">
        <div key={current.id} className="craft-swap">
          <p className="text-[11px] tracking-[0.3em] text-ivory/55 tabular-nums">
            <span className="text-ivory">{pad(active + 1)}</span> / {pad(count)}
          </p>
          <h3 className="mt-2 font-display text-[2.1rem] leading-none tracking-[0.06em] uppercase">
            {current.title}
          </h3>
        </div>
        {controls("size-11")}
      </div>

      <CraftStage
        collections={collections}
        active={active}
        mounted={mounted}
        stageRef={split.stageRef}
        handleRef={split.handleRef}
        stageLabel={split.stageLabel}
        handlers={split.stageHandlers}
        onHandleKeyDown={split.onHandleKeyDown}
      />

      <div className="px-6 pt-7 pb-16 sm:px-10 md:hidden">
        <StageDots
          stageIndex={split.stageIndex}
          onSelect={split.goToStage}
        />
        <p className="mt-3 text-center text-[11px] tracking-[0.24em] text-ivory/70 uppercase tabular-nums">
          {pad(split.stageIndex + 1)} — {split.stageLabel}
        </p>

        <div className="mt-10 flex items-end justify-between gap-6 border-t border-ivory/15 pt-7">
          <p key={current.id} className="craft-swap font-display text-[1.6rem] leading-[1.08]">
            {current.tagline[0]}
            <br />
            {current.tagline[1]}
          </p>
          <ExploreLink collection={current} />
        </div>
      </div>

      {/* ---------------- Desktop: copy | full-bleed stage | process */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
        <div className="absolute top-[13vh] left-[5vw] w-[min(31vw,31rem)]">
          <p className="text-[11px] tracking-[0.34em] text-ivory/75">OUR CRAFT</p>
          <h2
            id="craft-heading"
            className="mt-7 font-display text-[clamp(3.4rem,5.4vw,6rem)] leading-[0.95] tracking-[-0.015em]"
          >
            From Fabric
            <br />
            to Form.
          </h2>
          <p className="mt-7 max-w-92 font-display text-[clamp(1.15rem,1.35vw,1.45rem)] leading-[1.35] text-ivory/80">
            {INTRO}
          </p>
          <span className="mt-10 block h-px w-20 bg-ivory/40" />
          <div className="mt-8 flex items-center gap-12">
            <p className="text-[11px] tracking-[0.3em] text-ivory/55 tabular-nums">
              <span className="text-ivory">{pad(active + 1)}</span> / {pad(count)}
            </p>
            <div className="pointer-events-auto">{controls("size-14")}</div>
          </div>
        </div>

        <a
          href="#collections"
          className="pointer-events-auto absolute bottom-[6vh] left-[5vw] flex flex-col gap-4 text-[11px] leading-[2.3] tracking-[0.34em] text-ivory/65 transition-colors hover:text-ivory [@media(max-height:820px)]:hidden"
        >
          <span>
            SCROLL
            <br />
            TO
            <br />
            EXPLORE
          </span>
          <span className="flex w-11 flex-col items-center gap-3">
            <span className="h-8 w-px bg-ivory/40" />
            <span className="flex size-11 items-center justify-center rounded-full border border-ivory/50">
              <ArrowDown
                className="size-4 animate-[scroll-bounce_1.8s_ease-in-out_infinite] motion-reduce:animate-none"
                strokeWidth={1.25}
              />
            </span>
          </span>
        </a>

        <div className="absolute top-[14vh] right-[4.5vw] w-[clamp(13rem,15vw,17rem)]">
          <div key={current.id} className="craft-swap">
            <p className="flex items-center gap-3 text-[11px] tracking-[0.3em] text-ivory/70 tabular-nums">
              <span className="h-5 w-px bg-ivory/50" />
              {pad(active + 1)}
              <span className="h-px w-4 bg-ivory/50" />
            </p>
            <h3 className="mt-6 font-display text-[clamp(2.2rem,2.7vw,3rem)] leading-none tracking-[0.06em] uppercase">
              {current.title}
            </h3>
            <p className="mt-6 font-display text-[clamp(1.5rem,1.85vw,2.05rem)] leading-[1.08]">
              {current.tagline[0]}
              <br />
              {current.tagline[1]}
            </p>
          </div>
          <span className="mt-9 block h-px w-16 bg-ivory/40" />

          <StageList
            stageIndex={split.stageIndex}
            onSelect={split.goToStage}
          />

          <div className="pointer-events-auto mt-14">
            <ExploreLink collection={current} />
          </div>
        </div>
      </div>
    </section>
  );
}

function CircleButton({
  size,
  label,
  onClick,
  onIntent,
  children,
}: {
  size: string;
  label: string;
  onClick: () => void;
  onIntent: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onPointerEnter={onIntent}
      onFocus={onIntent}
      className={`${size} flex items-center justify-center rounded-full border border-ivory/45 text-ivory transition-colors duration-300 hover:border-ivory hover:bg-ivory/10 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory`}
    >
      {children}
    </button>
  );
}

function StageList({
  stageIndex,
  onSelect,
}: {
  stageIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ol className="pointer-events-auto relative mt-10 flex flex-col gap-5">
      <span
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-1 w-px bg-ivory/20"
      />
      <span
        aria-hidden="true"
        className="absolute top-2 left-1 w-px bg-ivory/70 transition-[height] duration-700 ease-out"
        style={{ height: `calc((100% - 1rem) * ${stageIndex / (CRAFT_STAGES.length - 1)})` }}
      />
      {CRAFT_STAGES.map((stage, i) => {
        const isActive = i === stageIndex;
        return (
          <li key={stage}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={isActive ? "step" : undefined}
              className="group hit-area flex items-center gap-5 text-left text-[13px] tracking-[0.02em] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory"
            >
              <span
                className={`relative size-2.25 rounded-full transition-colors duration-500 ${
                  isActive
                    ? "bg-ivory outline-1 outline-offset-3 outline-ivory/45"
                    : i < stageIndex
                      ? "bg-ivory/70"
                      : "bg-taupe/70 group-hover:bg-ivory/70"
                }`}
              />
              <span
                className={`transition-colors duration-500 ${
                  isActive
                    ? "text-ivory"
                    : "text-ivory/50 group-hover:text-ivory/85"
                }`}
              >
                {stage}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function StageDots({
  stageIndex,
  onSelect,
}: {
  stageIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ol className="relative flex justify-between">
      <span
        aria-hidden="true"
        className="absolute top-1/2 right-5.5 left-5.5 h-px bg-ivory/20"
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-5.5 h-px bg-ivory/70 transition-[width] duration-700 ease-out"
        style={{ width: `calc((100% - 2.75rem) * ${stageIndex / (CRAFT_STAGES.length - 1)})` }}
      />
      {CRAFT_STAGES.map((stage, i) => {
        const isActive = i === stageIndex;
        return (
          <li key={stage} className="relative">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-label={stage}
              aria-current={isActive ? "step" : undefined}
              className="flex size-11 items-center justify-center"
            >
              <span
                className={`size-2.25 rounded-full transition-colors duration-500 ${
                  isActive
                    ? "bg-ivory outline-1 outline-offset-3 outline-ivory/45"
                    : i < stageIndex
                      ? "bg-ivory/70"
                      : "bg-taupe"
                }`}
              />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function ExploreLink({ collection }: { collection: CraftCollection }) {
  return (
    <Link
      key={collection.id}
      href={collection.href}
      className="craft-swap group hit-area inline-flex shrink-0 items-center gap-4 border-b border-ivory/30 pb-2.5 text-[11px] tracking-[0.3em] text-ivory uppercase transition-colors hover:border-ivory"
    >
      {collection.cta}
      <ArrowRight
        className="size-4 transition-transform duration-300 group-hover:translate-x-1"
        strokeWidth={1.25}
      />
    </Link>
  );
}

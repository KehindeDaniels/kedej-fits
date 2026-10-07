"use client";

import Image from "next/image";
import type { CSSProperties, KeyboardEvent, PointerEvent, Ref } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CraftCollection } from "@/lib/data/craft-collections";

interface CraftStageProps {
  collections: CraftCollection[];
  active: number;
  mounted: Set<number>;
  stageRef: Ref<HTMLDivElement>;
  handleRef: Ref<HTMLDivElement>;
  stageLabel: string;
  handlers: {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (e: PointerEvent<HTMLDivElement>) => void;
  };
  onHandleKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * Layer order, bottom to top: backdrop → garment (right of the divider) →
 * fabric (left of it) → divider → handle. Both layers are clipped by
 * complementary insets on `--split`, so the fabric reads as a cloth laid over
 * the finished piece rather than two photos side by side.
 */
export function CraftStage({
  collections,
  active,
  mounted,
  stageRef,
  handleRef,
  stageLabel,
  handlers,
  onHandleKeyDown,
}: CraftStageProps) {
  return (
    <div
      ref={stageRef}
      {...handlers}
      className="relative aspect-4/5 w-full touch-pan-y overflow-hidden bg-[#0c0a08] select-none [--split:54%] data-[dragging=true]:cursor-grabbing md:absolute md:inset-0 md:aspect-auto md:[--split:58.5%]"
    >
      {collections.map((c, i) =>
        mounted.has(i) ? (
          <div
            key={c.id}
            aria-hidden={i !== active}
            className="absolute inset-0 transition-opacity duration-700 ease-out"
            style={{ opacity: i === active ? 1 : 0 }}
          >
            <Image
              src={c.backdrop}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />

            <div className="absolute inset-0 [clip-path:inset(0_0_0_var(--split))]">
              <div
                className="absolute bottom-0 left-1/2 h-[calc(var(--garment-h)*0.84)] -translate-x-1/2 md:left-(--garment-x) md:h-(--garment-h)"
                style={
                  {
                    "--garment-h": `${c.garment.height}%`,
                    "--garment-x": `${c.garment.centerX ?? 58.5}%`,
                    aspectRatio: c.garment.aspect,
                  } as CSSProperties
                }
              >
                <Image
                  src={c.garment.src}
                  alt={c.garment.alt}
                  fill
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className="object-contain object-bottom"
                />
              </div>
            </div>

            <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--split))_0_0)]">
              {/* Desktop sizes the cloth by stage width (not cover), so the
                  folds keep their scale on wide, short screens. */}
              <div
                className="absolute inset-0 md:inset-auto md:bottom-0 md:left-0 md:aspect-(--fabric-aspect) md:min-h-full md:w-(--fabric-w)"
                style={
                  {
                    "--fabric-aspect": c.fabric.aspect,
                    "--fabric-w": `${c.fabric.width}%`,
                  } as CSSProperties
                }
              >
                <Image
                  src={c.fabric.src}
                  alt={c.fabric.alt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  style={{ objectPosition: c.fabric.position }}
                />
              </div>
            </div>
          </div>
        ) : null,
      )}

      {/* Legibility for the copy columns that sit over the stage on desktop. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(10,8,6,0.78)_0%,rgba(10,8,6,0.42)_26%,rgba(10,8,6,0)_44%,rgba(10,8,6,0)_76%,rgba(10,8,6,0.62)_100%)] md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-[#0c0a08]/70 to-transparent md:h-1/5"
      />

      <div className="pointer-events-none absolute inset-0 z-10 translate-x-(--split)">
        {/* The cloth's edge throws a soft shadow onto the garment beneath it. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-14 bg-linear-to-r from-black/45 to-transparent md:w-20"
        />
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-px -translate-x-1/2 bg-ivory/75"
        />

        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          aria-label="Fabric to garment reveal"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={59}
          aria-valuetext={stageLabel}
          onKeyDown={onHandleKeyDown}
          className="pointer-events-auto absolute top-1/2 left-0 flex size-14 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center in-data-[dragging=true]:cursor-grabbing gap-0.5 rounded-full border border-ivory/80 bg-brown/45 text-ivory backdrop-blur-sm transition-[scale,background-color] duration-300 hover:scale-105 hover:bg-brown/65 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory md:top-[49%] md:size-16"
        >
          <ChevronLeft className="size-3.5" strokeWidth={1.5} />
          <ChevronRight className="size-3.5" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}

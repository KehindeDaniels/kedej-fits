"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/pricing";

const STEP =
  "flex size-11 items-center justify-center transition-colors hover:bg-ink/5 disabled:opacity-30";

export function QuantityStepper({
  quantity,
  onChange,
  of,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  /** The piece's name, when there are several steppers on the page. */
  of?: string;
}) {
  const suffix = of ? ` of ${of}` : "";
  return (
    <div role="group" aria-label={`Quantity${suffix}`} className="inline-flex items-center border border-ink/20">
      <button
        type="button"
        aria-label={`Decrease quantity${suffix}`}
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 1}
        className={STEP}
      >
        <Minus className="size-3.5" strokeWidth={1.5} />
      </button>
      <span className="w-10 text-center text-sm tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity${suffix}`}
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QUANTITY}
        className={STEP}
      >
        <Plus className="size-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}

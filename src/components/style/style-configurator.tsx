"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, MessageCircle } from "lucide-react";
import type { Style } from "@/types/style";
import {
  buildEnquiryReference,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

const FABRICS = ["Premium Cotton", "Italian Wool", "Silk Blend"];
const COLOURS = ["Black", "Ivory", "Brown", "Navy"];
const SIZES = ["S", "M", "L", "XL", "XXL"];

function OptionGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs tracking-[0.25em] text-ink/50">
        {label.toUpperCase()}
      </legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option)}
              className={`border px-4 py-2 text-sm transition-colors ${
                selected
                  ? "border-ink bg-ink text-ivory"
                  : "border-ink/25 text-ink hover:border-ink/60"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function StyleConfigurator({ style }: { style: Style }) {
  const [fabric, setFabric] = useState(FABRICS[0]);
  const [colour, setColour] = useState(COLOURS[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const reference = useMemo(() => buildEnquiryReference(style), [style]);

  const whatsAppHref = useMemo(() => {
    const message = buildWhatsAppMessage(
      style,
      { fabric, colour, size, quantity, notes },
      reference,
    );
    return buildWhatsAppUrl(message);
  }, [style, fabric, colour, size, quantity, notes, reference]);

  return (
    <div className="flex flex-col gap-8">
      <OptionGroup label="Fabric" options={FABRICS} value={fabric} onChange={setFabric} />
      <OptionGroup label="Colour" options={COLOURS} value={colour} onChange={setColour} />
      <OptionGroup label="Size" options={SIZES} value={size} onChange={setSize} />

      <div>
        <p className="mb-3 text-xs tracking-[0.25em] text-ink/50">QUANTITY</p>
        <div className="inline-flex items-center border border-ink/25">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-10 items-center justify-center transition-colors hover:bg-ink/5 disabled:opacity-30"
            disabled={quantity <= 1}
          >
            <Minus className="size-3.5" strokeWidth={1.5} />
          </button>
          <span className="w-10 text-center text-sm">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="flex size-10 items-center justify-center transition-colors hover:bg-ink/5"
          >
            <Plus className="size-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="mb-3 block text-xs tracking-[0.25em] text-ink/50">
          NOTES (OPTIONAL)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Measurements, occasion, anything else we should know."
          className="w-full resize-none border border-ink/25 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-ink/35 focus:border-ink"
        />
      </div>

      <a
        href={whatsAppHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-3 bg-ink px-7 py-4 text-xs tracking-[0.2em] text-ivory transition-opacity hover:opacity-85"
      >
        <MessageCircle className="size-4" strokeWidth={1.5} />
        ORDER VIA WHATSAPP
      </a>
      <p className="-mt-4 text-center text-[11px] tracking-[0.1em] text-ink/40">
        Reference {reference} — opens WhatsApp with your selections filled in.
      </p>
    </div>
  );
}

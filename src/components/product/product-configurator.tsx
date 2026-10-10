"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useOrigin } from "@/components/whatsapp/product-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { productHref } from "@/lib/data/catalogue-utils";
import { buildConfiguredEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ProductWithCollection } from "@/types/catalogue";

const LEGEND = "mb-3 text-[11px] tracking-[0.3em] text-ink/60";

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
      <legend className={LEGEND}>{label.toUpperCase()}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="cursor-pointer border border-ink/20 px-4 py-2.5 text-[13px] transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-ivory has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink hover:border-ink/60"
          >
            <input
              type="radio"
              name={label}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Choose the details, then negotiate on WhatsApp — the message carries every
 * choice and the product link, so the conversation starts specific.
 */
export function ProductConfigurator({ product }: { product: ProductWithCollection }) {
  const { fabrics, colours, sizes } = product.options;
  const [fabric, setFabric] = useState(fabrics[0] ?? "");
  const [colour, setColour] = useState(colours[0] ?? "");
  const [size, setSize] = useState(sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const origin = useOrigin();
  const { whatsappNumber } = useSiteSettings();

  const href = buildWhatsAppUrl(
    buildConfiguredEnquiryMessage({
      name: product.name,
      collectionName: product.collection.name,
      price: product.price,
      url: origin ? `${origin}${productHref(product)}` : undefined,
      options: { fabric, colour, size, quantity, notes },
    }),
    whatsappNumber,
  );

  return (
    <div className="flex flex-col gap-8">
      {fabrics.length > 0 && (
        <OptionGroup label="Fabric" options={fabrics} value={fabric} onChange={setFabric} />
      )}
      {colours.length > 0 && (
        <OptionGroup label="Colour" options={colours} value={colour} onChange={setColour} />
      )}
      {sizes.length > 0 && (
        <OptionGroup label="Size" options={sizes} value={size} onChange={setSize} />
      )}

      <div>
        <p className={LEGEND}>QUANTITY</p>
        <div className="inline-flex items-center border border-ink/20">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            className="flex size-11 items-center justify-center transition-colors hover:bg-ink/5 disabled:opacity-30"
          >
            <Minus className="size-3.5" strokeWidth={1.5} />
          </button>
          <span className="w-10 text-center text-sm tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="flex size-11 items-center justify-center transition-colors hover:bg-ink/5"
          >
            <Plus className="size-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <label className="flex flex-col">
        <span className={LEGEND}>NOTES (OPTIONAL)</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Measurements, occasion, date you need it by…"
          className="field-sizing-content min-h-24 resize-none border-b border-ink/20 bg-transparent py-2 font-display text-[1.05rem] outline-none placeholder:text-ink/35 focus:border-ink"
        />
      </label>

      <div className="grid gap-3">
        {product.whatsappEnabled && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-13 items-center justify-center gap-3 bg-ink px-7 text-[11px] tracking-[0.26em] text-ivory transition-colors duration-300 hover:bg-brown focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <WhatsAppGlyph className="size-4 text-[#25D366]" />
            {product.price ? "NEGOTIATE ON WHATSAPP" : "ENQUIRE ON WHATSAPP"}
          </a>
        )}
        <Link
          href="/bespoke"
          className="group flex min-h-13 items-center justify-center gap-3 border border-ink/25 px-7 text-[11px] tracking-[0.26em] transition-colors duration-300 hover:border-ink focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          BOOK A FITTING
          <ArrowRight
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.25}
          />
        </Link>
      </div>
      <p className="-mt-3 text-center text-xs leading-relaxed text-ink/60">
        Opens WhatsApp with your choices filled in. Every piece is made to order.
      </p>
    </div>
  );
}

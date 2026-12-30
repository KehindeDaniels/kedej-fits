"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useBag } from "@/components/bag/bag-store";
import { QuantityStepper } from "@/components/bag/quantity-stepper";
import { useServiceMode } from "@/components/product/use-service-mode";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useOrigin } from "@/components/whatsapp/product-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { track } from "@/lib/analytics";
import { productHref, slugify } from "@/lib/data/catalogue-utils";
import {
  SERVICE_LABEL,
  availableAddOns,
  buildQuote,
  clampQuantity,
  formatNaira,
  itemName,
  type ProductPricing,
  type ServiceMode,
  type TierId,
} from "@/lib/pricing";
import { buildConfiguredEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ProductWithCollection } from "@/types/catalogue";

const LEGEND = "mb-3 text-[11px] tracking-[0.3em] text-ink/60";
const CTA =
  "flex min-h-13 items-center justify-center gap-3 bg-ink px-7 text-[11px] tracking-[0.26em] text-ivory transition-colors duration-300 hover:bg-brown focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink";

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

/** The pricing page, opened on this piece's garment, service and tier. */
function compareHref(pricing: ProductPricing, tier: TierId, mode: ServiceMode) {
  const garment = pricing.garments[0];
  const q = new URLSearchParams({
    category: slugify(garment.section || "Other"),
    type: garment.slug,
    service: mode === "sewing" ? "sewing" : "complete",
    tier,
  });
  return `/pricing?${q}#tiers`;
}

const METAL: Record<TierId, string> = {
  bronze: "metal-bronze",
  silver: "metal-silver",
  gold: "metal-gold",
};
const NUMERAL: Record<TierId, string> = { bronze: "I", silver: "II", gold: "III" };

/** A design made in one tier: that tier as a label, not a choice. */
function TierLabel({
  pricing,
  mode,
}: {
  pricing: ProductPricing;
  mode: ServiceMode;
}) {
  const t = pricing.tiers[0];
  const copy = mode === "sewing"
    ? { description: t.sewingDescription, inclusions: t.sewingInclusions }
    : { description: t.description, inclusions: t.inclusions };
  return (
    <section aria-label="Tier">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <p className="text-[11px] tracking-[0.3em] text-ink/60">CRAFTSMANSHIP</p>
        <Link
          href={compareHref(pricing, t.id, mode)}
          className="hit-area text-[11px] tracking-[0.2em] text-ink/60 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          Compare tiers
        </Link>
      </div>
      <div className="flex items-center gap-4 border border-ink/15 px-5 py-4">
        <span
          aria-hidden
          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${METAL[t.id]} font-display text-[1rem] leading-none text-ink/80 shadow-[inset_0_-2px_5px_rgb(0_0_0/0.3)]`}
        >
          {NUMERAL[t.id]}
        </span>
        <span className="min-w-0">
          <span className="block font-display text-[1.3rem] leading-none">{t.name}</span>
          {t.tagline && <span className="mt-1 block text-[12px] text-ink/65">{t.tagline}</span>}
        </span>
      </div>
      {(copy.description || copy.inclusions.length > 0) && (
        <div className="mt-4 border-l border-gold/70 pl-4">
          {copy.description && <p className="text-[13px] leading-relaxed text-ink/70">{copy.description}</p>}
          {copy.inclusions.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1.5">
              {copy.inclusions.map((item) => (
                <li key={item} className="flex gap-2 text-[13px] text-ink/75">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-brown" strokeWidth={1.5} />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Sewing only, as one switch: off = we supply the fabric, on = the customer
 * brings theirs. The price shown here (and in the header) follows it.
 */
function SewingToggle({
  mode,
  price,
  onChange,
}: {
  mode: ServiceMode;
  price?: number;
  onChange: (m: ServiceMode) => void;
}) {
  const on = mode === "sewing";
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(on ? "full" : "sewing")}
        className="flex w-full items-center gap-4 border border-ink/15 px-5 py-4 text-left transition-colors duration-300 hover:border-ink/50 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <span
          aria-hidden
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-ink" : "bg-ink/15"}`}
        >
          <span
            className={`absolute top-1 left-1 size-4 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              on ? "translate-x-5 metal-gold" : "bg-ivory shadow-[0_1px_2px_rgb(0_0_0/0.25)]"
            }`}
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px]">Sewing only</span>
          <span className="block text-[11px] leading-snug text-ink/65">
            {on ? "You bring the fabric — same design, cut and finishing" : "Off: we source the fabric to match this design"}
          </span>
        </span>
        {price != null && <span className="text-[13px] tabular-nums">{formatNaira(price)}</span>}
      </button>
      {on && (
        <p className="craft-swap mt-3 border-l border-gold/70 pl-4 text-[12px] leading-relaxed text-ink/65">
          The finished look depends on your cloth. We&rsquo;ll confirm it suits this design, and
          how much you need, before we cut.
        </p>
      )}
    </div>
  );
}

/**
 * Choose the details, then order on WhatsApp — the message carries every
 * choice, the priced breakdown and the product link, so the conversation
 * starts at the price the customer already saw.
 */
export function ProductConfigurator({ product }: { product: ProductWithCollection }) {
  const { fabrics, colours, sizes } = product.options;
  const pricing = product.pricing;
  // One tier per design; the service (and ?service= from the pricing page) is
  // shared with the header price.
  const tier = pricing?.tiers[0]?.id;
  const { mode, setMode, canToggle, price: servicePrice } = useServiceMode(product);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [fabric, setFabric] = useState(fabrics[0] ?? "");
  const [colour, setColour] = useState(colours[0] ?? "");
  const [size, setSize] = useState(sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const addToBag = useBag((s) => s.add);
  const [added, setAdded] = useState<"yes" | "full">();
  const origin = useOrigin();
  const { whatsappNumber } = useSiteSettings();

  const extras = pricing && tier ? availableAddOns(pricing, tier, mode) : [];
  const quote = pricing && tier ? buildQuote(product.name, pricing, tier, mode, addOns, quantity) : undefined;
  const tierName = pricing?.tiers.find((t) => t.id === tier)?.name;
  // A customer bringing their own cloth isn't choosing ours.
  const showFabric = fabrics.length > 0 && mode === "full";

  const href = buildWhatsAppUrl(
    buildConfiguredEnquiryMessage({
      name: product.name,
      collectionName: product.collection.name,
      price: product.price,
      quote,
      selection: quote && tierName ? `${tierName} · ${SERVICE_LABEL[mode]}` : undefined,
      url: origin ? `${origin}${productHref(product)}` : undefined,
      options: {
        fabric: showFabric ? fabric : mode === "sewing" ? "I'll bring my own" : undefined,
        colour,
        size,
        quantity,
        notes,
      },
    }),
    whatsappNumber,
  );

  // Mobile: keep the total and the order button in reach once the main one scrolls away.
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const [ctaVisible, setCtaVisible] = useState(true);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setCtaVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const enquiryStarted = () =>
    track("product_enquiry_started", {
      source: "product",
      product_id: product.id,
      collection: product.collection.slug,
      tier,
      service: pricing ? mode : undefined,
    });
  const ctaLabel = product.price ? "ORDER ON WHATSAPP" : "ENQUIRE ON WHATSAPP";

  return (
    <div className="flex flex-col gap-8">
      {pricing && tier && (
        <TierLabel pricing={pricing} mode={mode} />
      )}
      {pricing && tier && canToggle && (
        <SewingToggle mode={mode} price={servicePrice} onChange={setMode} />
      )}

      {showFabric && (
        <OptionGroup label="Fabric" options={fabrics} value={fabric} onChange={setFabric} />
      )}
      {colours.length > 0 && (
        <OptionGroup label="Colour" options={colours} value={colour} onChange={setColour} />
      )}
      {sizes.length > 0 && (
        <OptionGroup label="Size" options={sizes} value={size} onChange={setSize} />
      )}

      {extras.length > 0 && tier && (
        <fieldset>
          <legend className={LEGEND}>COMPLETE THE LOOK</legend>
          <div className="flex flex-col gap-2">
            {extras.map((item) => {
              const on = addOns.includes(item.slug);
              return (
                <label
                  key={item.slug}
                  className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-[13px] transition-colors duration-300 has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
                    on ? "border-ink" : "border-ink/15 hover:border-ink/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      setAddOns((list) =>
                        on ? list.filter((s) => s !== item.slug) : [...list, item.slug],
                      )
                    }
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={`flex size-4 shrink-0 items-center justify-center border ${
                      on ? "border-ink bg-ink text-ivory" : "border-ink/30"
                    }`}
                  >
                    {on && <Check className="size-3" strokeWidth={2} />}
                  </span>
                  <span className="flex-1">{itemName(item, tier)}</span>
                  <span className="tabular-nums text-ink/70">
                    + {formatNaira(item.prices[mode][tier]!)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <p className={LEGEND}>QUANTITY</p>
        <QuantityStepper quantity={quantity} onChange={(q) => setQuantity(clampQuantity(q))} />
      </div>

      <label className="flex flex-col">
        <span className={LEGEND}>NOTES (OPTIONAL)</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Measurements, occasion, date you need it by…"
          className="field-sizing-content min-h-24 resize-none border-b border-ink/20 bg-transparent py-2 font-display text-[1.05rem] outline-none placeholder:text-ink/65 focus:border-ink"
        />
      </label>

      {quote && (
        <section aria-label="Your order" className="border-y border-ink/15 py-6">
          <p className={LEGEND}>YOUR ORDER</p>
          <ul className="flex flex-col gap-3">
            {quote.lines.map((line) => (
              <li key={line.label} className="flex items-start justify-between gap-6 text-[13px]">
                <span>
                  {line.label}
                  {line.detail && <span className="block text-[11px] text-ink/65">{line.detail}</span>}
                </span>
                <span className="tabular-nums">{formatNaira(line.amount)}</span>
              </li>
            ))}
            {quote.quantity > 1 && (
              <li className="flex justify-between text-[13px] text-ink/60">
                <span>Quantity</span>
                <span className="tabular-nums">× {quote.quantity}</span>
              </li>
            )}
          </ul>
          <div className="mt-5 flex items-baseline justify-between gap-6 border-t border-ink/10 pt-5">
            <span className="text-[11px] tracking-[0.3em] text-ink/60">TOTAL</span>
            <span className="font-display text-[2rem] leading-none tabular-nums" aria-live="polite">
              {formatNaira(quote.total)}
            </span>
          </div>
        </section>
      )}

      <div className="grid gap-3">
        {product.whatsappEnabled && (
          <>
            <a
              ref={ctaRef}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={enquiryStarted}
              className={CTA}
            >
              <WhatsAppGlyph className="size-4 text-[#25D366]" />
              {ctaLabel}
            </a>
            <button
              type="button"
              onClick={() => {
                const before = useBag.getState().lines;
                addToBag({
                  productId: product.id,
                  mode: pricing ? mode : undefined,
                  // Only what the summary above charges for.
                  addOns: extras.filter((e) => addOns.includes(e.slug)).map((e) => e.slug),
                  fabric: (showFabric && fabric) || undefined,
                  colour: colour || undefined,
                  size: size || undefined,
                  quantity,
                });
                if (useBag.getState().lines === before) return setAdded("full");
                setAdded("yes");
                track("bag_piece_added", {
                  product_id: product.id,
                  collection: product.collection.slug,
                  tier,
                  service: pricing ? mode : undefined,
                });
              }}
              className="flex min-h-13 items-center justify-center border border-ink/25 px-7 text-[11px] tracking-[0.26em] transition-colors duration-300 hover:border-ink"
            >
              ADD TO BAG
            </button>
            <p role="status" className="text-center text-[13px] leading-relaxed text-ink/75 empty:hidden">
              {added && (
                <>
                  {added === "yes" ? "In your bag. " : "Your bag is full, so this wasn’t added. "}
                  <Link href="/bag" className="underline underline-offset-4 hover:text-ink">
                    View your bag
                  </Link>
                  {added === "yes" && notes.trim() && " Notes aren’t kept there; add them in the chat."}
                </>
              )}
            </p>
          </>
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
        {!product.whatsappEnabled
          ? "We’re not taking orders for this piece right now. Book a fitting and we’ll make something like it for you."
          : quote
            ? "Opens WhatsApp with your choices and this total filled in. Every piece is made to order."
            : "Opens WhatsApp with your choices filled in. Every piece is made to order."}
      </p>

      {quote && product.whatsappEnabled && (
        <div
          aria-hidden={ctaVisible}
          className={`fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-ivory/10 bg-ink px-5 py-3 text-ivory transition-transform duration-300 lg:hidden ${
            ctaVisible ? "translate-y-full" : "translate-y-0"
          }`}
        >
          <span className="min-w-0">
            <span className="block truncate text-[10px] tracking-[0.25em] text-ivory/60">
              {tierName?.toUpperCase()} · {SERVICE_LABEL[mode].toUpperCase()}
            </span>
            <span className="font-display text-[1.35rem] leading-tight tabular-nums">
              {formatNaira(quote.total)}
            </span>
          </span>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={ctaVisible ? -1 : 0}
            onClick={enquiryStarted}
            className="flex min-h-11 shrink-0 items-center gap-2.5 bg-ivory px-5 text-[10px] tracking-[0.24em] text-ink"
          >
            <WhatsAppGlyph className="size-4 text-[#25D366]" />
            {ctaLabel}
          </a>
        </div>
      )}
    </div>
  );
}

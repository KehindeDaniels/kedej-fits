"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useOrigin } from "@/components/whatsapp/product-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { productHref, slugify } from "@/lib/data/catalogue-utils";
import {
  SERVICE_HINT,
  SERVICE_LABEL,
  availableAddOns,
  buildQuote,
  defaultTier,
  formatNaira,
  garmentsPrice,
  isTierId,
  itemName,
  offersService,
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

/** Bronze / Silver / Gold — each row carries its own price for the chosen service. */
function TierPicker({
  pricing,
  tier,
  mode,
  onChange,
}: {
  pricing: ProductPricing;
  tier: TierId;
  mode: ServiceMode;
  onChange: (t: TierId) => void;
}) {
  const selected = pricing.tiers.find((t) => t.id === tier);
  return (
    <fieldset>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <legend className="text-[11px] tracking-[0.3em] text-ink/60">CRAFTSMANSHIP</legend>
        <Link
          href={compareHref(pricing, tier, mode)}
          className="hit-area text-[11px] tracking-[0.2em] text-ink/60 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          Compare tiers
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {pricing.tiers.map((t) => {
          const price = garmentsPrice(pricing.garments, t.id, mode);
          return (
            <label
              key={t.id}
              className={`group/tier relative flex cursor-pointer items-center gap-4 border px-5 py-4 transition-colors duration-300 has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
                t.id === tier
                  ? "border-ink bg-ink text-ivory"
                  : "border-ink/15 hover:border-ink/50"
              }`}
            >
              <input
                type="radio"
                name="tier"
                value={t.id}
                checked={t.id === tier}
                onChange={() => onChange(t.id)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                  t.id === tier ? "border-gold" : "border-ink/30"
                }`}
              >
                {t.id === tier && <span className="size-2 rounded-full bg-gold" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-[1.3rem] leading-none">{t.name}</span>
                  {t.tagline && (
                    <span
                      className={`text-[12px] ${t.id === tier ? "text-ivory/65" : "text-ink/55"}`}
                    >
                      {t.tagline}
                    </span>
                  )}
                </span>
                {t.featured && (
                  <span
                    className={`mt-1.5 block text-[9px] tracking-[0.3em] ${
                      t.id === tier ? "text-gold" : "text-brown/80"
                    }`}
                  >
                    OUR RECOMMENDATION
                  </span>
                )}
              </span>
              <span className="font-display text-[1.2rem] tabular-nums">
                {price == null ? SERVICE_LABEL[mode === "full" ? "sewing" : "full"] : formatNaira(price)}
              </span>
            </label>
          );
        })}
      </div>
      {selected && (selected.description || selected.inclusions.length > 0) && (
        <div key={selected.id} className="craft-swap mt-4 border-l border-gold/70 pl-4">
          {selected.description && (
            <p className="text-[13px] leading-relaxed text-ink/70">{selected.description}</p>
          )}
          {selected.inclusions.length > 0 && (
            <ul className="mt-2 flex flex-col gap-1.5">
              {selected.inclusions.map((item) => (
                <li key={item} className="flex gap-2 text-[13px] text-ink/75">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-brown" strokeWidth={1.5} />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </fieldset>
  );
}

function ServicePicker({
  pricing,
  tier,
  mode,
  onChange,
}: {
  pricing: ProductPricing;
  tier: TierId;
  mode: ServiceMode;
  onChange: (m: ServiceMode) => void;
}) {
  return (
    <fieldset>
      <legend className={LEGEND}>SERVICE</legend>
      <div className="grid grid-cols-2 gap-2">
        {(["full", "sewing"] as const).map((m) => {
          const price = garmentsPrice(pricing.garments, tier, m);
          return (
            <label
              key={m}
              className={`flex cursor-pointer flex-col gap-1 border px-4 py-3.5 transition-colors duration-300 has-focus-visible:outline-1 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
                m === mode ? "border-ink" : "border-ink/15 hover:border-ink/50"
              } ${price == null ? "cursor-not-allowed opacity-45" : ""}`}
            >
              <input
                type="radio"
                name="service"
                value={m}
                checked={m === mode}
                disabled={price == null}
                onChange={() => onChange(m)}
                className="sr-only"
              />
              <span className="text-[13px]">{SERVICE_LABEL[m]}</span>
              <span className="text-[11px] leading-snug text-ink/55">{SERVICE_HINT[m]}</span>
              <span className="mt-1 text-[13px] tabular-nums">
                {price == null ? "Not offered in this tier" : formatNaira(price)}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const noSubscribe = () => () => {};

function useLinkedSelection(pricing: ProductPricing | undefined) {
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => "",
  );
  if (!pricing || !search) return {};
  const q = new URLSearchParams(search);
  const t = q.get("tier");
  const tier = isTierId(t) && pricing.tiers.some((x) => x.id === t) ? t : undefined;
  const service = q.get("service");
  const want: ServiceMode | undefined =
    service === "sewing" ? "sewing" : service === "complete" || service === "full" ? "full" : undefined;
  const mode =
    want && garmentsPrice(pricing.garments, tier ?? defaultTier(pricing)!, want) != null ? want : undefined;
  return { tier, mode };
}

/**
 * Choose the details, then order on WhatsApp — the message carries every
 * choice, the priced breakdown and the product link, so the conversation
 * starts at the price the customer already saw.
 */
export function ProductConfigurator({ product }: { product: ProductWithCollection }) {
  const { fabrics, colours, sizes } = product.options;
  const pricing = product.pricing;
  // Arriving from the pricing page (?tier=gold&service=sewing) keeps that
  // selection, when this piece genuinely offers it.
  const fromLink = useLinkedSelection(pricing);
  const [tierChoice, setTier] = useState<TierId>();
  const [modeChoice, setMode] = useState<ServiceMode>();
  const tier = tierChoice ?? fromLink.tier ?? (pricing ? defaultTier(pricing) : undefined);
  const mode: ServiceMode =
    modeChoice ?? fromLink.mode ?? (pricing && !offersService(pricing, "full") ? "sewing" : "full");
  const [addOns, setAddOns] = useState<string[]>([]);
  const [fabric, setFabric] = useState(fabrics[0] ?? "");
  const [colour, setColour] = useState(colours[0] ?? "");
  const [size, setSize] = useState(sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const origin = useOrigin();
  const { whatsappNumber } = useSiteSettings();

  // Switching tier keeps the service when that tier offers it.
  const chooseTier = (t: TierId) => {
    setTier(t);
    if (pricing && garmentsPrice(pricing.garments, t, mode) == null) {
      setMode(mode === "full" ? "sewing" : "full");
    }
  };

  const sewing = pricing && tier ? offersService(pricing, "sewing") : false;
  const extras = pricing && tier ? availableAddOns(pricing, tier, mode) : [];
  const quote = pricing && tier ? buildQuote(pricing, tier, mode, addOns, quantity) : undefined;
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

  const ctaLabel = product.price ? "MAKE IT YOURS" : "ENQUIRE ON WHATSAPP";

  return (
    <div className="flex flex-col gap-8">
      {pricing && tier && (
        <TierPicker pricing={pricing} tier={tier} mode={mode} onChange={chooseTier} />
      )}
      {pricing && tier && sewing && (
        <ServicePicker pricing={pricing} tier={tier} mode={mode} onChange={setMode} />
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

      {quote && (
        <section aria-label="Your order" className="border-y border-ink/15 py-6">
          <p className={LEGEND}>YOUR ORDER</p>
          <ul className="flex flex-col gap-3">
            {quote.lines.map((line) => (
              <li key={line.label} className="flex items-start justify-between gap-6 text-[13px]">
                <span>
                  {line.label}
                  {line.detail && <span className="block text-[11px] text-ink/55">{line.detail}</span>}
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
          <a ref={ctaRef} href={href} target="_blank" rel="noopener noreferrer" className={CTA}>
            <WhatsAppGlyph className="size-4 text-[#25D366]" />
            {ctaLabel}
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
        {quote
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

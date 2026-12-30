"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ProductCard } from "@/components/collection/product-card";
import { useSiteSettings } from "@/components/site-settings-provider";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { track } from "@/lib/analytics";
import { SERVICE_HINT, formatNaira, type ServiceMode, type TierId } from "@/lib/pricing";
import {
  SERVICES,
  findCategory,
  matchingResults,
  normalizeSelection,
  parseSelection,
  pricedTiers,
  rateClaim,
  selectionQuery,
  type Category,
  type ExplorerData,
  type ExplorerTier,
  type GarmentType,
  type ResultCard,
  type Selection,
} from "@/lib/pricing-explorer";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const SIZES = "(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

const SERVICE_TITLE: Record<ServiceMode, string> = {
  full: "Complete Outfit",
  sewing: "Sewing Only",
};

const STEP = "text-[11px] tracking-[0.34em]";
const FOCUS_DARK = "focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ivory";
const FOCUS_LIGHT = "focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

/** The query string once hydrated; the server renders the default selection. */
function useSearch() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
}

function StepHeading({ n, children, id }: { n: string; children: string; id?: string }) {
  return (
    <h2 id={id} className={`${STEP} flex items-center gap-4 text-gold`}>
      <span className="tabular-nums">{n}</span>
      <span aria-hidden className="h-px w-8 bg-gold/50" />
      <span className="text-ivory/70">{children}</span>
    </h2>
  );
}

// ---- 01 Garment ------------------------------------------------------------

function CategoryTabs({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
}) {
  // Keep the chosen tab in view on narrow screens (e.g. arriving on ?category=senator),
  // scrolling only the tab row — never the page.
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !tab) return;
    const left = tab.offsetLeft; // the row is the tab's offset parent
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: Math.max(0, left - 24) });
    }
  }, [value]);

  return (
    <div
      ref={rowRef}
      className="relative -mx-6 overflow-x-auto px-6 [scrollbar-width:none] sm:-mx-10 sm:px-10 xl:mx-0 xl:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-x-8 border-b border-ivory/10 sm:gap-x-11">
        {categories.map((c) => {
          const on = c.id === value;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onChange(c.id)}
                className={`relative block min-h-13 pb-4 font-display text-[1.6rem] leading-none whitespace-nowrap transition-colors duration-300 sm:text-[2rem] ${FOCUS_DARK} ${
                  on ? "text-ivory" : "text-ivory/60 hover:text-ivory/75"
                }`}
              >
                {c.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 -bottom-px h-px origin-left bg-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    on ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TypeChips({
  types,
  value,
  onChange,
}: {
  types: GarmentType[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Garment type">
      {types.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(t.id)}
            className={`flex min-h-11 items-center gap-2.5 border px-5 text-[13px] transition-colors duration-300 ${FOCUS_DARK} ${
              on ? "border-gold text-ivory" : "border-ivory/20 text-ivory/65 hover:border-ivory/50 hover:text-ivory"
            }`}
          >
            {on && <Check aria-hidden className="size-3.5 text-gold" strokeWidth={1.5} />}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

// ---- 02 Service ------------------------------------------------------------

function ServiceCards({
  type,
  value,
  onChange,
}: {
  type: GarmentType;
  value: ServiceMode;
  onChange: (m: ServiceMode) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Service type">
      {SERVICES.map((m) => {
        const offered = type.services.includes(m);
        const on = offered && m === value;
        return (
          <button
            key={m}
            type="button"
            aria-pressed={on}
            disabled={!offered}
            onClick={() => onChange(m)}
            className={`flex items-start gap-4 border px-5 py-5 text-left transition-colors duration-300 sm:px-6 sm:py-6 ${FOCUS_DARK} ${
              on
                ? "border-gold bg-ivory/[0.04]"
                : offered
                  ? "border-ivory/15 hover:border-ivory/45"
                  : "cursor-not-allowed border-ivory/10 opacity-50"
            }`}
          >
            <span
              aria-hidden
              className={`mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border ${
                on ? "border-gold" : "border-ivory/30"
              }`}
            >
              {on && <span className="size-2 rounded-full bg-gold" />}
            </span>
            <span>
              <span className="block font-display text-[1.35rem] leading-tight">{SERVICE_TITLE[m]}</span>
              <span className="mt-1.5 block text-[13px] leading-relaxed text-ivory/60">
                {offered ? SERVICE_HINT[m] : "Not available for this garment"}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---- 03 Tiers --------------------------------------------------------------

const METAL: Record<TierId, string> = {
  bronze: "metal-bronze",
  silver: "metal-silver",
  gold: "metal-gold",
};
const NUMERAL: Record<TierId, string> = { bronze: "I", silver: "II", gold: "III" };

/**
 * One tier, as a pricing card: medallion, name, starting rate, then what you
 * get. "What you get" lists the owner's approved inclusions for this service
 * first (gold checks), then only facts the site already stands behind —
 * nothing here is invented copy.
 */
function TierCard({
  data,
  tier,
  type,
  service,
  selected,
  onSelect,
}: {
  data: ExplorerData;
  tier: ExplorerTier;
  type: GarmentType;
  service: ServiceMode;
  selected: boolean;
  onSelect: () => void;
}) {
  const claim = rateClaim(data, type, service, tier.id);
  const { description, inclusions } = tier.copy[service];
  if (!claim) return null;
  const facts = [
    service === "full" ? "Fabric sourced by us, tailored for you" : "Tailoring for the fabric you bring",
    "Made to order",
    claim.designs
      ? `${claim.designs} catalogue ${claim.designs === 1 ? "design" : "designs"} in ${tier.name}`
      : null,
    "Order directly on WhatsApp",
  ].filter((f): f is string => !!f);

  return (
    <li className="flex w-[84%] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none">
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={`group gloss-surface relative flex w-full flex-col overflow-hidden border px-7 pt-9 pb-7 text-left transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8 xl:px-10 ${FOCUS_DARK} ${
          selected
            ? "border-gold/80 shadow-[0_32px_80px_-36px_var(--brand-gold)] md:-translate-y-2"
            : "border-ivory/12 hover:border-ivory/35 md:hover:-translate-y-1"
        }`}
      >
        {/* Polished metal edge, and the light that crosses the card. */}
        <span aria-hidden className={`absolute inset-x-0 top-0 h-[3px] ${METAL[tier.id]} ${selected ? "" : "opacity-60"}`} />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-ivory/[0.09] to-transparent transition-transform duration-[1200ms] ease-out group-hover:translate-x-[300%] motion-reduce:hidden"
        />
        {selected && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-ivory/[0.07] to-transparent animate-[cta-sheen_6s_ease-in-out_infinite] motion-reduce:hidden"
          />
        )}
        {selected && (
          <span aria-hidden className="absolute top-5 right-5 flex size-6 items-center justify-center rounded-full metal-gold text-ink">
            <Check className="size-3.5" strokeWidth={2.25} />
          </span>
        )}

        <span className="relative flex flex-col items-center text-center">
          <span
            aria-hidden
            className={`flex size-14 items-center justify-center rounded-full ${METAL[tier.id]} font-display text-[1.25rem] leading-none text-ink/80 shadow-[inset_0_-2px_6px_rgb(0_0_0/0.35),0_8px_20px_-8px_rgb(0_0_0/0.8)] ring-1 ring-ivory/20`}
          >
            {NUMERAL[tier.id]}
          </span>
          <span className="mt-5 font-display text-[2rem] leading-none">{tier.name}</span>
          {tier.tagline && <span className="mt-2 text-[13px] text-ivory/60">{tier.tagline}</span>}

          <span className="mt-8 text-[10px] tracking-[0.3em] text-ivory/60">
            {claim.label === "From" ? "STARTING FROM" : "BASE RATE"}
          </span>
          <span className="mt-2.5 font-display text-[clamp(2.4rem,3.6vw,3.25rem)] leading-none tabular-nums">
            {formatNaira(claim.rate)}
          </span>
          <span className="mt-2 text-[12px] text-ivory/60">
            {type.label} · {SERVICE_TITLE[service].toLowerCase()}
          </span>
        </span>

        <span aria-hidden className="relative mt-8 h-px w-full bg-gradient-to-r from-transparent via-ivory/20 to-transparent" />

        <span className="relative mt-7 block">
          <span className="block text-[10px] tracking-[0.3em] text-ivory/60">WHAT YOU GET</span>
          {description && (
            <span className="mt-4 block text-[14px] leading-relaxed text-ivory/75">{description}</span>
          )}
          <span className="mt-4 flex flex-col gap-3.5">
            {inclusions.map((item) => (
              <span key={item} className="flex gap-3 text-[14px] leading-snug text-ivory/90">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.5} />
                {item}
              </span>
            ))}
            {facts.map((item) => (
              <span key={item} className="flex gap-3 text-[14px] leading-snug text-ivory/70">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ivory/60" strokeWidth={1.5} />
                {item}
              </span>
            ))}
          </span>
        </span>

        <span className="relative mt-auto block pt-9">
          <span
            className={`flex min-h-12 w-full items-center justify-center gap-2.5 text-[11px] tracking-[0.24em] transition-colors duration-300 ${
              selected
                ? "metal-gold text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.4)]"
                : "border border-ivory/25 text-ivory/85 group-hover:border-ivory group-hover:text-ivory"
            }`}
          >
            {selected ? (
              <>
                <Check aria-hidden className="size-3.5" strokeWidth={2} />
                SELECTED
              </>
            ) : (
              <>
                EXPLORE {tier.name.toUpperCase()} FITS
                <ArrowRight
                  aria-hidden
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.25}
                />
              </>
            )}
          </span>
        </span>
      </button>
    </li>
  );
}

function TierComparison({ tiers, service }: { tiers: ExplorerTier[]; service: ServiceMode }) {
  return (
    <details className="group/cmp mt-6 border-t border-ivory/10">
      <summary
        className={`flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 text-[11px] tracking-[0.26em] text-ivory/75 transition-colors hover:text-ivory [&::-webkit-details-marker]:hidden ${FOCUS_DARK}`}
      >
        FULL COMPARISON — {SERVICE_TITLE[service].toUpperCase()}
        <span aria-hidden className="text-lg leading-none transition-transform duration-300 group-open/cmp:rotate-45">
          +
        </span>
      </summary>
      <div className="grid gap-8 pb-8 md:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.id}>
            <p className={`${STEP} text-gold`}>{t.name.toUpperCase()}</p>
            {t.copy[service].description && (
              <p className="mt-3 text-[14px] leading-relaxed text-ivory/70">{t.copy[service].description}</p>
            )}
            <ul className="mt-3 flex flex-col gap-2">
              {t.copy[service].inclusions.map((item) => (
                <li key={item} className="flex gap-3 text-[14px] text-ivory/80">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.25} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

// ---- 04 Results ------------------------------------------------------------

/** A matching piece, in the site's shared product card, carrying the selection. */
function ResultTile({
  card,
  sel,
  tierName,
}: {
  card: ResultCard;
  sel: Selection;
  tierName: (t: TierId) => string;
}) {
  const { product } = card;
  const q = new URLSearchParams();
  const tier = sel.view === "selected" && sel.tier ? sel.tier : card.tiers[0];
  if (card.tiers.length > 0 && tier) {
    q.set("tier", tier);
    q.set("service", sel.service === "sewing" ? "sewing" : "complete");
  }
  const priced = card.price != null;
  const single = sel.view === "selected" && tier;
  // The same piece with the other fabric choice, in the same tier(s).
  const other: ServiceMode = sel.service === "full" ? "sewing" : "full";
  const alt = product.offerings.filter(
    (o) => o.garmentTypeId === sel.type && o.service === other && card.tiers.includes(o.tier),
  );
  const altPrice = alt.length > 0 ? Math.min(...alt.map((o) => o.price)) : undefined;
  const altLine =
    altPrice == null
      ? undefined
      : `${other === "sewing" ? "Sewing only" : "With our fabric"} · ${formatNaira(altPrice)}`;
  return (
    <ProductCard
      product={product.source}
      sizes={SIZES}
      showCollection
      selection={{
        href: q.size > 0 ? `${product.href}?${q}` : product.href,
        priceLine: priced
          ? `${formatNaira(card.price!)}${sel.service === "sewing" ? " · sewing only" : ""}`
          : product.priceLabel,
        altLine,
        tiers: card.tiers,
        note: card.drivers.length > 0 ? `Includes ${card.drivers.join(" + ").toLowerCase()}` : undefined,
        enquiry:
          priced && single
            ? { label: `${tierName(tier)} · ${SERVICE_TITLE[sel.service].toLowerCase()}`, price: card.price }
            : undefined,
        onNavigate: () =>
          track("pricing_product_clicked", {
            product_id: product.id,
            garment_type: sel.type,
            service: sel.service,
            tier,
            displayed_price: card.price,
          }),
      }}
    />
  );
}

// ---- The page --------------------------------------------------------------

/**
 * Category → garment type → service → tier → the real pieces that match.
 * The tier cards carry the rate card's starting rates; each piece carries its
 * own price. Nothing is calculated into one universal total.
 */
export function PricingExplorer({ data }: { data: ExplorerData }) {
  const search = useSearch();
  const [choice, setChoice] = useState<Selection | null>(null);
  const { whatsappNumber } = useSiteSettings();
  const resultsRef = useRef<HTMLElement>(null);

  const sel = useMemo(
    () => normalizeSelection(data, choice ?? parseSelection(search)),
    [data, choice, search],
  );

  useEffect(() => {
    track("pricing_page_view");
  }, []);

  if (!sel) return null;

  const category = findCategory(data, sel.category)!;
  const type = category.kind === "rated" ? category.types.find((t) => t.id === sel.type) : undefined;
  const tiers = type && !type.named ? pricedTiers(data, type, sel.service) : [];
  const tierName = (t: TierId) => data.tiers.find((x) => x.id === t)?.name ?? t;
  const selectedTier = data.tiers.find((t) => t.id === sel.tier);
  const results = matchingResults(data, sel);
  const allResults = sel.view === "selected" ? matchingResults(data, { ...sel, view: "all" }) : results;
  const tiered = !!type && !type.named;
  const hasCopy = tiers.some((t) => t.copy[sel.service].description || t.copy[sel.service].inclusions.length);
  const baseRates = type && !type.named && !data.truncated
    ? tiers.filter((t) => rateClaim(data, type, sel.service, t.id)?.label === "Base rate")
    : [];

  const update = (next: Partial<Selection>) => {
    const n = normalizeSelection(data, { ...sel, ...next });
    if (!n) return;
    setChoice(n);
    window.history.replaceState(null, "", `?${selectionQuery(n)}`);
    return n;
  };

  const chooseTier = (t: TierId) => {
    update({ tier: t, view: "selected" });
    track("pricing_tier_selected", { garment_type: sel.type, service: sel.service, tier: t });
    // On small screens the designs are below the fold — take the customer to them.
    const el = resultsRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.85) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  };

  const summary = [type?.label ?? category.label, tiered ? SERVICE_TITLE[sel.service] : null]
    .filter(Boolean)
    .join(" · ");
  const enquiryHref = buildWhatsAppUrl(
    `Hello KAYDEJ FITS, I'm on your pricing page looking at ${
      type ? `a ${type.label.toLowerCase()}` : category.label
    }${tiered ? ` (${selectedTier ? `${selectedTier.name}, ` : ""}${SERVICE_TITLE[sel.service].toLowerCase()})` : ""}. Could we talk about a custom piece?`,
    whatsappNumber,
  );
  const enquire = () =>
    track("product_enquiry_started", { source: "pricing", garment_type: sel.type, service: sel.service, tier: sel.tier });

  return (
    <>
      <section id="explore" aria-label="Explore pricing" className="scroll-mt-4 bg-ink pb-24 text-ivory md:pb-32">
        <div className="mx-auto w-full max-w-[1600px] px-6 sm:px-10 xl:px-16">
          {/* 01 — Garment */}
          <div className="border-t border-ivory/10 pt-14 md:pt-20">
            <StepHeading n="01">YOUR GARMENT</StepHeading>
            <div className="mt-8">
              <CategoryTabs
                categories={data.categories}
                value={sel.category}
                onChange={(id) => {
                  update({ category: id, type: null, service: "full", view: "selected" });
                  track("pricing_category_selected", { category: id });
                }}
              />
            </div>

            {category.kind === "rated" && (
              <div key={category.id} className="craft-swap mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
                {category.types.length > 1 ? (
                  <TypeChips
                    types={category.types}
                    value={sel.type}
                    onChange={(id) => {
                      update({ type: id });
                      track("pricing_garment_type_selected", { category: sel.category, garment_type: id });
                    }}
                  />
                ) : (
                  <p className="font-display text-[1.35rem] leading-tight text-ivory/85">{type?.label}</p>
                )}
                {type?.description && (
                  <p className="max-w-[46ch] text-[14px] leading-relaxed text-ivory/60 md:justify-self-end md:text-right">
                    {type.description}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* A collection without its own rate card: its pieces, at their own prices. */}
          {category.kind === "collection" && (
            <div key={category.id} className="craft-swap mt-16 grid gap-8 border-t border-ivory/10 pt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:pt-20">
              <StepHeading n="02">PRICING</StepHeading>
              <div>
                {category.pricedOn.length > 0 ? (
                  <>
                    <p className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05]">
                      Made on our {category.pricedOn.map((t) => t.label.toLowerCase()).join(" and ")} rates.
                    </p>
                    <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-ivory/65">
                      {category.label} has no rate card of its own. Its designs are priced on the
                      rates below — compare the tiers there, or see each design at its own price.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05]">
                      Priced design by design.
                    </p>
                    <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-ivory/65">
                      {category.label} has no separate Bronze, Silver and Gold rates on our rate card
                      yet. Each design below shows its own price.
                    </p>
                  </>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  {category.pricedOn.map((t) => (
                    <button
                      key={t.type}
                      type="button"
                      onClick={() => {
                        update({ category: t.category, type: t.type, service: "full", view: "selected" });
                        track("pricing_garment_type_selected", { category: t.category, garment_type: t.type });
                      }}
                      className={`group inline-flex min-h-12 items-center gap-3 bg-ivory px-6 text-[11px] tracking-[0.24em] text-ink transition-opacity duration-300 hover:opacity-85 ${FOCUS_DARK}`}
                    >
                      COMPARE {t.label.toUpperCase()} TIERS
                      <ArrowRight aria-hidden className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.25} />
                    </button>
                  ))}
                  <Link
                    href={category.href}
                    className={`group inline-flex min-h-12 items-center gap-3 border border-ivory/30 px-6 text-[11px] tracking-[0.24em] transition-colors duration-300 hover:border-ivory ${FOCUS_DARK}`}
                  >
                    VIEW THE {category.label.toUpperCase()} COLLECTION
                    <ArrowRight aria-hidden className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.25} />
                  </Link>
                  <a
                    href={enquiryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={enquire}
                    className={`inline-flex min-h-12 items-center gap-3 px-2 text-[11px] tracking-[0.24em] text-ivory/75 transition-colors hover:text-ivory ${FOCUS_DARK}`}
                  >
                    <WhatsAppGlyph className="size-4 text-[#25D366]" />
                    PRICING ON ENQUIRY
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Named options (the shirts): priced by name, not mapped to tiers. */}
          {type?.named && (
            <div key={type.id} className="craft-swap mt-16 grid gap-8 border-t border-ivory/10 pt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:pt-20">
              <StepHeading n="02">{`${type.label.toUpperCase()} OPTIONS`}</StepHeading>
              <div>
                <ul className="border-t border-ivory/15">
                  {type.named.map((o) => (
                    <li key={o.label} className="flex items-baseline justify-between gap-6 border-b border-ivory/10 py-5">
                      <span className="font-display text-[1.5rem] leading-tight">{o.label}</span>
                      <span className="font-display text-[1.5rem] tabular-nums">{formatNaira(o.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 max-w-[52ch] text-[13px] leading-relaxed text-ivory/60">
                  Rate-card prices, by option. These are priced by name rather than as Bronze, Silver
                  and Gold.
                </p>
              </div>
            </div>
          )}

          {tiered && type && (
            <>
              {/* 02 — Service */}
              <div className="mt-16 border-t border-ivory/10 pt-14 md:pt-20">
                <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <StepHeading n="02">SERVICE TYPE</StepHeading>
                  <ServiceCards
                    type={type}
                    value={sel.service}
                    onChange={(m) => {
                      update({ service: m });
                      track("pricing_service_selected", { garment_type: sel.type, service: m });
                    }}
                  />
                </div>
              </div>

              {/* 03 — Tier */}
              <div id="tiers" className="mt-16 scroll-mt-8 border-t border-ivory/10 pt-14 md:pt-20">
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <div>
                    <StepHeading n="03">FIND YOUR TIER</StepHeading>
                    <p className="mt-6 font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.02]">
                      {type.label}, {SERVICE_TITLE[sel.service].toLowerCase()}.
                    </p>
                  </div>
                  <p className="text-[12px] text-ivory/60 md:hidden">Swipe to compare</p>
                </div>

                <ul
                  key={`${type.id}:${sel.service}`}
                  aria-label="Tiers"
                  className="craft-swap -mx-6 mt-8 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pt-2 pb-10 [scrollbar-width:none] sm:-mx-10 sm:scroll-px-10 sm:px-10 md:mx-0 md:mt-12 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pt-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
                >
                  {tiers.map((t) => (
                    <TierCard
                      key={t.id}
                      data={data}
                      tier={t}
                      type={type}
                      service={sel.service}
                      selected={t.id === sel.tier}
                      onSelect={() => chooseTier(t.id)}
                    />
                  ))}
                </ul>

                {hasCopy && <TierComparison tiers={tiers} service={sel.service} />}

                <div className="mt-8 flex flex-col gap-3 text-[13px] leading-relaxed text-ivory/60 md:max-w-[72ch]">
                  <p>
                    Rates from the KAYDEJ FITS rate card for this garment and service. Each design
                    carries its own price, which is higher where it includes more pieces.
                  </p>
                  {baseRates.length > 0 && (
                    <p>
                      <span className="text-ivory/70">Base rate</span> — no design in the catalogue
                      is listed at exactly this amount yet, so it is shown as the rate-card figure
                      rather than a starting price.
                    </p>
                  )}
                  {!hasCopy && (
                    <p>
                      Want to know what sets the tiers apart for this garment?{" "}
                      <a
                        href={enquiryHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={enquire}
                        className={`text-ivory/80 underline underline-offset-4 transition-colors hover:text-ivory ${FOCUS_DARK}`}
                      >
                        Ask us on WhatsApp
                      </a>
                      .
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 04 — Curated for you */}
      <section
        ref={resultsRef}
        aria-labelledby="results-heading"
        className="scroll-mt-4 bg-ivory text-ink"
      >
        <div className="mx-auto w-full max-w-[1600px] px-6 py-20 sm:px-10 md:py-28 xl:px-16">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className={`${STEP} flex items-center gap-4 text-brown`}>
                <span className="tabular-nums">{tiered ? "04" : "03"}</span>
                <span aria-hidden className="h-px w-8 bg-brown/40" />
                <span className="text-ink/60">CURATED FOR YOU</span>
              </p>
              <h2 id="results-heading" className="mt-6 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1]">
                {tiered && sel.view === "selected" && selectedTier
                  ? `Discover ${selectedTier.name} Fits`
                  : "Explore All Designs"}
              </h2>
              <p className="mt-4 text-[14px] text-ink/60" aria-live="polite">
                <span className="tabular-nums">
                  {results.length === 1 ? "1 matching design" : `${results.length} matching designs`}
                </span>
                <span aria-hidden> · </span>
                {summary}
              </p>
            </div>

            {tiered && selectedTier && (
              <div role="group" aria-label="Show designs for" className="inline-flex border border-ink/20 p-1">
                {(["selected", "all"] as const).map((v) => {
                  const on = sel.view === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        update({ view: v });
                        track("pricing_all_tiers_toggled", { view: v, garment_type: sel.type, service: sel.service });
                      }}
                      className={`min-h-11 px-5 text-[11px] tracking-[0.24em] transition-colors duration-300 sm:px-6 ${FOCUS_LIGHT} ${
                        on ? "bg-ink text-ivory" : "text-ink/65 hover:text-ink"
                      }`}
                    >
                      {v === "selected" ? `${selectedTier.name.toUpperCase()} ONLY` : "ALL TIERS"}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {results.length > 0 ? (
            <ul
              key={selectionQuery(sel)}
              className="craft-swap mt-12 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {results.map((card) => (
                <li key={card.product.id}>
                  <ResultTile card={card} sel={sel} tierName={tierName} />
                </li>
              ))}
            </ul>
          ) : (
            <div key={selectionQuery(sel)} className="craft-swap mt-12 border-t border-ink/10 pt-12">
              <p className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-tight">No matching designs yet</p>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-ink/65">
                {tiered && selectedTier && sel.view === "selected" && allResults.length > 0
                  ? `There’s no ${type?.label.toLowerCase()} listed in ${selectedTier.name} for this service yet — but there are designs in other tiers.`
                  : `There’s nothing in the catalogue for this selection yet. We make every piece to order, so tell us what you have in mind.`}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {tiered && sel.view === "selected" && allResults.length > 0 && (
                  <button
                    type="button"
                    onClick={() => update({ view: "all" })}
                    className={`inline-flex min-h-12 items-center bg-ink px-6 text-[11px] tracking-[0.24em] text-ivory transition-colors hover:bg-brown ${FOCUS_LIGHT}`}
                  >
                    EXPLORE ALL TIERS
                  </button>
                )}
                <a
                  href="#explore"
                  className={`inline-flex min-h-12 items-center border border-ink/25 px-6 text-[11px] tracking-[0.24em] transition-colors hover:border-ink ${FOCUS_LIGHT}`}
                >
                  CHANGE GARMENT
                </a>
                <a
                  href={enquiryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={enquire}
                  className={`inline-flex min-h-12 items-center gap-3 border border-ink/25 px-6 text-[11px] tracking-[0.24em] transition-colors hover:border-ink ${FOCUS_LIGHT}`}
                >
                  <WhatsAppGlyph className="size-4 text-[#25D366]" />
                  ENQUIRE ABOUT A CUSTOM FIT
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

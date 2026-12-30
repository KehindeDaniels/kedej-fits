import type { ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { CatalogueFilters } from "@/components/collection/catalogue-filters";
import { Pagination } from "@/components/collection/pagination";
import { ProductGrid } from "@/components/collection/product-grid";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import {
  FACET_KEYS,
  PAGE_SIZE,
  catalogueUrl,
  type CatalogueQuery,
} from "@/lib/catalogue/query";
import { formatPrice, type CatalogueListing } from "@/lib/data/catalogue";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const RESULTS_ID = "pieces";

const count = (n: number) => `${n.toLocaleString("en-NG")} ${n === 1 ? "piece" : "pieces"}`;

/** Each narrowing in use, and the same listing without it. */
function activeFilters(query: CatalogueQuery): { label: string; without: CatalogueQuery }[] {
  const reset = { ...query, page: 1 };
  const out: { label: string; without: CatalogueQuery }[] = [];
  if (query.q) out.push({ label: `“${query.q}”`, without: { ...reset, q: undefined } });
  for (const key of FACET_KEYS) {
    if (query[key]) out.push({ label: query[key], without: { ...reset, [key]: undefined } });
  }
  if (query.min != null || query.max != null) {
    const label =
      query.min != null && query.max != null
        ? `${formatPrice(query.min)} – ${formatPrice(query.max)}`
        : query.min != null
          ? `From ${formatPrice(query.min)}`
          : `Up to ${formatPrice(query.max)}`;
    out.push({ label, without: { ...reset, min: undefined, max: undefined } });
  }
  return out;
}

/** Filters, the current page of pieces, and links to the others. */
export function CatalogueResults({
  path,
  listing,
  heading,
  whatsappNumber,
  showCollection = false,
}: {
  /** The listing's own address, without parameters. */
  path: string;
  listing: CatalogueListing;
  /** Names the list for assistive tech, e.g. "Suits pieces". */
  heading: string;
  whatsappNumber: string;
  showCollection?: boolean;
}) {
  const { query, facets, items, total, pages } = listing;
  const from = (query.page - 1) * PAGE_SIZE;
  const summary =
    pages > 1
      ? `${(from + 1).toLocaleString("en-NG")}–${(from + items.length).toLocaleString("en-NG")} of ${count(total)}`
      : count(total);
  const active = activeFilters(query);

  return (
    <section id={RESULTS_ID} aria-labelledby={`${RESULTS_ID}-heading`} className="scroll-mt-20">
      <h2 id={`${RESULTS_ID}-heading`} className="sr-only">
        {heading}
      </h2>
      <CatalogueFilters path={path} query={query} facets={facets} summary={summary}>
        {active.length > 0 && (
          <ul aria-label="Filters in use" className="mt-5 flex flex-wrap items-center gap-2">
            {active.map(({ label, without }) => (
              <li key={label}>
                <Chip href={catalogueUrl(path, without)}>
                  <span className="sr-only">Remove filter: </span>
                  {label}
                  <X aria-hidden className="size-3" strokeWidth={1.5} />
                </Chip>
              </li>
            ))}
            {active.length > 1 && (
              <li>
                <Link
                  href={catalogueUrl(path, { sort: query.sort, page: 1 })}
                  scroll={false}
                  className="hit-area ml-2 text-[13px] text-ink/70 underline underline-offset-4 transition-colors hover:text-ink"
                >
                  Clear all
                </Link>
              </li>
            )}
          </ul>
        )}

        {items.length > 0 ? (
          // Keyed by address: a new set of pieces is new markup, so scroll
          // reveals left over from the previous set can't keep a card hidden.
          <ProductGrid
            key={catalogueUrl(path, query)}
            products={items}
            showCollection={showCollection}
          />
        ) : (
          <div className="mx-auto max-w-xl py-16 text-center md:py-24">
            <h3 className="font-display text-4xl leading-tight md:text-5xl">
              Nothing matches that yet.
            </h3>
            <p className="mx-auto mt-5 max-w-[40ch] font-display text-[1.15rem] leading-snug text-ink/70">
              Try fewer filters. Or describe the piece and we&rsquo;ll make it for you.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                href={path}
                scroll={false}
                className="inline-flex min-h-12 items-center justify-center border border-ink/25 px-7 text-[11px] tracking-[0.24em] transition-colors duration-300 hover:border-ink"
              >
                SHOW EVERY PIECE
              </Link>
              <a
                href={buildWhatsAppUrl(
                  query.q
                    ? `Hello KAYDEJ FITS, I was looking for “${query.q}” on your site. Is that something you could make for me?`
                    : "Hello KAYDEJ FITS, I couldn't find quite what I'm looking for on your site. Could we talk about a piece made for me?",
                  whatsappNumber,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-ink px-7 text-[11px] tracking-[0.24em] text-ivory transition-colors duration-300 hover:bg-brown"
              >
                <WhatsAppGlyph className="size-4 text-[#25D366]" />
                DESCRIBE IT ON WHATSAPP
              </a>
            </div>
          </div>
        )}

        <Pagination path={path} query={query} pages={pages} anchor={RESULTS_ID} />
      </CatalogueFilters>
    </section>
  );
}

function Chip({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      className="inline-flex min-h-11 items-center gap-2.5 border border-ink/20 px-4 text-[13px] transition-colors duration-300 hover:border-ink"
    >
      {children}
    </Link>
  );
}

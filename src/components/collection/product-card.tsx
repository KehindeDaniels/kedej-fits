import Link from "next/link";
import { CataloguePlate, STUDIO_SURFACE } from "@/components/collection/catalogue-plate";
import { SaveButton } from "@/components/collection/save-button";
import { TierMark } from "@/components/pricing/tier-mark";
import { ProductWhatsAppLink } from "@/components/whatsapp/product-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { formatProductPrice, heroMedia, sewingOnlyLine, productHref } from "@/lib/data/catalogue-utils";
import type { TierId } from "@/lib/pricing";
import type { ProductWithCollection } from "@/types/catalogue";

const ACTION =
  "flex min-h-11 items-center justify-center gap-2.5 px-3 text-[11px] tracking-[0.22em] whitespace-nowrap transition-colors duration-300 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** What a card shows when it is reached through a pricing selection. */
export interface CardSelection {
  /** Product page link carrying the selection (?tier=…&service=…). */
  href: string;
  /** The matching offering's price line, e.g. "₦90,000" or "From ₦60,000". */
  priceLine: string;
  /** The same piece with the other fabric choice, e.g. "or ₦195,000 with our fabric". */
  altLine?: string;
  /** Tiers to mark — the selected one, or every matching tier. */
  tiers: TierId[];
  /** Why the price is above the tier rate, e.g. "Includes waistcoat". */
  note?: string;
  /** For the WhatsApp message, e.g. { label: "Silver · Sewing only", price: 45000 }. */
  enquiry?: { label: string; price?: number };
  onNavigate?: () => void;
}

/**
 * The catalogue card, used everywhere a piece is listed (collections, related
 * pieces, the pricing page). Two intents, two actions: View details for the
 * customer still deciding, Order on WhatsApp for the one ready to
 * order. The tier pips beside the price use the pricing page's metals, so a
 * piece reads the same wherever it is met.
 */
export function ProductCard({
  product,
  sizes,
  selection,
  showCollection = false,
}: {
  product: ProductWithCollection;
  sizes: string;
  selection?: CardSelection;
  /** Name the collection above the piece — for mixed lists. */
  showCollection?: boolean;
}) {
  const href = selection?.href ?? productHref(product);
  const cta = product.price ? "ORDER ON WHATSAPP" : "ENQUIRE ON WHATSAPP";
  const allTiers = product.pricing?.tiers ?? [];
  const tiers = selection
    ? allTiers.filter((t) => selection.tiers.includes(t.id))
    : allTiers;
  const onClick = selection?.onNavigate;

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden onClick={onClick} className="block">
          <CataloguePlate
            image={heroMedia(product)}
            fallbackName={product.name}
            sizes={sizes}
            surface={STUDIO_SURFACE}
            className="aspect-[4/5]"
          />
        </Link>
        <SaveButton
          productId={product.id}
          name={product.name}
          tone="overlay"
          className="absolute top-3 right-3"
        />
      </div>

      {showCollection && (
        <p className="mt-5 text-[10px] tracking-[0.3em] text-ink/55">
          {product.collection.name.toUpperCase()}
        </p>
      )}
      <h3 className={`${showCollection ? "mt-2" : "mt-5"} font-display text-[1.35rem] leading-tight`}>
        <Link
          href={href}
          onClick={onClick}
          className="hit-area transition-opacity hover:opacity-70 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {product.name}
        </Link>
      </h3>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-sm text-ink/75 tabular-nums">
          {selection?.priceLine ?? formatProductPrice(product)}
        </p>
        <TierMark tiers={tiers} />
      </div>
      {(selection ? selection.altLine : sewingOnlyLine(product)) && (
        <p className="mt-1 text-[12px] leading-snug text-ink/60 tabular-nums">
          {selection ? selection.altLine : sewingOnlyLine(product)}
        </p>
      )}
      {selection?.note && (
        <p className="mt-1.5 text-[12px] leading-snug text-ink/55">{selection.note}</p>
      )}

      <div className="mt-auto grid gap-2 pt-5">
        <Link
          href={href}
          onClick={onClick}
          className={`${ACTION} border border-ink/25 text-ink hover:border-ink`}
        >
          VIEW DETAILS
          <span className="sr-only"> of {product.name}</span>
        </Link>
        {product.whatsappEnabled && (
          <ProductWhatsAppLink
            product={product}
            selection={selection?.enquiry}
            className={`${ACTION} bg-ink text-ivory hover:bg-brown`}
          >
            <WhatsAppGlyph className="size-4 text-[#25D366]" />
            {cta}
          </ProductWhatsAppLink>
        )}
      </div>
    </article>
  );
}

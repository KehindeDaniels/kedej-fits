import Link from "next/link";
import { CataloguePlate, STUDIO_SURFACE } from "@/components/collection/catalogue-plate";
import { SaveButton } from "@/components/collection/save-button";
import { ProductWhatsAppLink } from "@/components/whatsapp/product-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { formatProductPrice, heroMedia, productHref } from "@/lib/data/catalogue-utils";
import type { ProductWithCollection } from "@/types/catalogue";

const ACTION =
  "flex min-h-11 items-center justify-center gap-2.5 px-3 text-[11px] tracking-[0.22em] whitespace-nowrap transition-colors duration-300 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * Collection-page product card. Two intents, two actions: View details for
 * the customer still deciding, Make It Yours (WhatsApp) for the one ready to
 * order — no detour through the product page. Prices are fixed; the button
 * never invites haggling.
 */
export function ProductCard({
  product,
  sizes,
}: {
  product: ProductWithCollection;
  sizes: string;
}) {
  const href = productHref(product);
  const cta = product.price ? "MAKE IT YOURS" : "ENQUIRE ON WHATSAPP";

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden className="block">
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

      <h3 className="mt-5 font-display text-[1.35rem] leading-tight">
        <Link
          href={href}
          className="hit-area transition-opacity hover:opacity-70 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          {product.name}
        </Link>
      </h3>
      <p className="mt-1.5 text-sm text-ink/70 tabular-nums">
        {formatProductPrice(product)}
      </p>

      <div className="mt-auto grid gap-2 pt-5">
        <Link
          href={href}
          className={`${ACTION} border border-ink/25 text-ink hover:border-ink`}
        >
          VIEW DETAILS
          <span className="sr-only"> of {product.name}</span>
        </Link>
        {product.whatsappEnabled && (
          <ProductWhatsAppLink
            product={product}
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

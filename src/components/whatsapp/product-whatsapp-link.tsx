"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { hasPriceChoice, productHref } from "@/lib/data/catalogue-utils";
import {
  buildLookEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import type { ProductListItem } from "@/types/catalogue";

const noop = () => () => {};

/** Site origin once hydrated; the server render omits the product URL. */
export function useOrigin() {
  return useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => "",
  );
}

/** Opens WhatsApp with a message naming the piece, its price and its page. */
export function ProductWhatsAppLink({
  product,
  wornBy,
  selection,
  className,
  children,
}: {
  product: Pick<ProductListItem, "name" | "slug" | "price" | "pricing" | "collection">;
  /** Set from a client story — the message asks for the look they wore. */
  wornBy?: string;
  /** Set from the pricing page — the message names the chosen tier and service. */
  selection?: { label: string; price?: number };
  className?: string;
  children: ReactNode;
}) {
  const origin = useOrigin();
  const { whatsappNumber } = useSiteSettings();
  const url = origin ? `${origin}${productHref(product)}` : undefined;
  const href = buildWhatsAppUrl(
    wornBy
      ? buildLookEnquiryMessage({ productName: product.name, wornBy, url })
      : buildProductEnquiryMessage({
          name: product.name,
          collectionName: product.collection.name,
          price: product.price,
          priceFrom: hasPriceChoice(product),
          url,
          selection,
        }),
    whatsappNumber,
  );

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> about {product.name} (opens WhatsApp)</span>
    </a>
  );
}

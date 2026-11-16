"use client";

import { useServiceMode } from "@/components/product/use-service-mode";
import { formatPrice, sewingOnlyLine } from "@/lib/data/catalogue-utils";
import type { Product } from "@/types/catalogue";

/**
 * The product page's headline price — one fixed price for this design and
 * its tier, following the Sewing only toggle in the configurator.
 */
export function ProductPrice({ product }: { product: Pick<Product, "id" | "price" | "pricing"> }) {
  const { mode, price, canToggle } = useServiceMode(product);
  const shown = product.pricing ? price : product.price;
  return (
    <span className="flex flex-col">
      <span className="text-lg tabular-nums" aria-live="polite">
        {formatPrice(shown)}
        {mode === "sewing" && <span className="ml-2 text-[13px] text-ink/60">sewing only</span>}
      </span>
      {canToggle && mode === "full" && (
        <span className="mt-1 text-[13px] text-ink/60 tabular-nums">{sewingOnlyLine(product)}</span>
      )}
    </span>
  );
}

"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ProductCard } from "@/components/collection/product-card";
import type { ProductWithCollection } from "@/types/catalogue";

const pad = (n: number) => String(n).padStart(2, "0");

const SORTS = {
  featured: {
    label: "Featured",
    compare: (a: ProductWithCollection, b: ProductWithCollection) =>
      Number(b.featured) - Number(a.featured),
  },
  newest: {
    label: "Newest",
    compare: (a: ProductWithCollection, b: ProductWithCollection) =>
      b.createdAt.localeCompare(a.createdAt),
  },
  "price-asc": {
    label: "Price: low to high",
    compare: (a: ProductWithCollection, b: ProductWithCollection) =>
      (a.price ?? Infinity) - (b.price ?? Infinity),
  },
  "price-desc": {
    label: "Price: high to low",
    compare: (a: ProductWithCollection, b: ProductWithCollection) =>
      (b.price ?? -Infinity) - (a.price ?? -Infinity),
  },
} as const;

type SortKey = keyof typeof SORTS;

const SIZES =
  "(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

export function ProductGrid({ products }: { products: ProductWithCollection[] }) {
  const [sort, setSort] = useState<SortKey>("featured");
  const sorted = useMemo(
    () => [...products].sort(SORTS[sort].compare),
    [products, sort],
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-6 border-b border-ink/10 pb-5">
        <p className="text-[11px] tracking-[0.3em] text-ink/70 tabular-nums">
          {pad(products.length)} {products.length === 1 ? "PIECE" : "PIECES"}
        </p>
        <label className="flex items-center gap-3 text-[11px] tracking-[0.3em] text-ink/70">
          <span className="hidden sm:inline">SORT BY</span>
          <span className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort pieces"
              className="cursor-pointer appearance-none bg-transparent py-2 pr-7 pl-1 text-[13px] tracking-normal text-ink focus-visible:outline-1 focus-visible:outline-ink"
            >
              {Object.entries(SORTS).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-1 size-3.5 -translate-y-1/2"
              strokeWidth={1.5}
            />
          </span>
        </label>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sorted.map((product) => (
          <li key={product.id} data-reveal="card">
            <ProductCard product={product} sizes={SIZES} />
          </li>
        ))}
      </ul>
    </div>
  );
}

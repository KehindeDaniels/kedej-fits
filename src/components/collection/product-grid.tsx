import { ProductCard } from "@/components/collection/product-card";
import type { ProductListItem } from "@/types/catalogue";

const SIZES =
  "(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

/** One page of catalogue cards. Order and paging are the server's (lib/data/catalogue.ts). */
export function ProductGrid({
  products,
  showCollection = false,
}: {
  products: ProductListItem[];
  /** Name each piece's collection — for lists that mix them. */
  showCollection?: boolean;
}) {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} data-reveal="card">
          <ProductCard product={product} sizes={SIZES} showCollection={showCollection} />
        </li>
      ))}
    </ul>
  );
}

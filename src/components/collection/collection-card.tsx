import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CataloguePlate } from "@/components/collection/catalogue-plate";
import { collectionHref } from "@/lib/data/catalogue-utils";
import type { Collection } from "@/types/catalogue";

export function CollectionCard({
  collection,
  sizes,
}: {
  collection: Collection;
  sizes: string;
}) {
  return (
    <Link
      href={collectionHref(collection)}
      className="group block focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <CataloguePlate
        image={collection.heroImage}
        backdrop={collection.backdrop}
        fallbackName={collection.name}
        sizes={sizes}
        className="aspect-[4/5]"
      />
      <h3 className="mt-5 font-display text-[1.6rem] leading-none tracking-[0.01em] uppercase md:mt-6">
        {collection.name}
      </h3>
      <p className="mt-3 max-w-[24ch] font-display text-[1.05rem] leading-snug text-ink/60">
        {collection.tagline}
      </p>
      <span className="mt-5 inline-flex items-center gap-3 text-[10px] tracking-[0.3em] text-ink">
        EXPLORE
        <ArrowRight
          className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={1.25}
        />
      </span>
    </Link>
  );
}

"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

/**
 * Category bar for the collection pages. Every entry navigates to its own
 * page (/collections/<slug>) — it never filters in place — so each
 * collection keeps its own editorial world. Sticks to the top so it stays
 * reachable down a long product grid.
 */
export function CollectionNav({
  collections,
  active,
}: {
  collections: { name: string; slug: string }[];
  /** Current collection slug, or "all" on /collections. */
  active?: string;
}) {
  const listRef = useRef<HTMLUListElement>(null);

  // Bring the current entry into view when the list overflows (mobile).
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current) return;
    list.scrollLeft = current.offsetLeft - list.clientWidth / 2 + current.offsetWidth / 2;
  }, [active]);

  const items = [{ name: "All", slug: "all" }, ...collections];

  return (
    <nav
      aria-label="Collections"
      className="sticky top-0 z-30 border-b border-ink/10 bg-ivory/95 backdrop-blur-md"
    >
      <ul
        ref={listRef}
        className="relative mx-auto flex max-w-[1600px] gap-7 overflow-x-auto px-6 [mask-image:linear-gradient(to_right,black_82%,transparent)] [scrollbar-width:none] sm:gap-10 sm:px-10 md:[mask-image:none] xl:px-16 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const current = item.slug === active;
          return (
            <li key={item.slug} className="shrink-0">
              <Link
                href={item.slug === "all" ? "/collections" : `/collections/${item.slug}`}
                aria-current={current ? "page" : undefined}
                className={`relative block py-5 text-[13px] tracking-[0.04em] whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-3.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-300 focus-visible:outline-1 focus-visible:outline-offset-[-4px] focus-visible:outline-ink md:py-6 md:after:bottom-4.5 ${
                  current
                    ? "text-ink after:scale-x-100"
                    : "text-ink/60 after:scale-x-0 hover:text-ink hover:after:scale-x-100"
                }`}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

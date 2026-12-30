import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { catalogueUrl, pageWindow, type CatalogueQuery } from "@/lib/catalogue/query";

const STEP =
  "flex min-h-11 items-center gap-3 text-[11px] tracking-[0.24em] transition-opacity duration-300 hover:opacity-70";
const PAGE = "flex size-11 items-center justify-center text-[13px] tabular-nums";

/** Numbered pages as plain links, so every page can be reached, shared and crawled. */
export function Pagination({
  path,
  query,
  pages,
  anchor,
}: {
  path: string;
  query: CatalogueQuery;
  pages: number;
  /** id of the results, so a new page opens at its first piece. */
  anchor: string;
}) {
  if (pages <= 1) return null;
  const { page } = query;
  const href = (n: number) => `${catalogueUrl(path, { ...query, page: n })}#${anchor}`;

  return (
    <nav
      aria-label="Pages"
      className="mt-16 flex items-center justify-between gap-4 border-t border-ink/10 pt-6"
    >
      <span className="min-w-11 sm:min-w-28">
        {page > 1 && (
          <Link href={href(page - 1)} rel="prev" className={STEP}>
            <ArrowLeft aria-hidden className="size-3.5" strokeWidth={1.25} />
            <span className="max-sm:sr-only">PREVIOUS</span>
          </Link>
        )}
      </span>

      <ol className="flex items-center">
        {pageWindow(page, pages).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} aria-hidden className={`${PAGE} max-sm:w-6 text-ink/60`}>
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={href(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                className={`${PAGE} border-b transition-colors duration-300 ${
                  n === page
                    ? "border-gold text-ink"
                    : "border-transparent text-ink/70 hover:text-ink"
                }`}
              >
                {n}
              </Link>
            </li>
          ),
        )}
      </ol>

      <span className="flex min-w-11 justify-end sm:min-w-28">
        {page < pages && (
          <Link href={href(page + 1)} rel="next" className={STEP}>
            <span className="max-sm:sr-only">NEXT</span>
            <ArrowRight aria-hidden className="size-3.5" strokeWidth={1.25} />
          </Link>
        )}
      </span>
    </nav>
  );
}

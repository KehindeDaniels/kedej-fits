import Link from "next/link";
import { requireAdmin } from "@/lib/admin/dal";
import { listAdminCollections, listAdminProducts } from "@/lib/admin/catalogue";
import { formatPrice } from "@/lib/data/catalogue-utils";
import { getRateCard } from "@/lib/data/pricing";
import { resolveProductPricing, startingPrice } from "@/lib/pricing";
import { PRIMARY, PageTitle, SECONDARY } from "../ui";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  await requireAdmin();
  const { collection: filter } = await searchParams;
  const [products, collections, rateCard] = await Promise.all([
    listAdminProducts(),
    listAdminCollections(),
    getRateCard(),
  ]);
  const priceLabel = (p: (typeof products)[number]) => {
    const pricing = resolveProductPricing(p, rateCard.items, rateCard.tiers);
    const from = pricing && startingPrice(pricing);
    if (!from) return formatPrice(p.price ?? undefined);
    if (pricing.customFull != null) return `Rate card · ${formatPrice(from)} (custom)`;
    // Saved inside the range, but the rate card has moved since: the rate is shown.
    const stale = p.customPrice != null ? " · custom price out of range" : "";
    return `Rate card · from ${formatPrice(from)}${stale}`;
  };
  const shown = filter ? products.filter((p) => p.collectionId === filter) : products;

  return (
    <>
      <PageTitle
        eyebrow="CATALOGUE"
        title="Products"
        action={
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/products/new" className={SECONDARY}>
              FULL EDITOR
            </Link>
            <Link href="/admin/products/quick" className={PRIMARY}>
              + QUICK ADD
            </Link>
          </div>
        }
      />

      <nav
        aria-label="Filter by collection"
        className="mt-10 flex gap-7 overflow-x-auto border-b border-ink/10 [scrollbar-width:none]"
      >
        {[{ id: "", name: "All", productCount: products.length }, ...collections].map((c) => {
          const current = (filter ?? "") === c.id;
          return (
            <Link
              key={c.id || "all"}
              href={c.id ? `/admin/products?collection=${c.id}` : "/admin/products"}
              aria-current={current ? "page" : undefined}
              className={`-mb-px shrink-0 border-b pb-4 text-[13px] whitespace-nowrap transition-colors ${
                current ? "border-ink text-ink" : "border-transparent text-ink/50 hover:text-ink"
              }`}
            >
              {c.name}
              <span className="ml-2 text-ink/45 tabular-nums">{c.productCount}</span>
            </Link>
          );
        })}
      </nav>

      {shown.length === 0 ? (
        <p className="py-24 text-center font-display text-[1.2rem] text-ink/55">
          No pieces here yet.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-ink/10">
          {shown.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/products/${p.id}`}
                className="group flex items-center gap-5 py-4 transition-colors hover:bg-ink/[0.03]"
              >
                <div className="size-16 shrink-0 overflow-hidden bg-[#b9a68f]">
                  {p.media[0] && (
                    // Storage URL, small thumbnail — not routed through next/image.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.media[0].url}
                      alt=""
                      className={`size-full ${p.media[0].cutout ? "object-contain" : "object-cover object-top"}`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xl">{p.name}</span>
                    {p.featured && (
                      <span className="bg-gold/25 px-2 py-0.5 text-[9px] tracking-[0.25em]">FEATURED</span>
                    )}
                    {!p.available && (
                      <span className="bg-ink/10 px-2 py-0.5 text-[9px] tracking-[0.25em] text-ink/60">
                        HIDDEN
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-ink/55">
                    {p.collectionName} · {p.media.length} photo{p.media.length === 1 ? "" : "s"}
                  </p>
                </div>
                <p className="hidden text-sm tabular-nums sm:block">{priceLabel(p)}</p>
                <span className="text-[10px] tracking-[0.26em] text-ink/50 group-hover:text-ink">EDIT →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

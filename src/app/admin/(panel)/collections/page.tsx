import Link from "next/link";
import { requireAdmin } from "@/lib/admin/dal";
import { listAdminCollections } from "@/lib/admin/catalogue";
import { PRIMARY, PageTitle } from "../ui";

export default async function AdminCollectionsPage() {
  await requireAdmin();
  const collections = await listAdminCollections();

  return (
    <>
      <PageTitle
        eyebrow="CATALOGUE"
        title="Collections"
        action={
          <Link href="/admin/collections/new" className={PRIMARY}>
            + NEW COLLECTION
          </Link>
        }
      />
      <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-ink/60">
        Collections appear on the site in the order below. Featured ones show on the homepage.
      </p>

      {collections.length === 0 ? (
        <p className="py-24 text-center font-display text-[1.2rem] text-ink/55">No collections yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink/10 border-t border-ink/10">
          {collections.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/collections/${c.id}`}
                className="group flex items-center gap-5 py-4 transition-colors hover:bg-ink/[0.03]"
              >
                <span className="w-8 text-center text-xs text-ink/45 tabular-nums">{c.sortOrder}</span>
                <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-[#241b14]">
                  {c.backdropUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.backdropUrl} alt="" className="absolute inset-0 size-full object-cover" />
                  )}
                  {c.heroImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.heroImageUrl}
                      alt=""
                      className={`absolute inset-0 size-full ${c.heroImageCutout ? "object-contain object-bottom" : "object-cover object-top"}`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xl">{c.name}</span>
                    {c.featured && (
                      <span className="bg-gold/25 px-2 py-0.5 text-[9px] tracking-[0.25em]">HOMEPAGE</span>
                    )}
                  </p>
                  <p className="mt-1 truncate text-xs text-ink/55">
                    {c.productCount} piece{c.productCount === 1 ? "" : "s"} · {c.tagline || "No tagline"}
                  </p>
                </div>
                <span className="text-[10px] tracking-[0.26em] text-ink/50 group-hover:text-ink">EDIT →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

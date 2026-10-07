import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/dal";
import { getSiteSettings } from "@/lib/data/site-settings";
import { getSiteUrl } from "@/lib/seo/config";
import { getAdminCollection } from "@/lib/admin/catalogue";
import { BackLink, PageTitle } from "../../ui";
import { CollectionForm } from "../collection-form";

export default async function EditCollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [collection, { locationLine }] = await Promise.all([
    getAdminCollection(id),
    getSiteSettings(),
  ]);
  if (!collection) notFound();

  return (
    <>
      <BackLink href="/admin/collections">ALL COLLECTIONS</BackLink>
      <div className="mt-8">
        <PageTitle
          eyebrow="COLLECTION"
          title={collection.name}
          action={
            <div className="flex gap-6 text-[10px] tracking-[0.26em] text-ink/60">
              <Link href={`/admin/products?collection=${collection.id}`} className="hover:text-ink">
                ITS PIECES →
              </Link>
              <Link href={`/collections/${collection.slug}`} target="_blank" className="hover:text-ink">
                VIEW ON SITE ↗
              </Link>
            </div>
          }
        />
      </div>
      <CollectionForm
        collection={collection}
        justCreated={created === "1"}
        siteUrl={getSiteUrl()}
        locationLine={locationLine}
      />
    </>
  );
}

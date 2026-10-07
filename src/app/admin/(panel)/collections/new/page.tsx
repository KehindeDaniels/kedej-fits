import { requireAdmin } from "@/lib/admin/dal";
import { getSiteSettings } from "@/lib/data/site-settings";
import { getSiteUrl } from "@/lib/seo/config";
import { BackLink, PageTitle } from "../../ui";
import { CollectionForm } from "../collection-form";

export default async function NewCollectionPage() {
  await requireAdmin();
  const { locationLine } = await getSiteSettings();
  return (
    <>
      <BackLink href="/admin/collections">ALL COLLECTIONS</BackLink>
      <div className="mt-8">
        <PageTitle eyebrow="CATALOGUE" title="New collection" />
      </div>
      <CollectionForm siteUrl={getSiteUrl()} locationLine={locationLine} />
    </>
  );
}

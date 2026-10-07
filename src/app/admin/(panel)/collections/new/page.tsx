import { requireAdmin } from "@/lib/admin/dal";
import { BackLink, PageTitle } from "../../ui";
import { CollectionForm } from "../collection-form";

export default async function NewCollectionPage() {
  await requireAdmin();
  return (
    <>
      <BackLink href="/admin/collections">ALL COLLECTIONS</BackLink>
      <div className="mt-8">
        <PageTitle eyebrow="CATALOGUE" title="New collection" />
      </div>
      <CollectionForm />
    </>
  );
}

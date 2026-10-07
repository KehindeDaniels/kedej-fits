import { requireAdmin } from "@/lib/admin/dal";
import { listAdminCollections } from "@/lib/admin/catalogue";
import { BackLink, PageTitle } from "../../ui";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  await requireAdmin();
  const collections = await listAdminCollections();

  return (
    <>
      <BackLink href="/admin/products">ALL PRODUCTS</BackLink>
      <div className="mt-8">
        <PageTitle eyebrow="CATALOGUE" title="New piece" />
      </div>
      <ProductForm collections={collections.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}

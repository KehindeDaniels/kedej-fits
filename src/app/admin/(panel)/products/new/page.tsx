import { requireAdmin } from "@/lib/admin/dal";
import { getSiteSettings } from "@/lib/data/site-settings";
import { getRateCard } from "@/lib/data/pricing";
import { getSiteUrl } from "@/lib/seo/config";
import { listAdminCollections } from "@/lib/admin/catalogue";
import { BackLink, PageTitle } from "../../ui";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  await requireAdmin();
  const [collections, { locationLine }, rateCard] = await Promise.all([
    listAdminCollections(),
    getSiteSettings(),
    getRateCard(),
  ]);

  return (
    <>
      <BackLink href="/admin/products">ALL PRODUCTS</BackLink>
      <div className="mt-8">
        <PageTitle eyebrow="CATALOGUE" title="New piece" />
      </div>
      <ProductForm
        collections={collections.map(({ id, name, slug, singular }) => ({ id, name, slug, singular }))}
        siteUrl={getSiteUrl()}
        locationLine={locationLine}
        rateCard={rateCard}
      />
    </>
  );
}

import { requireAdmin } from "@/lib/admin/dal";
import { listAdminCollections } from "@/lib/admin/catalogue";
import { outfitsFor } from "@/lib/admin/catalogue-defaults";
import { getCurrentRateCard } from "@/lib/data/pricing";
import { BackLink, PageTitle } from "../../ui";
import { QuickAddForm } from "./quick-add-form";

export default async function QuickAddPage() {
  await requireAdmin();
  const [collections, rateCard] = await Promise.all([listAdminCollections(), getCurrentRateCard()]);

  return (
    <>
      <BackLink href="/admin/products">ALL PRODUCTS</BackLink>
      <div className="mt-8">
        <PageTitle eyebrow="CATALOGUE" title="Quick add" />
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/60">
          Photos, a name, and what it is — the price comes from your rate card. Everything else can be
          changed later in the full editor.
        </p>
      </div>
      <QuickAddForm
        collections={collections.map(({ id, name, slug }) => ({ id, name, slug }))}
        rateCard={rateCard}
        outfits={outfitsFor(rateCard.items.map((i) => i.slug))}
      />
    </>
  );
}

import Link from "next/link";
import { requireAdmin } from "@/lib/admin/dal";
import { listAdminProducts } from "@/lib/admin/catalogue";
import { getRateCard } from "@/lib/data/pricing";
import { LABEL, PageTitle } from "../ui";
import { RateCardForm, TiersForm } from "./pricing-forms";

export default async function AdminPricingPage() {
  await requireAdmin();
  const [{ tiers, items }, products] = await Promise.all([getRateCard(), listAdminProducts()]);

  // How many pieces use each garment, so the editor knows what a change touches.
  const usage: Record<string, number> = {};
  for (const p of products) {
    for (const slug of new Set([...p.garments, ...p.addOns])) usage[slug] = (usage[slug] ?? 0) + 1;
  }

  return (
    <>
      <PageTitle
        eyebrow="CATALOGUE"
        title="Pricing"
        action={
          <Link href="/pricing" target="_blank" className="text-[10px] tracking-[0.26em] text-ink/60 hover:text-ink">
            VIEW PRICING PAGE ↗
          </Link>
        }
      />
      <p className="mt-6 max-w-[70ch] text-sm leading-relaxed text-ink/60">
        Every price on the site comes from here. A piece is linked to the garments it is made of
        (on its product page in admin), and its price for each tier is the sum of those garments.
        Change a price below and every piece using it updates.
      </p>

      {tiers.length === 0 ? (
        <p className="mt-10 border-l-2 border-gold pl-4 text-sm leading-relaxed">
          The pricing tables don&rsquo;t exist yet. Apply{" "}
          <code className="text-[13px]">supabase/migrations/20261112090000_pricing.sql</code> in the
          Supabase SQL editor, then reload this page.
        </p>
      ) : (
        <>
          <section aria-labelledby="tiers-heading" className="mt-14">
            <h2 id="tiers-heading" className={LABEL}>
              TIERS
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink/50">
              Descriptions and inclusions appear on the site only once filled in — leave them empty
              until each one is confirmed. Write what genuinely differs: fabric, finishing, fittings.
              Complete outfit and sewing only are written separately.
            </p>
            <TiersForm tiers={tiers} />
          </section>

          <section aria-labelledby="rate-card-heading" className="mt-20">
            <h2 id="rate-card-heading" className={LABEL}>
              RATE CARD
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink/50">
              Leave a price empty when that tier or service isn&rsquo;t offered. Labels are optional —
              use them when the item itself differs by tier (e.g. the shirt fabric).
            </p>
            <RateCardForm items={items} tiers={tiers} usage={usage} />
          </section>
        </>
      )}
    </>
  );
}

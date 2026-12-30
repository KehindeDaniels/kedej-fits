"use server";

import { requireAdmin } from "@/lib/admin/dal";
import { slugify } from "@/lib/data/catalogue-utils";
import { TIER_IDS } from "@/lib/pricing";
import { refreshPricing } from "@/lib/seo/revalidate";
import { createServiceClient } from "@/lib/supabase/admin";
import type { FormState } from "../catalogue-actions";

const text = (formData: FormData, key: string, max: number) =>
  String(formData.get(key) ?? "").trim().slice(0, max);

/** "" → null (not offered); "180,000" → 180000; anything else → error. */
function price(formData: FormData, key: string): number | null | "invalid" {
  const raw = String(formData.get(key) ?? "").replace(/[₦,\s]/g, "");
  if (raw === "") return null;
  return /^\d{1,9}$/.test(raw) ? Number(raw) : "invalid";
}

// ---- Tiers ----------------------------------------------------------------

export async function saveTiers(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = createServiceClient();
  const featured = String(formData.get("featured") ?? "");

  // Clear the recommendation first: only one tier may hold it.
  await supabase.from("price_tiers").update({ featured: false }).neq("id", featured);

  const lines = (key: string) =>
    text(formData, key, 2000)
      .split(/[\n\r]+/)
      .map((v) => v.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 10);

  let sewingMissing = false;
  for (const id of TIER_IDS) {
    const name = text(formData, `${id}:name`, 30);
    if (!name) return { error: "Every tier needs a name." };
    const row = {
      name,
      tagline: text(formData, `${id}:tagline`, 60),
      description: text(formData, `${id}:description`, 400),
      inclusions: lines(`${id}:inclusions`),
      featured: featured === id,
    };
    const sewing = {
      sewing_description: text(formData, `${id}:sewing_description`, 400),
      sewing_inclusions: lines(`${id}:sewing_inclusions`),
    };
    let { error } = await supabase.from("price_tiers").update({ ...row, ...sewing }).eq("id", id);
    // Before the pricing-explorer migration the sewing-only columns don't
    // exist: save the rest rather than nothing, and say what's missing.
    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      ({ error } = await supabase.from("price_tiers").update(row).eq("id", id));
      if (!error && (sewing.sewing_description || sewing.sewing_inclusions.length > 0)) {
        sewingMissing = true;
      }
    }
    if (error) return { error: "Couldn't save the tiers — has the pricing migration been applied?" };
  }
  refreshPricing();
  if (sewingMissing) {
    return {
      error:
        "Saved, except the sewing-only copy — apply supabase/migrations/20261116090000_pricing_explorer.sql first.",
    };
  }
  return { message: "Tiers saved — the site is updated." };
}

// ---- Rate card --------------------------------------------------------------

const PRICE_FIELDS = (["full", "sewing"] as const).flatMap((m) =>
  TIER_IDS.map((t) => `${m}_${t}` as const),
);

function readRow(formData: FormData, prefix: string) {
  const prices: Record<string, number | null> = {};
  for (const field of PRICE_FIELDS) {
    const value = price(formData, `${prefix}:${field}`);
    if (value === "invalid") return { error: "Enter prices as numbers, e.g. 180000." } as const;
    prices[field] = value;
  }
  const labels = Object.fromEntries(
    TIER_IDS.map((t) => [`${t}_label`, text(formData, `${prefix}:${t}_label`, 40) || null]),
  );
  return {
    row: {
      name: text(formData, `${prefix}:name`, 60),
      section: text(formData, `${prefix}:section`, 40),
      description: text(formData, `${prefix}:description`, 200),
      sort_order: Number(formData.get(`${prefix}:sort`) ?? 0) || 0,
      ...prices,
      ...labels,
    },
  } as const;
}

export async function saveRateCard(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = createServiceClient();
  const slugs = formData.getAll("slug").map(String);
  const remove = new Set(formData.getAll("remove").map(String));

  if (remove.size > 0) {
    const slugs = [...remove].filter((slug) => /^[a-z0-9-]{1,80}$/.test(slug));
    const list = `{${slugs.join(",")}}`;
    const { data: linked, error } = await supabase
      .from("products")
      .select("name")
      .or(`garments.ov.${list},add_ons.ov.${list}`)
      .limit(1);
    if (error) return { error: "Couldn't check which pieces use that garment — try again." };
    const used = linked[0];
    if (used) {
      return { error: `“${used.name}” is priced with a garment you're removing — unlink it first.` };
    }
  }

  for (const slug of slugs) {
    if (remove.has(slug)) continue;
    const read = readRow(formData, slug);
    if ("error" in read) return { error: read.error };
    if (!read.row.name) return { error: "Every garment needs a name." };
    const { error } = await supabase.from("rate_card").update(read.row).eq("slug", slug);
    if (error) return { error: "Couldn't save the rate card — try again." };
  }

  if (remove.size > 0) {
    await supabase.from("rate_card").delete().in("slug", [...remove]);
  }

  // The blank row adds a garment.
  const added = readRow(formData, "new");
  if ("error" in added) return { error: added.error };
  if (added.row.name) {
    const slug = slugify(added.row.name);
    if (!slug) return { error: "The new garment's name needs letters or numbers." };
    const { error } = await supabase.from("rate_card").insert({ slug, ...added.row });
    if (error?.code === "23505") return { error: `A garment called “${added.row.name}” already exists.` };
    if (error) return { error: "Couldn't add the garment — try again." };
  }

  refreshPricing();
  return { message: "Rate card saved — every price on the site is updated." };
}

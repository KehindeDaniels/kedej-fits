"use server";

import { requireAdmin } from "@/lib/admin/dal";
import { slugify } from "@/lib/data/catalogue-utils";
import { TIER_IDS } from "@/lib/pricing";
import { revalidateSite } from "@/lib/seo/revalidate";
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

  for (const id of TIER_IDS) {
    const name = text(formData, `${id}:name`, 30);
    if (!name) return { error: "Every tier needs a name." };
    const inclusions = text(formData, `${id}:inclusions`, 2000)
      .split(/[\n\r]+/)
      .map((v) => v.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 10);
    const { error } = await supabase
      .from("price_tiers")
      .update({
        name,
        tagline: text(formData, `${id}:tagline`, 60),
        description: text(formData, `${id}:description`, 400),
        inclusions,
        featured: featured === id,
      })
      .eq("id", id);
    if (error) return { error: "Couldn't save the tiers — has the pricing migration been applied?" };
  }
  revalidateSite();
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
    const { data: products } = await supabase.from("products").select("name, garments, add_ons");
    const used = (products ?? []).find((p) =>
      [...(p.garments ?? []), ...(p.add_ons ?? [])].some((s: string) => remove.has(s)),
    );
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

  revalidateSite();
  return { message: "Rate card saved — every price on the site is updated." };
}

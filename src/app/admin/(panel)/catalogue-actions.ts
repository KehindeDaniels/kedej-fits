"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { pieceDefaults } from "@/lib/admin/catalogue-defaults";
import { requireAdmin } from "@/lib/admin/dal";
import { slugify } from "@/lib/data/catalogue-utils";
import { getCurrentRateCard } from "@/lib/data/pricing";
import { TIER_IDS, customPriceError, isTierId, type RateCardItem } from "@/lib/pricing";
import { createServiceClient } from "@/lib/supabase/admin";
import {
  collectionChangeTags,
  productChangeTags,
  type ProductState,
} from "@/lib/catalogue/cache-tags";
import { refreshTags } from "@/lib/seo/revalidate";
import { CATALOGUE_BUCKET } from "@/lib/supabase/env";

export interface FormState {
  error?: string;
  message?: string;
}

const EXTENSION = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" } as const;
const MEDIA_TYPES = ["hero", "gallery", "detail", "fabric", "model"] as const;

/** What decides which pages show a piece. Null when it doesn't exist. */
async function productState(id: string): Promise<ProductState | null> {
  const { data, error } = await createServiceClient()
    .from("products")
    .select("id, slug, name, collection_id, available, featured")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (
    data && {
      id: data.id,
      slug: data.slug,
      name: data.name,
      collectionId: data.collection_id,
      available: data.available,
      featured: data.featured,
    }
  );
}

/** Refresh the pages that showed the piece before the save, and those that show it now. */
async function refreshProduct(id: string, before: ProductState | null) {
  refreshTags(productChangeTags(before, await productState(id)));
}

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const checked = (formData: FormData, key: string) => formData.get(key) === "on";

/** One choice per line → a clean list (trimmed, no blanks or repeats, capped). */
function optionList(formData: FormData, key: string) {
  const seen = new Set<string>();
  return text(formData, key)
    .split(/[\n\r,]+/)
    .map((v) => v.trim().slice(0, 40))
    .filter((v) => v && !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase()))
    .slice(0, 20);
}

function uniqueViolation(error: { code?: string } | null) {
  return error?.code === "23505";
}

/**
 * When an address changes, remember the old one so links and search results
 * that still point at it 301 to the new page instead of 404ing. Best-effort:
 * a failure here must never fail the save itself.
 */
async function rememberSlug(
  kind: "product" | "collection",
  targetId: string,
  oldSlug: string | undefined,
  newSlug: string,
) {
  const supabase = createServiceClient();
  if (oldSlug && oldSlug !== newSlug) {
    await supabase
      .from("slug_redirects")
      .upsert({ kind, old_slug: oldSlug, target_id: targetId });
  }
  // The address now in use is live, not a redirect.
  await supabase.from("slug_redirects").delete().eq("kind", kind).eq("old_slug", newSlug);
}

async function forgetRedirects(targetId: string) {
  await createServiceClient().from("slug_redirects").delete().eq("target_id", targetId);
}

/** Optional SEO overrides: empty means "write it for me". */
function seoFields(formData: FormData) {
  return {
    seo_title: text(formData, "seoTitle").slice(0, 120) || null,
    seo_description: text(formData, "seoDescription").slice(0, 300) || null,
  };
}

// ---- Photo uploads ------------------------------------------------------

/** A one-time URL the admin's browser uploads a prepared photo to. */
export async function createCatalogueUpload(input: {
  folder: "products" | "collections";
  contentType: string;
}) {
  await requireAdmin();
  const ext = EXTENSION[input.contentType as keyof typeof EXTENSION];
  if (!ext || !["products", "collections"].includes(input.folder)) {
    return { ok: false as const, error: "Unsupported photo type." };
  }
  const path = `${input.folder}/${randomUUID()}.${ext}`;
  const { data, error } = await createServiceClient()
    .storage.from(CATALOGUE_BUCKET)
    .createSignedUploadUrl(path);
  if (error || !data) return { ok: false as const, error: "Couldn't prepare the upload." };
  return { ok: true as const, path, token: data.token };
}

async function removeFiles(paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => Boolean(p));
  if (list.length > 0) await createServiceClient().storage.from(CATALOGUE_BUCKET).remove(list);
}

// ---- Products -----------------------------------------------------------

/** A naira amount typed by hand: "₦185,000" → 185000, empty → null. */
const nairaInput = z
  .string()
  .trim()
  .transform((v) => v.replace(/[₦,\s]/g, ""))
  .refine((v) => v === "" || /^\d{1,9}$/.test(v), "Enter the price as a number, e.g. 185000.")
  .transform((v) => (v === "" ? null : Number(v)));

const productSchema = z.object({
  name: z.string().trim().min(1, "Give the piece a name.").max(80),
  slug: z.string().trim().max(80),
  collectionId: z.uuid("Choose a collection."),
  description: z.string().trim().max(2000),
  price: nairaInput,
  customPrice: nairaInput,
});

const missingColumn = (error: { code?: string } | null) =>
  error?.code === "42703" || error?.code === "PGRST204";

/**
 * A custom complete-outfit price must sit inside the piece's tier range on
 * the current rate card. Returns the error to show, or undefined.
 */
async function checkCustomPrice(garments: string[], tier: string | undefined, price: number) {
  if (!isTierId(tier)) return "Choose the tier this piece is made in — one per design.";
  const { items } = await getCurrentRateCard();
  const chosen = garments
    .map((slug) => items.find((i) => i.slug === slug))
    .filter((i): i is RateCardItem => i !== undefined);
  if (chosen.length !== garments.length) {
    return "That garment isn't on the rate card any more — reload the page.";
  }
  return customPriceError(chosen, tier, price);
}

async function savePricing(
  id: string,
  pricing: { garments: string[]; tiers: string[]; add_ons: string[]; custom_price: number | null },
) {
  const products = createServiceClient().from("products");
  const { error } = await products.update(pricing).eq("id", id);
  if (!error) return undefined;
  if (missingColumn(error)) {
    // Before the custom-price migration: keep the rate-card links working.
    const { custom_price, ...links } = pricing;
    const retry = await createServiceClient().from("products").update(links).eq("id", id);
    if (!retry.error) {
      return custom_price != null
        ? "Saved, but the custom price needs the custom-price migration applied first."
        : undefined;
    }
    if (missingColumn(retry.error)) {
      return pricing.garments.length > 0
        ? "Saved, but rate-card pricing needs the pricing migration applied first."
        : undefined;
    }
  }
  return "Saved, but the rate-card links couldn't be saved — try again.";
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = createServiceClient();
  const id = text(formData, "id");

  const parsed = productSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    collectionId: text(formData, "collectionId"),
    description: text(formData, "description"),
    price: text(formData, "price"),
    customPrice: text(formData, "customPrice"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, collectionId, description, price } = parsed.data;
  const slug = slugify(parsed.data.slug || name);
  if (!slug) return { error: "The web address needs letters or numbers." };

  // Rate-card links, saved separately so the form still works before the
  // pricing migration has been applied.
  const list = (key: string, allowed?: readonly string[]) =>
    [...new Set(formData.getAll(key).map(String))]
      .filter((v) => (allowed ? allowed.includes(v) : /^[a-z0-9-]{1,80}$/.test(v)))
      .slice(0, 6);
  const garments = list("garments");
  const customPrice = garments.length > 0 ? parsed.data.customPrice : null;
  const pricing = {
    garments,
    tiers: garments.length > 0 ? list("tiers", TIER_IDS) : [...TIER_IDS],
    add_ons: garments.length > 0 ? list("addOns").filter((s) => !garments.includes(s)) : [],
    custom_price: customPrice,
  };
  // One design, one tier (the photo shows that standard).
  if (garments.length > 0 && pricing.tiers.length !== 1) {
    return { error: "Choose the tier this piece is made in — one per design." };
  }
  if (customPrice != null) {
    const customError = await checkCustomPrice(garments, pricing.tiers[0], customPrice);
    if (customError) return { error: customError };
  }

  const row = {
    name,
    slug,
    collection_id: collectionId,
    description,
    price,
    featured: checked(formData, "featured"),
    available: checked(formData, "available"),
    whatsapp_enabled: checked(formData, "whatsappEnabled"),
    fabrics: optionList(formData, "fabrics"),
    colours: optionList(formData, "colours"),
    sizes: optionList(formData, "sizes"),
    ...seoFields(formData),
  };

  if (!id) {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (uniqueViolation(error)) return { error: `Another piece already uses “${slug}”.` };
    if (error || !data) return { error: "Couldn't create the piece — try again." };
    await savePricing(data.id, pricing);
    await refreshProduct(data.id, null);
    redirect(`/admin/products/${data.id}?created=1`);
  }

  const before = await productState(id);
  if (!before) return { error: "That piece no longer exists." };
  const { error } = await supabase.from("products").update(row).eq("id", id);
  if (uniqueViolation(error)) return { error: `Another piece already uses “${slug}”.` };
  if (error) return { error: "Couldn't save the piece — try again." };
  await rememberSlug("product", id, before.slug, slug);
  // A pricing problem is reported after the rest of the save has run, so
  // photo edits and the site refresh are never dropped because of it.
  const pricingError = await savePricing(id, pricing);

  // Photo settings.
  const { data: media } = await supabase
    .from("product_media")
    .select("id, path")
    .eq("product_id", id);
  const remove = new Set(formData.getAll("removeMedia").map(String));
  for (const m of media ?? []) {
    if (remove.has(m.id)) continue;
    const type = text(formData, `type:${m.id}`);
    await supabase
      .from("product_media")
      .update({
        alt: text(formData, `alt:${m.id}`).slice(0, 200),
        type: MEDIA_TYPES.includes(type as (typeof MEDIA_TYPES)[number]) ? type : "gallery",
        cutout: checked(formData, `cutout:${m.id}`),
        sort_order: Number(formData.get(`order:${m.id}`) ?? 0) || 0,
      })
      .eq("id", m.id);
  }
  const removed = (media ?? []).filter((m) => remove.has(m.id));
  if (removed.length > 0) {
    await supabase
      .from("product_media")
      .delete()
      .in("id", removed.map((m) => m.id));
    await removeFiles(removed.map((m) => m.path));
  }

  await refreshProduct(id, before);
  if (pricingError) return { error: pricingError };
  return { message: "Saved — the site is updated." };
}

/** Called after a photo has been uploaded to its signed URL. */
export async function addProductMedia(input: {
  productId: string;
  path: string;
  width: number;
  height: number;
  cutout: boolean;
}) {
  await requireAdmin();
  if (!input.path.startsWith("products/")) return { ok: false as const };
  const supabase = createServiceClient();
  const { data: product } = await supabase
    .from("products")
    .select("name, product_media (sort_order)")
    .eq("id", input.productId)
    .single();
  if (!product) return { ok: false as const };
  const next =
    Math.max(-1, ...product.product_media.map((m: { sort_order: number }) => m.sort_order)) + 1;
  const { error } = await supabase.from("product_media").insert({
    product_id: input.productId,
    path: input.path,
    alt: product.name,
    type: next === 0 ? "hero" : "gallery",
    cutout: input.cutout,
    width: input.width,
    height: input.height,
    sort_order: next,
  });
  if (error) return { ok: false as const };
  await refreshProduct(input.productId, null);
  return { ok: true as const };
}

// ---- Quick add ----------------------------------------------------------

const quickPhoto = z.object({
  path: z.string().regex(/^products\/[0-9a-f-]{36}\.(webp|jpg|png)$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  cutout: z.boolean(),
});

const quickSchema = z.object({
  name: z.string().trim().min(1, "Give the piece a name.").max(80),
  collectionId: z.uuid("Choose a collection."),
  garments: z.array(z.string().regex(/^[a-z0-9-]{1,80}$/)).min(1, "Choose what the piece is.").max(6),
  tier: z.enum(TIER_IDS, { message: "Choose the tier it is made in." }),
  colour: z.string().trim().max(40),
  description: z.string().trim().max(2000),
  featured: z.boolean(),
  photos: z.array(quickPhoto).min(1, "Add at least one photo.").max(12),
  customPrice: z.number().int().min(0).max(999_999_999).nullable(),
});

export type QuickAddInput = z.input<typeof quickSchema>;
export type QuickAddResult =
  | { ok: true; id: string; href: string; name: string }
  | { ok: false; error: string };

/**
 * One call publishes a whole piece: the photos are already uploaded (signed
 * URLs), everything not asked for — address, fabrics, colours, add-ons, SEO —
 * is filled in from defaults and stays editable in the full editor.
 */
export async function quickAddProduct(input: QuickAddInput): Promise<QuickAddResult> {
  await requireAdmin();
  const parsed = quickSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;
  const supabase = createServiceClient();

  const [{ data: collection }, { data: rateCard }] = await Promise.all([
    supabase.from("collections").select("slug").eq("id", d.collectionId).maybeSingle(),
    supabase.from("rate_card").select("slug"),
  ]);
  if (!collection) return { ok: false, error: "That collection no longer exists." };
  const known = new Set((rateCard ?? []).map((r) => r.slug));
  if (!d.garments.every((g) => known.has(g))) {
    return { ok: false, error: "That garment isn't on the rate card any more — reload the page." };
  }
  if (d.customPrice != null) {
    const customError = await checkCustomPrice(d.garments, d.tier, d.customPrice);
    if (customError) return { ok: false, error: customError };
  }

  const { fabrics, colours, addOns } = pieceDefaults(d.garments, d.colour);
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("collection_id", d.collectionId);

  // The owner never sees the address: pick a free one.
  const base = slugify(d.name) || "piece";
  let slug = base;
  let id: string | undefined;
  for (let n = 2; n < 50 && !id; n++) {
    const { data, error } = await supabase
      .from("products")
      .insert({
        slug,
        name: d.name,
        collection_id: d.collectionId,
        description: d.description,
        price: null,
        featured: d.featured,
        available: true,
        whatsapp_enabled: true,
        sort_order: (count ?? 0) + 1,
        fabrics,
        colours,
        garments: d.garments,
        tiers: [d.tier],
        add_ons: addOns,
        // Only sent when set, so Quick add works before the custom-price migration.
        ...(d.customPrice != null && { custom_price: d.customPrice }),
      })
      .select("id")
      .single();
    if (data) id = data.id;
    else if (uniqueViolation(error)) slug = `${base}-${n}`;
    else if (missingColumn(error) && d.customPrice != null) {
      await removeFiles(d.photos.map((p) => p.path));
      return {
        ok: false,
        error: "The custom price needs the custom-price migration applied first — leave it empty for now.",
      };
    } else break;
  }
  if (!id) {
    await removeFiles(d.photos.map((p) => p.path));
    return { ok: false, error: "Couldn't publish the piece — try again." };
  }

  const { error: mediaError } = await supabase.from("product_media").insert(
    d.photos.map((p, i) => ({
      product_id: id,
      path: p.path,
      alt: i === 0 ? d.name : `${d.name} — photo ${i + 1}`,
      type: i === 0 ? "hero" : "gallery",
      cutout: p.cutout,
      width: p.width,
      height: p.height,
      sort_order: i,
    })),
  );
  if (mediaError) {
    // Don't leave a piece without photos on the site.
    await supabase.from("products").delete().eq("id", id);
    await removeFiles(d.photos.map((p) => p.path));
    return { ok: false, error: "Couldn't save the photos — try again." };
  }

  await refreshProduct(id, null);
  return { ok: true, id, href: `/collections/${collection.slug}/${slug}`, name: d.name };
}

/**
 * Photos uploaded in Quick add and then removed (or the page abandoned)
 * before publishing. Only deletes files no piece uses.
 */
export async function discardCatalogueUploads(paths: string[]) {
  await requireAdmin();
  const list = paths.filter((p) => quickPhoto.shape.path.safeParse(p).success).slice(0, 24);
  if (list.length === 0) return;
  const { data } = await createServiceClient().from("product_media").select("path").in("path", list);
  const used = new Set((data ?? []).map((m) => m.path));
  await removeFiles(list.filter((p) => !used.has(p)));
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const supabase = createServiceClient();
  const [before, { data: media }] = await Promise.all([
    productState(id),
    supabase.from("product_media").select("path").eq("product_id", id),
  ]);
  await supabase.from("products").delete().eq("id", id);
  await forgetRedirects(id);
  await removeFiles((media ?? []).map((m) => m.path));
  refreshTags(productChangeTags(before, null));
  redirect("/admin/products");
}

// ---- Collections --------------------------------------------------------

const collectionSchema = z.object({
  name: z.string().trim().min(1, "Give the collection a name.").max(60),
  slug: z.string().trim().max(80),
  tagline: z.string().trim().max(120),
  headline: z.string().trim().max(120),
  singular: z.string().trim().max(40),
  description: z.string().trim().max(600),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export async function saveCollection(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = createServiceClient();
  const id = text(formData, "id");

  const parsed = collectionSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    tagline: text(formData, "tagline"),
    headline: text(formData, "headline"),
    singular: text(formData, "singular"),
    description: text(formData, "description"),
    sortOrder: text(formData, "sortOrder") || "0",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const slug = slugify(d.slug || d.name);
  if (!slug) return { error: "The web address needs letters or numbers." };

  const heroPath = text(formData, "heroImagePath") || null;
  const backdropPath = text(formData, "backdropPath") || null;
  for (const path of [heroPath, backdropPath]) {
    if (path && !path.startsWith("collections/")) return { error: "Invalid photo." };
  }

  const row = {
    name: d.name,
    slug,
    tagline: d.tagline,
    headline: d.headline || null,
    singular: d.singular || null,
    description: d.description,
    sort_order: d.sortOrder,
    featured: checked(formData, "featured"),
    hero_image_path: heroPath,
    hero_image_alt: text(formData, "heroImageAlt").slice(0, 200),
    hero_image_cutout: checked(formData, "heroImageCutout"),
    hero_image_position: text(formData, "heroImagePosition") || null,
    backdrop_path: backdropPath,
    ...seoFields(formData),
  };

  if (!id) {
    const { data, error } = await supabase.from("collections").insert(row).select("id").single();
    if (uniqueViolation(error)) return { error: `Another collection already uses “${slug}”.` };
    if (error || !data) return { error: "Couldn't create the collection — try again." };
    refreshTags(collectionChangeTags(true));
    redirect(`/admin/collections/${data.id}?created=1`);
  }

  const { data: before } = await supabase
    .from("collections")
    .select("slug, hero_image_path, backdrop_path")
    .eq("id", id)
    .single();
  const { error } = await supabase.from("collections").update(row).eq("id", id);
  if (uniqueViolation(error)) return { error: `Another collection already uses “${slug}”.` };
  if (error) return { error: "Couldn't save the collection — try again." };
  await rememberSlug("collection", id, before?.slug, slug);

  // Photos that were replaced or removed.
  await removeFiles([
    before?.hero_image_path !== heroPath ? before?.hero_image_path : null,
    before?.backdrop_path !== backdropPath ? before?.backdrop_path : null,
  ]);

  refreshTags(collectionChangeTags(before?.slug !== slug));
  return { message: "Saved — the site is updated." };
}

export async function deleteCollection(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(formData, "id");
  const supabase = createServiceClient();
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("collection_id", id);
  if ((count ?? 0) > 0) {
    return { error: "Move or delete this collection's pieces first." };
  }
  const { data } = await supabase
    .from("collections")
    .select("hero_image_path, backdrop_path")
    .eq("id", id)
    .single();
  await supabase.from("collections").delete().eq("id", id);
  await forgetRedirects(id);
  await removeFiles([data?.hero_image_path, data?.backdrop_path]);
  refreshTags(collectionChangeTags(true));
  redirect("/admin/collections");
}

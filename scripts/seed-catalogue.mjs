// One-time import of the starter catalogue into Supabase: the six collections
// and six pieces the site was designed with, with their photos uploaded from
// public/images to the `catalogue` bucket. Safe to re-run — anything whose
// slug already exists is left untouched.
//
//   node --env-file=.env.local scripts/seed-catalogue.mjs
//
// Imagery is placeholder: edit it in /admin afterwards. Prices come from the
// rate card (supabase/migrations/20261112090000_pricing.sql): each piece lists
// the rate-card garments it is made of, and re-running this script re-links
// existing pieces to the rate card without touching anything else.

import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (see .env.example).");
  process.exit(1);
}

const supabase = createClient(url, secret, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const MIME = { ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
const uploaded = new Map();

/** Uploads public/<file> once and returns its storage path. */
async function upload(file, folder) {
  const key = `${folder}:${file}`;
  if (uploaded.has(key)) return uploaded.get(key);
  const path = `${folder}/${file.split("/").pop()}`;
  const body = await readFile(new URL(`../public/${file}`, import.meta.url));
  const { error } = await supabase.storage
    .from("catalogue")
    .upload(path, body, { contentType: MIME[extname(file)], upsert: true });
  if (error) throw new Error(`Upload ${file}: ${error.message}`);
  uploaded.set(key, path);
  return path;
}

const COLLECTIONS = [
  {
    slug: "native",
    name: "Native",
    tagline: "Cultural elegance for life’s special moments.",
    headline: "Heritage, Worn with Intent.",
    description: "Traditional African expression interpreted through contemporary tailoring.",
    hero: { file: "images/hero/model-agbada-sitting.png", alt: "A man seated in a brown embroidered Agbada and matching fila", position: "50% 0%" },
    backdrop: "images/collections/native/backdrop.webp",
    featured: true,
  },
  {
    slug: "suits",
    name: "Suits",
    tagline: "Timeless tailoring for the modern man.",
    headline: "Modern Tailoring for the Modern Man.",
    singular: "Suit",
    description: "Modern tailoring, precision, confidence.",
    hero: { file: "images/hero/model-suit-standing.png", alt: "A man in a dark tailored suit with a silk pocket square", position: "50% 4%" },
    backdrop: "images/collections/suits/backdrop.webp",
    featured: true,
  },
  {
    slug: "senator",
    name: "Senator",
    tagline: "Refined tradition for everyday distinction.",
    headline: "Refined Tradition, Everyday Distinction.",
    singular: "Senator",
    description: "Modern heritage and refined traditional tailoring.",
    hero: { file: "images/hero/model-senator-standing.png", alt: "A man in an ivory Senator with fine embroidery at the placket", position: "50% 4%" },
    backdrop: "images/collections/senator/backdrop.webp",
    featured: true,
  },
  {
    slug: "agbada",
    name: "Agbada",
    tagline: "Royal presence. Modern expression.",
    headline: "Royal Presence. Modern Expression.",
    singular: "Agbada",
    description: "The full three-piece Agbada — grand drape, hand-finished embroidery, made for ceremony.",
    hero: { file: "images/collections/native/garment.webp", alt: "A brown embroidered Agbada on a tailor’s form", cutout: true },
    backdrop: "images/collections/native/backdrop.webp",
    featured: true,
  },
  {
    slug: "kaftans",
    name: "Kaftans",
    tagline: "Effortless style for every occasion.",
    headline: "Effortless, for Every Occasion.",
    singular: "Kaftan",
    description: "Clean-lined kaftans for daytime ceremony and quiet occasions.",
    featured: true,
  },
  {
    slug: "shirts",
    name: "Shirts",
    tagline: "The foundation of every look.",
    headline: "The Foundation of Every Look.",
    singular: "Shirt",
    description: "Tailored shirts cut to pair with suits and native wear alike.",
    featured: false,
  },
];

const PRODUCTS = [
  {
    collection: "native",
    slug: "brocade-agbada",
    name: "Brocade Agbada",
    description: "A full-drape Agbada in hand-embroidered brocade, cut for ceremony and built to move.",
    garments: ["kaftan-three-piece"],
    addOns: [],
    featured: true,
    media: [{ file: "images/collections/native/garment.webp", alt: "Brocade Agbada on a tailor’s form, embroidered bib and flowing sleeves", cutout: true, type: "hero" }],
  },
  {
    collection: "suits",
    slug: "charcoal-three-piece",
    name: "Charcoal Three-Piece",
    description: "A three-piece for the room that needs no introduction.",
    garments: ["suit", "waistcoat"],
    addOns: ["shirt"],
    featured: true,
    media: [{ file: "images/collections/suits/garment.webp", alt: "Charcoal pinstripe three-piece suit on a tailor’s form", cutout: true, type: "hero" }],
  },
  {
    collection: "senator",
    slug: "classic-senator",
    name: "Classic Senator",
    description: "The Senator, reworked — clean lines, structured collar, modern heritage.",
    garments: ["kaftan-two-piece"],
    addOns: ["pants"],
    featured: true,
    media: [{ file: "images/collections/senator/garment.webp", alt: "Ivory Senator with an embroidered placket on a tailor’s form", cutout: true, type: "hero" }],
  },
  {
    collection: "suits",
    slug: "midnight-two-piece",
    name: "Midnight Two-Piece",
    description: "A precision-tailored two-piece in Italian wool — one button, sharp shoulder, full canvas.",
    garments: ["suit"],
    addOns: ["waistcoat", "shirt", "pants"],
    media: [{ file: "images/hero/model-suit-standing.png", alt: "A man in the Midnight Two-Piece with a silk pocket square", type: "model", position: "50% 6%" }],
  },
  {
    collection: "senator",
    slug: "linen-senator",
    name: "Linen Senator",
    description: "Lightweight linen Senator for warm-weather occasions.",
    garments: ["kaftan-two-piece"],
    addOns: ["pants"],
    media: [{ file: "images/hero/model-senator-standing.png", alt: "A man in an ivory linen Senator", type: "model", position: "50% 6%" }],
  },
  {
    collection: "kaftans",
    slug: "ivory-kaftan",
    name: "Ivory Kaftan",
    description: "Understated native wear in raw silk ivory — for daytime ceremony and quiet occasions.",
    garments: ["kaftan-two-piece"],
    addOns: ["pants"],
    media: [],
  },
];

/** Prices the piece from the rate card. Needs the pricing migration. */
async function linkToRateCard(id, p) {
  const { error } = await supabase
    .from("products")
    .update({ garments: p.garments, add_ons: p.addOns, tiers: ["bronze", "silver", "gold"], price: null })
    .eq("id", id);
  if (error) throw new Error(`Rate-card link for ${p.slug}: ${error.message} — apply the pricing migration first.`);
}

const collectionIds = new Map();

for (const [i, c] of COLLECTIONS.entries()) {
  const { data: existing } = await supabase.from("collections").select("id").eq("slug", c.slug).maybeSingle();
  if (existing) {
    collectionIds.set(c.slug, existing.id);
    console.log(`· collection ${c.slug} exists — skipped`);
    continue;
  }
  const { data, error } = await supabase
    .from("collections")
    .insert({
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      headline: c.headline,
      singular: c.singular ?? null,
      description: c.description,
      hero_image_path: c.hero ? await upload(c.hero.file, `collections/${c.slug}`) : null,
      hero_image_alt: c.hero?.alt ?? "",
      hero_image_cutout: Boolean(c.hero?.cutout),
      hero_image_position: c.hero?.position ?? null,
      backdrop_path: c.backdrop ? await upload(c.backdrop, `collections/${c.slug}`) : null,
      featured: c.featured,
      sort_order: i + 1,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Collection ${c.slug}: ${error.message}`);
  collectionIds.set(c.slug, data.id);
  console.log(`✓ collection ${c.slug}`);
}

for (const [i, p] of PRODUCTS.entries()) {
  const { data: existing } = await supabase.from("products").select("id").eq("slug", p.slug).maybeSingle();
  if (existing) {
    await linkToRateCard(existing.id, p);
    console.log(`· product ${p.slug} exists — re-linked to the rate card`);
    continue;
  }
  const { data, error } = await supabase
    .from("products")
    .insert({
      collection_id: collectionIds.get(p.collection),
      slug: p.slug,
      name: p.name,
      description: p.description,
      price: null,
      featured: Boolean(p.featured),
      sort_order: i + 1,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Product ${p.slug}: ${error.message}`);
  await linkToRateCard(data.id, p);

  for (const [n, m] of p.media.entries()) {
    const path = await upload(m.file, `products/${p.slug}`);
    const { error: mediaError } = await supabase.from("product_media").insert({
      product_id: data.id,
      path,
      alt: m.alt,
      type: m.type,
      cutout: Boolean(m.cutout),
      position: m.position ?? null,
      sort_order: n,
    });
    if (mediaError) throw new Error(`Media for ${p.slug}: ${mediaError.message}`);
  }
  console.log(`✓ product ${p.slug}`);
}

console.log("Done. Edit everything in /admin/products and /admin/collections.");

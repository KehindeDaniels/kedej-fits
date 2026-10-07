/*
 * Alt-text strategy. Admins can write alt text per photo; when they haven't
 * (or left the upload default, which is just the piece's name) we describe the
 * photo from what we know about it — what the shot is of, which piece, which
 * collection. Decorative images get an empty alt at the call site, not here.
 */
import { clean, mentions } from "@/lib/seo/text";
import type { ProductMedia, ProductMediaType, ProductWithCollection } from "@/types/catalogue";

const SHOT: Record<ProductMediaType, (name: string) => string> = {
  hero: (name) => name,
  gallery: (name) => name,
  model: (name) => `${name}, worn by a model`,
  detail: (name) => `Close-up detail of the ${name}`,
  fabric: (name) => `Fabric of the ${name}`,
};

/** Alt text for one product photo. */
export function productImageAlt(
  media: Pick<ProductMedia, "alt" | "type" | "cutout">,
  product: Pick<ProductWithCollection, "name" | "collection">,
  index = 0,
): string {
  const custom = clean(media.alt);
  // The upload default is the product's own name — treat it as "not written".
  if (custom && custom.toLowerCase() !== product.name.toLowerCase()) return custom;

  const base = SHOT[media.type](product.name);
  const context = mentions(product.name, product.collection.name, product.collection.singular)
    ? ""
    : ` — ${product.collection.name} by KEDEJ FITS`;
  const form = media.cutout && (media.type === "hero" || media.type === "gallery")
    ? " on a tailor's form"
    : "";
  // Gallery shots after the first would otherwise all read identically.
  const nth = media.type === "gallery" && index > 0 ? `, view ${index + 1}` : "";
  return `${base}${form}${nth}${context}`;
}

/** Alt text for a collection's hero image. */
export function collectionImageAlt(collection: { name: string; heroImage?: { alt: string } }) {
  const custom = clean(collection.heroImage?.alt);
  return custom && custom.toLowerCase() !== collection.name.toLowerCase()
    ? custom
    : `${collection.name} collection by KEDEJ FITS`;
}

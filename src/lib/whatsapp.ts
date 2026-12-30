/*
 * WhatsApp message builders. The business number itself is managed in
 * /admin/settings and passed in by each caller (see getSiteSettings /
 * useSiteSettings).
 */

import { formatNaira, type Quote } from "@/lib/pricing";

export interface PieceOptions {
  /** Omitted when the piece offers no choice of that kind. */
  fabric?: string;
  colour?: string;
  size?: string;
  quantity: number;
  notes: string;
}

/** From the product page — names the piece, the chosen options and its link. */
export function buildConfiguredEnquiryMessage(piece: {
  name: string;
  collectionName: string;
  price?: number;
  /** Rate-card pieces: the priced selection, line by line. */
  quote?: Quote;
  /** e.g. "Silver · Sewing only" */
  selection?: string;
  url?: string;
  options: PieceOptions;
}) {
  const { options, quote } = piece;
  const lines = [`Hello KAYDEJ FITS, I'd like to order the ${piece.name} (${piece.collectionName}).`];
  if (piece.selection) lines.push(`Tier: ${piece.selection}`);
  lines.push(``);
  if (options.fabric) lines.push(`Fabric: ${options.fabric}`);
  if (options.colour) lines.push(`Colour: ${options.colour}`);
  if (options.size) lines.push(`Size: ${options.size}`);
  lines.push(`Quantity: ${options.quantity}`);
  if (quote) {
    lines.push(``);
    for (const line of quote.lines) {
      lines.push(`${line.label}${line.detail ? ` (${line.detail})` : ""}: ${formatNaira(line.amount)}`);
    }
    lines.push(
      quote.quantity > 1
        ? `Total: ${formatNaira(quote.total)} (${quote.quantity} × ${formatNaira(quote.unit)})`
        : `Total: ${formatNaira(quote.total)}`,
    );
  } else {
    lines.push(`Price: ${piece.price ? formatNaira(piece.price) : "on request"}`);
  }
  if (options.notes.trim()) lines.push(``, `Notes: ${options.notes.trim()}`);
  if (piece.url) lines.push(``, `Product: ${piece.url}`);
  lines.push(``, `Please let me know the next step for measurements.`);
  return lines.join("\n");
}

/** Opening message for a product's WhatsApp CTA — names the exact piece and links it. */
export function buildProductEnquiryMessage(product: {
  name: string;
  collectionName: string;
  price?: number;
  /** The price is the lowest of several (tiers / services). */
  priceFrom?: boolean;
  /** Absolute product URL, so the team sees exactly which piece. */
  url?: string;
  /** Chosen on the pricing page, e.g. { label: "Silver · Sewing only", price: 45000 }. */
  selection?: { label: string; price?: number };
}) {
  const sel = product.selection;
  const price = sel
    ? ` in ${sel.label}${sel.price ? `, priced at ${formatNaira(sel.price)}` : ""}`
    : product.price
      ? ` ${product.priceFrom ? "from" : "priced at"} ${formatNaira(product.price)}`
      : "";
  const lines = [
    `Hello KAYDEJ FITS, I'm interested in the ${product.name} (${product.collectionName})${price}.`,
  ];
  if (product.url) lines.push(``, `Product: ${product.url}`);
  lines.push(``, `I'd like to discuss availability and customisation.`);
  return lines.join("\n");
}

/** From a client story — the visitor wants the look someone else is wearing. */
export function buildLookEnquiryMessage(look: {
  productName: string;
  wornBy: string;
  url?: string;
}) {
  const lines = [
    `Hello KAYDEJ FITS, I saw the ${look.productName} worn by ${look.wornBy} on your site and I'd like this look.`,
    `I'd like to know more about price, availability and fitting.`,
  ];
  if (look.url) lines.push(``, `Product: ${look.url}`);
  return lines.join("\n");
}

/** From a testimonial not linked to a catalogue piece — the look itself is the request. */
export function buildTestimonialLookMessage(look: { wornBy: string; url?: string }) {
  const lines = [
    `Hello KAYDEJ FITS, I saw ${look.wornBy}'s look in your client testimonials and I'd like something like it.`,
    `Could we talk about price, fabric and fitting?`,
  ];
  if (look.url) lines.push(``, `Look: ${look.url}`);
  return lines.join("\n");
}

/** A client's own story, sent to the team until stories upload to Supabase. */
export function buildStorySubmissionMessage(story: {
  name: string;
  location?: string;
  piece?: string;
  message: string;
  instagram?: string;
}) {
  const lines = [
    `Hello KAYDEJ FITS, I'd like to leave a testimonial for your website.`,
    ``,
    `Name: ${story.name}`,
  ];
  if (story.location) lines.push(`City: ${story.location}`);
  if (story.piece) lines.push(`Wearing: ${story.piece}`);
  if (story.instagram) lines.push(`Instagram: ${story.instagram}`);
  if (story.message) lines.push(``, story.message);
  lines.push(
    ``,
    `I'll attach my photos in this chat. You're welcome to feature them on your site.`,
  );
  return lines.join("\n");
}

/** Optional heads-up after a client has uploaded their story on the site. */
export function buildStoryNotificationMessage(story: { name: string; piece?: string }) {
  const wearing = story.piece ? `, wearing the ${story.piece}` : "";
  return `Hello KAYDEJ FITS, I've just left a testimonial on your website (${story.name}${wearing}). Looking forward to seeing it!`;
}

export function buildWhatsAppUrl(message: string, number: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

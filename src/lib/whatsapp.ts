import type { Style } from "@/types/style";

/**
 * The one place the business number lives — every WhatsApp link reads it.
 * International format, digits only: no "+", spaces or leading 0
 * (e.g. 0803 123 4567 → "2348031234567").
 * Placeholder — real business number is still pending (see PRODUCT.md).
 */
export const WHATSAPP_NUMBER = "2348052463881";

export interface StyleConfiguration {
  fabric: string;
  colour: string;
  size: string;
  quantity: number;
  notes: string;
}

function formatPrice(style: Style) {
  if (!style.price) return "Enquire";
  return `₦${style.price.toLocaleString("en-NG")}`;
}

/**
 * Builds the structured enquiry message client-side (brief §78). In
 * production this reference comes from the Supabase-saved enquiry row
 * (brief §42, §79) created before the redirect; there's no backend yet, so
 * this is a locally generated stand-in reference, not a persisted one.
 */
export function buildEnquiryReference(style: Style) {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  return `KF-${style.category.toUpperCase()}-${stamp}`;
}

export function buildWhatsAppMessage(
  style: Style,
  config: StyleConfiguration,
  reference: string,
) {
  const lines = [
    `Hello, I would like to enquire about:`,
    ``,
    `Style: ${style.name}`,
    `Category: ${style.category}`,
    `Price: ${formatPrice(style)}`,
    ``,
    `Fabric: ${config.fabric}`,
    `Colour: ${config.colour}`,
    `Size: ${config.size}`,
    `Quantity: ${config.quantity}`,
  ];

  if (config.notes.trim()) {
    lines.push(``, `Notes:`, config.notes.trim());
  }

  lines.push(``, `Reference: ${reference}`);

  return lines.join("\n");
}

/** Opening message for a product's WhatsApp CTA — names the exact piece and links it. */
export function buildProductEnquiryMessage(product: {
  name: string;
  collectionName: string;
  price?: number;
  /** Absolute product URL, so the team sees exactly which piece. */
  url?: string;
}) {
  const price = product.price
    ? ` priced at ₦${product.price.toLocaleString("en-NG")}`
    : "";
  const lines = [
    `Hello KEDEJ FITS, I'm interested in the ${product.name} (${product.collectionName})${price}.`,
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
    `Hello KEDEJ FITS, I saw the ${look.productName} worn by ${look.wornBy} on your site and I'd like this look.`,
    `I'd like to know more about price, availability and fitting.`,
  ];
  if (look.url) lines.push(``, `Product: ${look.url}`);
  return lines.join("\n");
}

/** From a testimonial not linked to a catalogue piece — the look itself is the request. */
export function buildTestimonialLookMessage(look: { wornBy: string; url?: string }) {
  const lines = [
    `Hello KEDEJ FITS, I saw ${look.wornBy}'s look in your client testimonials and I'd like something like it.`,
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
    `Hello KEDEJ FITS, I'd like to leave a testimonial for your website.`,
    ``,
    `Name: ${story.name}`,
  ];
  if (story.location) lines.push(`City: ${story.location}`);
  if (story.piece) lines.push(`Wearing: ${story.piece}`);
  if (story.instagram) lines.push(`Instagram: ${story.instagram}`);
  lines.push(``, story.message);
  lines.push(
    ``,
    `I'll attach my photos in this chat. You're welcome to feature them on your site.`,
  );
  return lines.join("\n");
}

/** Optional heads-up after a client has uploaded their story on the site. */
export function buildStoryNotificationMessage(story: { name: string; piece?: string }) {
  const wearing = story.piece ? `, wearing the ${story.piece}` : "";
  return `Hello KEDEJ FITS, I've just left a testimonial on your website (${story.name}${wearing}). Looking forward to seeing it!`;
}

export function buildWhatsAppUrl(message: string, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

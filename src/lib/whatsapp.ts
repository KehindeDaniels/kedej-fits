import type { Style } from "@/types/style";

/** Placeholder — real business number is still pending (see PRODUCT.md). */
export const WHATSAPP_NUMBER = "0000000000";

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

export function buildWhatsAppUrl(message: string, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/*
 * Conversion events, sent to Vercel Web Analytics (and to a tag manager's
 * `dataLayer` if one is ever installed). An event may say which garment, tier or
 * page it concerns; it never carries what a customer typed, their measurements,
 * or anything that identifies them. Unknown properties are dropped here, so a
 * careless caller can't leak one.
 */
import { track as sendToVercel } from "@vercel/analytics";

export type AnalyticsEvent =
  | "pricing_page_view"
  | "pricing_category_selected"
  | "pricing_garment_type_selected"
  | "pricing_service_selected"
  | "pricing_tier_selected"
  | "pricing_all_tiers_toggled"
  | "pricing_product_clicked"
  | "listing_narrowed"
  | "product_enquiry_started"
  | "bag_piece_added"
  | "order_started";

const ALLOWED = [
  "source",
  "category",
  "collection",
  "garment_type",
  "service",
  "tier",
  "view",
  "product_id",
  "lines",
] as const;

type Props = Record<string, string | number | boolean | null | undefined>;

export function safeProps(props: Props) {
  const out: Record<string, string | number | boolean> = {};
  for (const key of ALLOWED) {
    const value = props[key];
    if (value != null) out[key] = typeof value === "string" ? value.slice(0, 80) : value;
  }
  return out;
}

export function track(event: AnalyticsEvent, props: Props = {}) {
  if (typeof window === "undefined") return;
  const safe = safeProps(props);
  sendToVercel(event, safe);
  const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  if (Array.isArray(layer)) layer.push({ event, ...safe });
}

/** Page addresses are reported without their parameters: a search is the customer's own words. */
export function withoutQuery(url: string): string {
  return url.split(/[?#]/)[0];
}

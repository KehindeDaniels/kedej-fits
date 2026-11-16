/*
 * Conversion events. The site has no analytics vendor yet, so this only
 * forwards to a tag manager's `dataLayer` when one is installed — otherwise
 * it is a no-op. Never pass personal details or measurements here.
 */

export type PricingEvent =
  | "pricing_page_view"
  | "pricing_category_selected"
  | "pricing_garment_type_selected"
  | "pricing_service_selected"
  | "pricing_tier_selected"
  | "pricing_all_tiers_toggled"
  | "pricing_product_clicked"
  | "product_enquiry_started";

type Props = Record<string, string | number | boolean | null | undefined>;

export function track(event: PricingEvent, props: Props = {}) {
  if (typeof window === "undefined") return;
  const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
  if (Array.isArray(layer)) layer.push({ event, ...props });
}

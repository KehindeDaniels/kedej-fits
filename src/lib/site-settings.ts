/* Shared shape and helpers for site settings — safe on client and server. */

export interface SiteSettings {
  /** International format, digits only, e.g. "2348031234567". */
  whatsappNumber: string;
  email: string;
  phone: string;
  /** Handle without the @. */
  instagram: string;
  tiktok: string;
  studioAddress: string;
  /** Short line in the footer, e.g. "Lagos, Nigeria". */
  locationLine: string;
}

/** Used until settings are saved in /admin/settings (or if they can't load). */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsappNumber: "2348052463881",
  email: "hello@kaydejfits.com",
  phone: "",
  instagram: "kedejfits",
  tiktok: "",
  studioAddress: "Lagos, Nigeria — by appointment",
  locationLine: "Lagos, Nigeria",
};

/**
 * Accepts what people actually type — "+234 803 123 4567", "0803 123 4567",
 * "2348031234567" — and returns WhatsApp's digits-only international form,
 * or null if it can't be a phone number. Local numbers starting with 0 are
 * taken as Nigerian.
 */
export function normaliseWhatsAppNumber(input: string): string | null {
  let digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  digits = digits.replace(/\D/g, "");
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** "2348031234567" → "+234 803 123 4567" for display. */
export function formatWhatsAppNumber(digits: string) {
  const match = digits.match(/^234(\d{3})(\d{3})(\d{4})$/);
  return match ? `+234 ${match[1]} ${match[2]} ${match[3]}` : `+${digits}`;
}

export function instagramUrl(handle: string) {
  return handle ? `https://instagram.com/${handle.replace(/^@/, "")}` : "";
}

export function tiktokUrl(handle: string) {
  return handle ? `https://tiktok.com/@${handle.replace(/^@/, "")}` : "";
}

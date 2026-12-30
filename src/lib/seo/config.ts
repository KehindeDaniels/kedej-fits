/*
 * The one place that knows the site's address and brand identity. Every
 * canonical URL, Open Graph URL, sitemap entry and JSON-LD `url` is built from
 * here — never write the domain anywhere else.
 */

export const SITE_NAME = "KEDEJ FITS";
export const SITE_TAGLINE = "Bespoke Nigerian Menswear";
export const LOCALE = "en_NG";

/** The address the live site is served from today. Change it when a custom domain is connected. */
const PRODUCTION_FALLBACK_URL = "https://kedej-fits.vercel.app";

/**
 * Canonical origin, no trailing slash. Set NEXT_PUBLIC_SITE_URL on every
 * deployment (production, staging) to that deployment's own address.
 * Without it: Vercel preview deployments use their own URL, local development
 * uses localhost, and only a production build falls back to the live domain.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  // Vercel supplies these itself, so a deployment is correct with no setup.
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return process.env.NODE_ENV === "production"
    ? PRODUCTION_FALLBACK_URL
    : "http://localhost:3000";
}

/**
 * Whether search engines may index this deployment. Off for Vercel previews
 * and for anything with SITE_NOINDEX=1 (use it on staging) — so a staging
 * copy never competes with, or duplicates, the live site.
 */
export function isIndexingAllowed(): boolean {
  if (process.env.SITE_NOINDEX === "1" || process.env.SITE_NOINDEX === "true") return false;
  if (process.env.VERCEL_ENV === "preview") return false;
  return process.env.NODE_ENV === "production";
}

/**
 * The single canonical form of a path: absolute, no query string or hash, no
 * trailing slash (except the homepage, which is the bare origin + "/").
 */
export function canonicalUrl(path = "/"): string {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, "");
  return `${getSiteUrl()}${clean || "/"}`;
}

/** Absolute URL for an asset that may already be absolute (e.g. Supabase). */
export function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${getSiteUrl()}${pathOrUrl}`;
}

/**
 * Robots meta for a page. `follow` without `index` keeps a page out of results
 * while its links still count; a deployment that isn't indexable gets neither.
 */
export function robotsFor(index: boolean, follow = index) {
  if (!isIndexingAllowed()) return { index: false, follow: false };
  if (!index) return { index: false, follow };
  return {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" as const },
  };
}

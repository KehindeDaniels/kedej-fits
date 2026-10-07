import type { MetadataRoute } from "next";
import { canonicalUrl, isIndexingAllowed } from "@/lib/seo/config";

/**
 * Public pages, images and assets are crawlable; the admin is not. (The admin
 * is also noindex in its own metadata — robots.txt alone doesn't remove a URL
 * from results.) Non-production deployments disallow everything.
 */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexingAllowed()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin"] },
    sitemap: canonicalUrl("/sitemap.xml"),
  };
}

import { getCollections } from "@/lib/data/catalogue";
import { getSiteSettings } from "@/lib/data/site-settings";
import { pageCopy } from "@/lib/seo/copy";
import { JsonLd, buildOrganizationJsonLd } from "@/lib/seo/jsonld";

/**
 * Organisation + WebSite entities, from the live site settings. Rendered on
 * the pages that describe the business itself (home, about, contact); every
 * other page references the same entity by @id.
 */
export async function OrganizationJsonLd() {
  const [settings, collections] = await Promise.all([getSiteSettings(), getCollections()]);
  const { description } = pageCopy("home", {
    collectionNames: collections.map((c) => c.name),
    locationLine: settings.locationLine,
  });
  return <JsonLd data={buildOrganizationJsonLd(settings, description)} />;
}

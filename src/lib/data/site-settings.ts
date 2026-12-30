import "server-only";

import { cache } from "react";
import { TAG } from "@/lib/catalogue/cache-tags";
import {
  DataUnavailableError,
  createPublicReadClient,
  hasDatabase,
  isMissingTable,
} from "@/lib/supabase/cached";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/site-settings";

/**
 * Site settings from Supabase (one row). The defaults apply only when nothing
 * has been saved: on an outage this throws, because publishing the default
 * WhatsApp number would send orders to a number the owner may have replaced.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!hasDatabase()) return DEFAULT_SITE_SETTINGS;

  const { data: rows, error } = await createPublicReadClient([TAG.settings])
    .from("site_settings")
    .select("whatsapp_number, email, phone, instagram, tiktok, studio_address, location_line")
    .eq("id", 1)
    .limit(1);
  if (error && !isMissingTable(error)) throw new DataUnavailableError("Site settings", error);
  const data = rows?.[0];
  if (!data) return DEFAULT_SITE_SETTINGS;

  return {
    whatsappNumber: data.whatsapp_number,
    email: data.email ?? "",
    phone: data.phone ?? "",
    instagram: data.instagram ?? "",
    tiktok: data.tiktok ?? "",
    studioAddress: data.studio_address ?? "",
    locationLine: data.location_line ?? "",
  };
});

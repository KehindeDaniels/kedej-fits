import "server-only";

import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/site-settings";

/** Site settings from Supabase (one row), falling back to the defaults. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return DEFAULT_SITE_SETTINGS;

  const { data, error } = await createServiceClient()
    .from("site_settings")
    .select("whatsapp_number, email, phone, instagram, tiktok, studio_address, location_line")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("[settings] failed to load", error);
    return DEFAULT_SITE_SETTINGS;
  }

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

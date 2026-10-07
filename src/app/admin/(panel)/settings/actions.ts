"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/dal";
import { normaliseWhatsAppNumber } from "@/lib/site-settings";
import { createServiceClient } from "@/lib/supabase/admin";
import type { FormState } from "../catalogue-actions";

const handle = z
  .string()
  .trim()
  .transform((v) => v.replace(/^https?:\/\/(www\.)?(instagram|tiktok)\.com\/@?/i, "").replace(/^@+|\/+$/g, ""))
  .pipe(z.string().max(60).regex(/^[A-Za-z0-9._]*$/, "Use just the handle, e.g. kedejfits."));

const settingsSchema = z.object({
  email: z.union([z.literal(""), z.email("That email doesn't look right.")]),
  phone: z.string().trim().max(40),
  instagram: handle,
  tiktok: handle,
  studioAddress: z.string().trim().max(200),
  locationLine: z.string().trim().max(60),
});

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const get = (key: string) => String(formData.get(key) ?? "").trim();

  const whatsapp = normaliseWhatsAppNumber(get("whatsappNumber"));
  if (!whatsapp) {
    return { error: "Enter the WhatsApp number with its country code, e.g. +234 803 123 4567." };
  }

  const parsed = settingsSchema.safeParse({
    email: get("email"),
    phone: get("phone"),
    instagram: get("instagram"),
    tiktok: get("tiktok"),
    studioAddress: get("studioAddress"),
    locationLine: get("locationLine"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const s = parsed.data;

  const { error } = await createServiceClient()
    .from("site_settings")
    .upsert({
      id: 1,
      whatsapp_number: whatsapp,
      email: s.email || null,
      phone: s.phone || null,
      instagram: s.instagram || null,
      tiktok: s.tiktok || null,
      studio_address: s.studioAddress || null,
      location_line: s.locationLine || null,
    });
  if (error) return { error: "Couldn't save the settings — try again." };

  // Every page carries the WhatsApp number and footer details.
  revalidatePath("/", "layout");
  return { message: "Saved — every WhatsApp button and contact detail now uses these." };
}

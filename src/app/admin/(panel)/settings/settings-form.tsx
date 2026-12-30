"use client";

import { useActionState, useState } from "react";
import {
  formatWhatsAppNumber,
  normaliseWhatsAppNumber,
  type SiteSettings,
} from "@/lib/site-settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { FormState } from "../catalogue-actions";
import { FIELD, LABEL, Notice, PRIMARY } from "../ui";
import { saveSettings } from "./actions";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettings, {});
  const [number, setNumber] = useState(formatWhatsAppNumber(settings.whatsappNumber));
  const normalised = normaliseWhatsAppNumber(number);

  return (
    <form action={action} className="mt-10 max-w-2xl">
      <fieldset disabled={pending} className="flex flex-col gap-12">
        <section className="flex flex-col gap-4">
          <h2 className={LABEL}>WHATSAPP</h2>
          <label className="flex flex-col gap-1">
            <span className="text-[15px]">Business WhatsApp number *</span>
            <input
              name="whatsappNumber"
              required
              inputMode="tel"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              aria-invalid={!normalised}
              className={`${FIELD} font-display text-[1.4rem] tabular-nums aria-invalid:border-[#9b3b2f]`}
              placeholder="+234 803 123 4567"
            />
          </label>
          <p className="text-xs leading-relaxed text-ink/55">
            Every WhatsApp button on the site opens a chat with this number.
            {normalised ? (
              <>
                {" "}
                It will be used as <span className="text-ink tabular-nums">+{normalised}</span> —{" "}
                <a
                  href={buildWhatsAppUrl("Test from the KAYDEJ FITS admin", normalised)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  send yourself a test message
                </a>
                .
              </>
            ) : (
              <span className="text-[#9b3b2f]"> Include the country code, e.g. +234.</span>
            )}
          </p>
        </section>

        <section className="flex flex-col gap-8">
          <h2 className={LABEL}>CONTACT DETAILS</h2>
          <p className="-mt-5 text-xs text-ink/55">
            Shown on the Contact page and in the footer. Leave a field empty to hide it.
          </p>
          <div className="grid gap-8 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-[15px]">Email</span>
              <input name="email" type="email" defaultValue={settings.email} className={FIELD} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[15px]">Phone (for calls)</span>
              <input name="phone" inputMode="tel" defaultValue={settings.phone} className={FIELD} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[15px]">Instagram handle</span>
              <input
                name="instagram"
                defaultValue={settings.instagram}
                placeholder="kedejfits"
                autoCapitalize="none"
                className={FIELD}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[15px]">TikTok handle</span>
              <input
                name="tiktok"
                defaultValue={settings.tiktok}
                placeholder="kedejfits"
                autoCapitalize="none"
                className={FIELD}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[15px]">Studio address</span>
            <input
              name="studioAddress"
              defaultValue={settings.studioAddress}
              placeholder="e.g. 12 Admiralty Way, Lekki, Lagos — by appointment"
              className={FIELD}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[15px]">Footer location line</span>
            <input
              name="locationLine"
              defaultValue={settings.locationLine}
              placeholder="Lagos, Nigeria"
              className={FIELD}
            />
          </label>
        </section>

        <Notice state={state} />

        <div className="border-t border-ink/10 pt-8">
          <button type="submit" disabled={!normalised} className={PRIMARY}>
            {pending ? "SAVING…" : "SAVE SETTINGS"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

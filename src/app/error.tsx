"use client";

import { NOTICE_ACTION, NoticePage } from "@/components/layout/notice-page";
import { useSiteSettings } from "@/components/site-settings-provider";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** A page that couldn't be built, usually because the database didn't answer. */
export default function PageError({ retry }: { error: Error; retry: () => void }) {
  const { whatsappNumber } = useSiteSettings();
  return (
    <NoticePage
      title="We Couldn’t Load This."
      actions={
        <>
          <button
            type="button"
            onClick={() => retry()}
            className={`${NOTICE_ACTION} bg-ivory text-ink hover:bg-ivory/85`}
          >
            TRY AGAIN
          </button>
          <a
            href={buildWhatsAppUrl("Hello KAYDEJ FITS", whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${NOTICE_ACTION} border border-ivory/30 hover:border-ivory`}
          >
            MESSAGE US ON WHATSAPP
          </a>
        </>
      }
    >
      Something went wrong on our side. Trying again usually fixes it. If it doesn&rsquo;t, we&rsquo;re
      on WhatsApp.
    </NoticePage>
  );
}

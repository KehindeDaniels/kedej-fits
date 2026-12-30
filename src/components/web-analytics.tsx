"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { withoutQuery } from "@/lib/analytics";

/** Visits and real-visitor Core Web Vitals. Both are cookieless, and must be switched on in Vercel. */
export function WebAnalytics() {
  return (
    <>
      <Analytics
        beforeSend={(event) =>
          event.url.includes("/admin") ? null : { ...event, url: withoutQuery(event.url) }
        }
      />
      <SpeedInsights
        beforeSend={(event) =>
          event.url.includes("/admin") ? null : { ...event, url: withoutQuery(event.url) }
        }
      />
    </>
  );
}

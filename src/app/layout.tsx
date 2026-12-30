import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { SiteSettingsProvider } from "@/components/site-settings-provider";
import { WebAnalytics } from "@/components/web-analytics";
import { getSiteSettings } from "@/lib/data/site-settings";
import { LOCALE, SITE_NAME, SITE_TAGLINE, getSiteUrl, isIndexingAllowed, robotsFor } from "@/lib/seo/config";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

/*
 * Site-wide defaults. Every public page overrides title, description,
 * canonical, Open Graph and Twitter through lib/seo/metadata.ts; this is only
 * the base URL (so relative share images resolve) and the last-resort
 * fallback. No canonical here — it would be inherited by pages that forget one.
 */
export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description:
    "African heritage, modern expression. Premium bespoke Nigerian menswear, tailored and ordered through WhatsApp.",
  applicationName: SITE_NAME,
  // Said only when it is "no": a page without the tag is indexable, and an
  // "index" here would contradict the "noindex" Next adds to a 404.
  robots: isIndexingAllowed() ? undefined : robotsFor(false),
  openGraph: { type: "website", siteName: SITE_NAME, locale: LOCALE },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory text-ink font-sans">
        <a
          href="#content"
          className="fixed top-3 left-3 z-60 -translate-y-24 bg-ivory px-5 py-3 text-[13px] text-ink focus:translate-y-0"
        >
          Skip to content
        </a>
        <SiteSettingsProvider settings={settings}>
          <ScrollReveal>{children}</ScrollReveal>
        </SiteSettingsProvider>
        <WebAnalytics />
      </body>
    </html>
  );
}

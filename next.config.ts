import type { NextConfig } from "next";
import { PARAM_KEYS } from "./src/lib/catalogue/query";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl) : null;
const supabaseIsLocal =
  supabaseHost?.hostname === "127.0.0.1" || supabaseHost?.hostname === "localhost";

const WEEK = 7 * 24 * 60 * 60;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Catalogue photography and approved testimonial photos are served from
    // Supabase's public buckets.
    remotePatterns: supabaseHost
      ? [
          new URL(`${supabaseHost.origin}/storage/v1/object/public/catalogue/**`),
          new URL(`${supabaseHost.origin}/storage/v1/object/public/client-stories/**`),
        ]
      : [],
    formats: ["image/avif", "image/webp"],
    // Uploads get a new random file name, so a photo at an address never
    // changes; replacing a file under public/ needs a new name.
    minimumCacheTTL: WEEK,
    // Only when the database itself is on this machine (local stack, tests).
    dangerouslyAllowLocalIP: supabaseIsLocal,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // The admin is never indexable — also in its page metadata, but a
        // header covers every response (errors, redirects, server actions).
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  async redirects() {
    // The internal listing route has one public address (see rewrites).
    return [{ source: "/browse/:slug", destination: "/collections/:slug", permanent: true }];
  },
  async rewrites() {
    // /collections/<slug> is a static page. Only with a listing parameter does
    // it need rendering on request, by app/browse. Other parameters (utm_…)
    // keep hitting the static page.
    return {
      beforeFiles: PARAM_KEYS.map((key) => ({
        source: "/collections/:slug",
        has: [{ type: "query" as const, key }],
        destination: "/browse/:slug",
      })),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;

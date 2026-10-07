import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl) : null;
const supabaseIsLocal =
  supabaseHost?.hostname === "127.0.0.1" || supabaseHost?.hostname === "localhost";

const nextConfig: NextConfig = {
  images: {
    // Catalogue photography and approved testimonial photos are served from
    // Supabase's public buckets.
    remotePatterns: supabaseHost
      ? [
          new URL(`${supabaseHost.origin}/storage/v1/object/public/catalogue/**`),
          new URL(`${supabaseHost.origin}/storage/v1/object/public/client-stories/**`),
        ]
      : [],
    // Only for the local Supabase stack (127.0.0.1) during development.
    dangerouslyAllowLocalIP: supabaseIsLocal && process.env.NODE_ENV !== "production",
  },
  async headers() {
    return [
      {
        // The admin is never indexable — also in its page metadata, but a
        // header covers every response (errors, redirects, server actions).
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
};

export default nextConfig;

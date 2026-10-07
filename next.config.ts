import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl) : null;
const supabaseIsLocal =
  supabaseHost?.hostname === "127.0.0.1" || supabaseHost?.hostname === "localhost";

const nextConfig: NextConfig = {
  images: {
    // Approved client-story photos are served from Supabase's public bucket.
    remotePatterns: supabaseHost
      ? [new URL(`${supabaseHost.origin}/storage/v1/object/public/client-stories/**`)]
      : [],
    // Only for the local Supabase stack (127.0.0.1) during development.
    dangerouslyAllowLocalIP: supabaseIsLocal && process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;

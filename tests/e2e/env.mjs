/** What the site is built and run with for browser tests. Nothing here is a real key. */
export const BASE_URL = "http://127.0.0.1:3200";
export const GATEWAY = "http://127.0.0.1:54391";
export const ADMIN = { email: "admin@example.com", password: "test-only-password" };
export const TEST_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: GATEWAY,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-only",
  SUPABASE_SECRET_KEY: "test-only",
  STORY_IP_SALT: "test-only",
  NEXT_PUBLIC_SITE_URL: BASE_URL,
  SITE_NOINDEX: "",
  NEXT_TELEMETRY_DISABLED: "1",
};

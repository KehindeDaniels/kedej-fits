import "server-only";

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/supabase/env";

/** Longest a public page can lag behind a change made outside the admin (scripts, SQL). */
export const PUBLIC_REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 10_000;

/**
 * Service client for PUBLIC reads only. With `tags`, responses go into Next's
 * data cache until a tag is expired by an admin save or an hour passes; without,
 * every call reaches the database (searches and filters, whose combinations are
 * unbounded). Only successful responses are ever cached. Never use it for admin
 * or customer data: use createServiceClient().
 */
export function createPublicReadClient(tags?: string[]) {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!SUPABASE_URL || !secret) throw new Error("Supabase is not configured (see .env.example).");
  return createClient(SUPABASE_URL, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: init?.signal ?? AbortSignal.timeout(TIMEOUT_MS),
          ...(tags
            ? { next: { tags, revalidate: PUBLIC_REVALIDATE_SECONDS } }
            : { cache: "no-store" as const }),
        }),
    },
  });
}

/** Whether there is a database to read. Without one (CI, a fresh clone) the site renders empty. */
export function hasDatabase() {
  return Boolean(SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

/**
 * The database couldn't answer. Thrown instead of returning "nothing", so an
 * outage never becomes a 404, an empty collection or an empty sitemap: Next
 * keeps serving the last good static page, and a page with none shows the
 * retry screen (app/error.tsx).
 */
export class DataUnavailableError extends Error {
  constructor(what: string, cause?: { code?: string; message?: string } | null) {
    // Codes and messages only — never row data or connection details.
    super(`${what} unavailable${cause?.code ? ` (${cause.code})` : ""}`);
    this.name = "DataUnavailableError";
    console.error(`[data] ${this.message}`, cause?.message ?? "");
  }
}

/** Postgres / PostgREST codes for "this migration hasn't been applied yet". */
export const isMissingColumn = (e: { code?: string } | null) =>
  e?.code === "42703" || e?.code === "PGRST204";
export const isMissingTable = (e: { code?: string } | null) =>
  e?.code === "42P01" || e?.code === "PGRST205";
export const isMissingFunction = (e: { code?: string } | null) =>
  e?.code === "PGRST202" || e?.code === "42883";

/*
 * Failed reads are never cached, so a database still waiting for a migration
 * would be asked for the missing part on every request. Remember for a while
 * that it isn't there; once applied, it is picked up within this time.
 */
const RECHECK_MS = 5 * 60_000;
const missing = new Map<string, number>();
export const knownMissing = (what: string) => (missing.get(what) ?? 0) > Date.now();
export const rememberMissing = (what: string) => void missing.set(what, Date.now() + RECHECK_MS);
/** For tests, which migrate a database while the code is running. */
export const forgetMissing = () => missing.clear();

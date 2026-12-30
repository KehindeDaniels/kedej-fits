import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin — KAYDEJ FITS",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-[#0c0a08] px-6 py-16 text-ivory">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl tracking-[0.18em]">KAYDEJ FITS</h1>
        <p className="mt-1 text-[10px] tracking-[0.35em] text-ivory/55">ATELIER ADMIN</p>

        {isSupabaseConfigured ? (
          <LoginForm
            initialError={
              error === "not-admin" ? "This account doesn't have admin access." : undefined
            }
          />
        ) : (
          <p className="mt-12 font-display text-[1.15rem] leading-snug text-ivory/75">
            The admin panel needs Supabase. Add the keys from{" "}
            <code className="font-sans text-sm text-gold">.env.example</code> to{" "}
            <code className="font-sans text-sm text-gold">.env.local</code> and restart the
            dev server.
          </p>
        )}
      </div>
    </main>
  );
}

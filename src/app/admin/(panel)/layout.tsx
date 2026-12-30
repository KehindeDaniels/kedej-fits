import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/dal";
import { getStoryCounts } from "@/lib/admin/stories";
import { signOut } from "../auth-actions";

export const metadata: Metadata = {
  title: "Admin — KAYDEJ FITS",
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = await getStoryCounts();

  return (
    <div className="flex min-h-svh flex-1 flex-col bg-[#f7f5f0] text-ink">
      <header className="sticky top-0 z-20 bg-[#0c0a08] text-ivory">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-4 sm:px-10">
          <Link href="/admin/stories" className="flex items-baseline gap-3">
            <span className="font-display text-xl tracking-[0.18em]">KAYDEJ FITS</span>
            <span className="text-[10px] tracking-[0.35em] text-ivory/55">ADMIN</span>
          </Link>

          <nav
            aria-label="Admin"
            className="order-3 flex w-full gap-7 text-[11px] tracking-[0.24em] sm:order-none sm:w-auto"
          >
            <Link href="/admin/stories" className="inline-flex items-center gap-2 text-ivory/85 hover:text-ivory">
              TESTIMONIALS
              {counts.pending > 0 && (
                <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] tracking-normal text-ink tabular-nums">
                  {counts.pending}
                </span>
              )}
            </Link>
            <Link href="/admin/products" className="text-ivory/85 hover:text-ivory">
              PRODUCTS
            </Link>
            <Link href="/admin/collections" className="text-ivory/85 hover:text-ivory">
              COLLECTIONS
            </Link>
            <Link href="/admin/pricing" className="text-ivory/85 hover:text-ivory">
              PRICING
            </Link>
            <Link href="/admin/settings" className="text-ivory/85 hover:text-ivory">
              SETTINGS
            </Link>
          </nav>

          <div className="flex items-center gap-5 text-[11px] text-ivory/60">
            <span className="hidden md:inline">{admin.email}</span>
            <Link href="/" className="transition-colors hover:text-ivory">
              View site
            </Link>
            <form action={signOut}>
              <button type="submit" className="tracking-[0.2em] transition-colors hover:text-ivory">
                SIGN OUT
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-10 sm:px-10 md:py-14">
        {children}
      </main>
    </div>
  );
}

import Link from "next/link";
import { JsonLd, buildBreadcrumbJsonLd, type Crumb } from "@/lib/seo/jsonld";

/**
 * Visible breadcrumb trail plus the matching BreadcrumbList JSON-LD, built
 * from the same `trail` so the markup can never drift from what's on screen.
 */
export function Breadcrumbs({
  trail,
  tone = "dark-text",
  className = "",
}: {
  trail: Crumb[];
  /** "on-photo" for the ivory text over hero photography. */
  tone?: "dark-text" | "on-photo";
  className?: string;
}) {
  const muted = tone === "on-photo" ? "text-ivory/60" : "text-ink/55";
  const hover = tone === "on-photo" ? "hover:text-ivory" : "hover:text-ink";
  const current = tone === "on-photo" ? "text-ivory" : "text-ink";

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <JsonLd data={buildBreadcrumbJsonLd(trail)} />
      <ol className={`flex flex-wrap items-center gap-2 text-[12px] ${muted}`}>
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className={current}>
                  {crumb.name}
                </span>
              ) : (
                <>
                  <Link href={crumb.path} className={`transition-colors ${hover}`}>
                    {crumb.name}
                  </Link>
                  <span aria-hidden>/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

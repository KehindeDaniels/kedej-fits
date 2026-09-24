import Image from "next/image";
import Link from "next/link";
import type { Style } from "@/types/style";

function formatPrice(style: Style) {
  if (!style.price) return "ENQUIRE";
  return `FROM ₦${style.price.toLocaleString("en-NG")}`;
}

export function StyleCard({ style }: { style: Style }) {
  return (
    <Link href={`/styles/${style.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-taupe/20">
        <Image
          src={style.image.url}
          alt={style.image.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          style={{ objectPosition: style.image.objectPosition ?? "center" }}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <div>
          <h3 className="font-display text-xl">{style.name}</h3>
          <p className="mt-1 text-[11px] tracking-[0.15em] text-ink/50">
            {formatPrice(style)}
          </p>
        </div>
        <span className="whitespace-nowrap text-xs tracking-[0.15em] text-ink/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          VIEW STYLE →
        </span>
      </div>
    </Link>
  );
}

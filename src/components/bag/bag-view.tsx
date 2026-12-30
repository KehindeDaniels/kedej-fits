"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CataloguePlate, STUDIO_SURFACE } from "@/components/collection/catalogue-plate";
import { useBag, useHydrated } from "@/components/bag/bag-store";
import { QuantityStepper } from "@/components/bag/quantity-stepper";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useOrigin } from "@/components/whatsapp/product-whatsapp-link";
import { WhatsAppGlyph } from "@/components/whatsapp/whatsapp-glyph";
import { track } from "@/lib/analytics";
import { bagSummary, buildBagMessage, priceLine } from "@/lib/bag";
import { heroMedia, productHref } from "@/lib/data/catalogue-utils";
import { formatNaira } from "@/lib/pricing";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { ProductListItem } from "@/types/catalogue";

const BUTTON =
  "inline-flex min-h-13 items-center justify-center gap-3 px-7 text-[11px] tracking-[0.26em] transition-colors duration-300";

export function BagView() {
  const lines = useBag((s) => s.lines);
  const setQuantity = useBag((s) => s.setQuantity);
  const remove = useBag((s) => s.remove);
  const hydrated = useHydrated();
  const origin = useOrigin();
  const { whatsappNumber } = useSiteSettings();
  const [pieces, setPieces] = useState<Map<string, ProductListItem>>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Quantity changes don't need the catalogue again; a different set of pieces does.
  const ids = useMemo(() => [...new Set(lines.map((l) => l.productId))].sort().join(","), [lines]);
  useEffect(() => {
    if (!hydrated || !ids) return;
    const abort = new AbortController();
    fetch(`/api/bag?ids=${ids}`, { signal: abort.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const { items } = (await res.json()) as { items: ProductListItem[] };
        setPieces(new Map(items.map((p) => [p.id, p])));
        setFailed(false);
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, [hydrated, ids, attempt]);

  if (hydrated && lines.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="mx-auto max-w-[36ch] font-display text-[1.35rem] leading-snug text-ink/75">
          Your bag is empty. Choose a piece and it will wait for you here.
        </p>
        <Link href="/collections" className={`${BUTTON} mt-9 bg-ink text-ivory hover:bg-brown`}>
          EXPLORE THE COLLECTIONS
        </Link>
      </div>
    );
  }
  if (failed) {
    return (
      <div role="alert" className="py-16 text-center">
        <p className="mx-auto max-w-[40ch] font-display text-[1.35rem] leading-snug text-ink/75">
          We couldn&rsquo;t load current prices for your bag. Your pieces are safe on this device.
        </p>
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
          className={`${BUTTON} mt-9 bg-ink text-ivory hover:bg-brown`}
        >
          TRY AGAIN
        </button>
      </div>
    );
  }
  if (!pieces) {
    return (
      <p role="status" className="py-16 text-center text-sm text-ink/70">
        Loading your bag…
      </p>
    );
  }

  const priced = lines.map((line) => priceLine(line, pieces.get(line.productId)));
  const { orderable, total, hasUnpriced } = bagSummary(priced);
  const href = buildWhatsAppUrl(
    buildBagMessage(priced, (piece) => `${origin}${productHref(piece)}`),
    whatsappNumber,
  );

  return (
    <>
      <ul className="divide-y divide-ink/10 border-y border-ink/10">
        {priced.map(({ key, line, piece, problem, choices, quote, total: amount }) => (
          <li key={key} className="flex gap-5 py-7 sm:gap-7">
            <CataloguePlate
              image={piece && heroMedia(piece)}
              fallbackName={piece?.name ?? "–"}
              sizes="112px"
              surface={STUDIO_SURFACE}
              className="aspect-[4/5] w-20 shrink-0 self-start sm:w-28"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-5">
                <h2 className="font-display text-[1.35rem] leading-tight">
                  {piece ? (
                    <Link href={productHref(piece)} className="hover:opacity-70">
                      {piece.name}
                    </Link>
                  ) : (
                    "Unavailable piece"
                  )}
                </h2>
                {!problem && (
                  <p className="text-sm whitespace-nowrap tabular-nums">
                    {amount != null ? formatNaira(amount) : "On request"}
                  </p>
                )}
              </div>
              {choices && <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{choices}</p>}
              {quote?.lines.slice(1).map((extra) => (
                <p key={extra.label} className="text-[13px] leading-relaxed text-ink/70">
                  With {extra.label} (+ {formatNaira(extra.amount)})
                </p>
              ))}
              {problem && <p className="mt-1.5 text-[13px] leading-relaxed text-brown">{problem}</p>}
              <div className="mt-4 flex items-center gap-6">
                {!problem && (
                  <QuantityStepper
                    quantity={line.quantity}
                    onChange={(quantity) => setQuantity(key, quantity)}
                    of={piece?.name}
                  />
                )}
                <button
                  type="button"
                  onClick={() => remove(key)}
                  className="min-h-11 text-[13px] text-ink/70 underline underline-offset-4 transition-colors hover:text-ink"
                >
                  Remove<span className="sr-only"> {piece?.name ?? "this piece"}</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {orderable.length > 0 && (
        <div className="mt-10 sm:ml-auto sm:max-w-md">
          <div className="flex items-baseline justify-between gap-6">
            <span className="text-[11px] tracking-[0.3em] text-ink/70">TOTAL</span>
            <span aria-live="polite" className="font-display text-[2rem] leading-none tabular-nums">
              {total > 0 ? formatNaira(total) : "On request"}
            </span>
          </div>
          {hasUnpriced && total > 0 && (
            <p className="mt-2 text-right text-[13px] text-ink/70">Plus the pieces priced on request.</p>
          )}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("order_started", { source: "bag", lines: orderable.length })}
            className={`${BUTTON} mt-7 w-full bg-ink text-ivory hover:bg-brown`}
          >
            <WhatsAppGlyph className="size-4 text-[#25D366]" />
            ORDER ON WHATSAPP
          </a>
          <p className="mt-4 text-center text-xs leading-relaxed text-ink/70">
            Opens WhatsApp with your bag written out. Nothing is paid here; we agree measurements and
            payment in the chat.
          </p>
        </div>
      )}
    </>
  );
}

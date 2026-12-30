"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useBag, useHydrated } from "@/components/bag/bag-store";

/** The bag, with how many pieces are in it. */
export function BagLink({ className = "" }: { className?: string }) {
  const lines = useBag((s) => s.lines);
  const hydrated = useHydrated();
  const pieces = hydrated ? lines.reduce((n, l) => n + l.quantity, 0) : 0;

  return (
    <Link
      href="/bag"
      aria-label={`Bag, ${pieces} ${pieces === 1 ? "piece" : "pieces"}`}
      className={`relative flex size-11 items-center justify-center transition-opacity hover:opacity-60 ${className}`}
    >
      <ShoppingBag aria-hidden className="size-6" strokeWidth={1.15} />
      {pieces > 0 && (
        <span aria-hidden className="absolute top-0.5 right-0 text-[11px] leading-none tabular-nums">
          {pieces}
        </span>
      )}
    </Link>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { garmentsPrice, piecePrice, type ServiceMode } from "@/lib/pricing";
import type { Product } from "@/types/catalogue";

/*
 * With our fabric (`full`) or sewing only (`sewing`), per product — shared by
 * the product page's header price and its configurator, so flipping the
 * toggle reprices both at once.
 */
const useChoice = create<{
  modes: Record<string, ServiceMode>;
  set: (id: string, mode: ServiceMode) => void;
}>((set) => ({
  modes: {},
  set: (id, mode) => set((s) => ({ modes: { ...s.modes, [id]: mode } })),
}));

const noSubscribe = () => () => {};

/** The current service for a piece: the customer's choice, else ?service= from the pricing page, else our fabric. */
export function useServiceMode(product: Pick<Product, "id" | "pricing">) {
  const pricing = product.pricing;
  const chosen = useChoice((s) => s.modes[product.id]);
  const setChoice = useChoice((s) => s.set);
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => "",
  );
  const tier = pricing?.tiers[0]?.id;
  const offers = (m: ServiceMode) =>
    !!pricing && !!tier && garmentsPrice(pricing.garments, tier, m) != null;

  const linked = new URLSearchParams(search).get("service");
  const fromLink: ServiceMode | undefined =
    linked === "sewing" ? "sewing" : linked === "complete" || linked === "full" ? "full" : undefined;
  const fallback: ServiceMode = offers("full") ? "full" : "sewing";
  const want = chosen ?? fromLink ?? fallback;
  const mode = offers(want) ? want : fallback;

  return {
    mode,
    setMode: (m: ServiceMode) => setChoice(product.id, m),
    /** Both are offered, so the toggle is worth showing. */
    canToggle: offers("full") && offers("sewing"),
    price: tier && pricing ? piecePrice(pricing, tier, mode) : undefined,
  };
}

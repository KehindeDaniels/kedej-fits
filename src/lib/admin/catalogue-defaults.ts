import defaults from "./catalogue-defaults.json";

/*
 * What a new piece gets when it is added the quick way — Quick add in the
 * admin, or the folder import (scripts/import-catalogue.mjs, which reads the
 * same JSON). The owner only names the piece, picks what it is and its tier;
 * fabrics, colours and add-ons come from here and stay editable afterwards.
 */

export interface Outfit {
  label: string;
  garments: string[];
}

/** The outfits that can be priced from the current rate card. */
export function outfitsFor(rateCardSlugs: string[]): Outfit[] {
  const has = new Set(rateCardSlugs);
  return defaults.outfits
    .filter((o) => o.garments.every((g) => has.has(g)))
    .map(({ label, garments }) => ({ label, garments }));
}

/** The outfit a collection usually holds, e.g. Suits → suit. */
export function defaultOutfitFor(collectionSlug: string, outfits: Outfit[]): Outfit | undefined {
  const garment = (defaults.collectionOutfit as Record<string, string>)[collectionSlug];
  return garment ? outfits.find((o) => o.garments.length === 1 && o.garments[0] === garment) : undefined;
}

export const outfitKey = (o: Outfit) => o.garments.join("+");

/** Fabrics, colours and add-ons for a new piece made of `garments`. */
export function pieceDefaults(garments: string[], shownColour?: string) {
  const first = garments[0] ?? "default";
  const fabrics = (defaults.fabrics as Record<string, string[]>)[first] ?? defaults.fabrics.default;
  const addOns = ((defaults.addOns as Record<string, string[]>)[first] ?? []).filter(
    (s) => !garments.includes(s),
  );
  const shown = shownColour?.trim().slice(0, 40);
  const colours = shown
    ? [shown, ...defaults.colours.filter((c) => c.toLowerCase() !== shown.toLowerCase())]
    : defaults.colours;
  return { fabrics, colours, addOns };
}

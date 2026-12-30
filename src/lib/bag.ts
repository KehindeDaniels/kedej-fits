import {
  SERVICE_LABEL,
  buildQuote,
  clampQuantity,
  formatNaira,
  type Quote,
  type ServiceMode,
} from "@/lib/pricing";
import type { ProductListItem } from "@/types/catalogue";

/*
 * The bag: several pieces ordered in one WhatsApp conversation. Not a checkout.
 *
 * Only the customer's choices are stored, never a price or a name: those come
 * from the catalogue each time (app/api/bag), so an old bag can't quote an old
 * price. Notes and measurements are never stored at all. Pure, and tested.
 */

export const MAX_BAG_LINES = 20;

export interface BagLine {
  productId: string;
  /** Only for rate-card pieces. */
  mode?: ServiceMode;
  addOns: string[];
  fabric?: string;
  colour?: string;
  size?: string;
  quantity: number;
}

/** Two lines with the same choices are the same line. */
export function lineKey(line: BagLine): string {
  const { productId, mode, addOns, fabric, colour, size } = line;
  return JSON.stringify([productId, mode ?? "", [...addOns].sort(), fabric ?? "", colour ?? "", size ?? ""]);
}

export function addLine(lines: BagLine[], line: BagLine): BagLine[] {
  const key = lineKey(line);
  const at = lines.findIndex((l) => lineKey(l) === key);
  if (at === -1) {
    return lines.length >= MAX_BAG_LINES
      ? lines
      : [...lines, { ...line, quantity: clampQuantity(line.quantity) }];
  }
  return setQuantity(lines, key, lines[at].quantity + line.quantity);
}

export function setQuantity(lines: BagLine[], key: string, quantity: number): BagLine[] {
  return lines.map((l) => (lineKey(l) === key ? { ...l, quantity: clampQuantity(quantity) } : l));
}

export const removeLine = (lines: BagLine[], key: string) => lines.filter((l) => lineKey(l) !== key);

const text = (v: unknown) => (typeof v === "string" && v.length > 0 && v.length <= 80 ? v : undefined);

/** Read back whatever is in the browser's storage, keeping only valid lines. */
export function parseLines(stored: unknown): BagLine[] {
  if (!Array.isArray(stored)) return [];
  return stored.slice(0, MAX_BAG_LINES).flatMap((raw): BagLine[] => {
    const productId = text(raw?.productId);
    if (!productId) return [];
    return [
      {
        productId,
        mode: raw.mode === "full" || raw.mode === "sewing" ? raw.mode : undefined,
        addOns: Array.isArray(raw.addOns) ? raw.addOns.flatMap((a: unknown) => text(a) ?? []).slice(0, 6) : [],
        fabric: text(raw.fabric),
        colour: text(raw.colour),
        size: text(raw.size),
        quantity: clampQuantity(Number(raw.quantity)),
      },
    ];
  });
}

export interface PricedLine {
  key: string;
  line: BagLine;
  /** Missing when the piece has left the catalogue. */
  piece?: ProductListItem;
  /** Why this line can't be ordered as it stands. */
  problem?: string;
  /** "Navy · L · with our fabric", the choices in words. */
  choices: string;
  quote?: Quote;
  /** The line's total, or undefined for "price on request". */
  total?: number;
}

/** A stored line against the catalogue as it is now. */
export function priceLine(line: BagLine, piece: ProductListItem | undefined): PricedLine {
  const tier = piece?.pricing?.tiers[0];
  const mode = line.mode ?? "full";
  const quote =
    piece?.pricing && tier
      ? buildQuote(piece.name, piece.pricing, tier.id, mode, line.addOns, line.quantity)
      : undefined;
  const choices = [
    tier && `${tier.name}, ${SERVICE_LABEL[mode].toLowerCase()}`,
    mode === "sewing" && tier ? "your own fabric" : line.fabric,
    line.colour,
    line.size && `Size ${line.size}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const problem = !piece
    ? "This piece is no longer available."
    : !piece.whatsappEnabled
      ? "We're not taking orders for this piece right now."
      : piece.pricing && !quote
        ? "This option is no longer offered. Open the piece to choose again."
        : undefined;
  return {
    key: lineKey(line),
    line,
    piece,
    problem,
    choices,
    quote,
    total: problem ? undefined : (quote?.total ?? (piece?.price ? piece.price * line.quantity : undefined)),
  };
}

export function bagSummary(lines: PricedLine[]) {
  const orderable = lines.filter((l) => !l.problem);
  return {
    orderable,
    pieces: orderable.reduce((n, l) => n + l.line.quantity, 0),
    total: orderable.reduce((sum, l) => sum + (l.total ?? 0), 0),
    /** Some lines have no published price, so the total isn't the whole order. */
    hasUnpriced: orderable.some((l) => l.total == null),
  };
}

/** One WhatsApp message for the whole bag. */
export function buildBagMessage(lines: PricedLine[], href: (piece: ProductListItem) => string): string {
  const { orderable, total, hasUnpriced } = bagSummary(lines);
  const out = ["Hello KAYDEJ FITS, I'd like to order these pieces:"];
  orderable.forEach(({ line, piece, choices, quote, total: amount }, i) => {
    out.push("", `${i + 1}. ${piece!.name} × ${line.quantity}`);
    if (choices) out.push(choices);
    for (const extra of quote?.lines.slice(1) ?? []) out.push(`With: ${extra.label}`);
    out.push(amount != null ? formatNaira(amount) : "Price on request", href(piece!));
  });
  if (total > 0) {
    out.push("", `Total: ${formatNaira(total)}${hasUnpriced ? " plus the pieces priced on request" : ""}`);
  }
  out.push("", "Please let me know the next step for measurements.");
  return out.join("\n");
}

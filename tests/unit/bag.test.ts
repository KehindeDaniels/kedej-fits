import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_BAG_LINES,
  addLine,
  bagSummary,
  buildBagMessage,
  lineKey,
  parseLines,
  priceLine,
  removeLine,
  setQuantity,
  type BagLine,
} from "@/lib/bag";
import { MAX_QUANTITY } from "@/lib/pricing";
import type { ProductListItem } from "@/types/catalogue";

const line = (over: Partial<BagLine> = {}): BagLine => ({ productId: "a", addOns: [], quantity: 1, ...over });
const piece = (over: Partial<ProductListItem> = {}) =>
  ({ id: "a", slug: "grey", name: "Grey Suit", price: 90_000, whatsappEnabled: true, ...over }) as ProductListItem;

test("the same choices share a line, whatever order the extras were ticked in", () => {
  const lines = addLine([line({ addOns: ["cap", "beads"] })], line({ addOns: ["beads", "cap"], quantity: 2 }));
  assert.equal(lines.length, 1);
  assert.equal(lines[0].quantity, 3);
  assert.equal(addLine(lines, line({ size: "L" })).length, 2);
});

test("quantity and number of lines are bounded", () => {
  const [only] = addLine([line({ quantity: MAX_QUANTITY })], line({ quantity: 5 }));
  assert.equal(only.quantity, MAX_QUANTITY);
  assert.equal(setQuantity([line()], lineKey(line()), 0)[0].quantity, 1);
  const full = Array.from({ length: MAX_BAG_LINES }, (_, i) => line({ productId: `p${i}` }));
  assert.equal(addLine(full, line({ productId: "one-more" })), full);
  assert.deepEqual(removeLine([line()], lineKey(line())), []);
});

test("stored bags are untrusted", () => {
  assert.deepEqual(parseLines("nonsense"), []);
  assert.deepEqual(parseLines([null, {}, { productId: 4 }]), []);
  const [kept] = parseLines([
    { productId: "a", mode: "free", addOns: ["cap", 3], quantity: "NaN", price: 1, notes: "private" },
  ]);
  assert.equal(kept.mode, undefined);
  assert.deepEqual(kept.addOns, ["cap"]);
  assert.equal(kept.quantity, 1);
  assert.ok(!("price" in kept) && !("notes" in kept));
});

test("lines are priced from today's catalogue, and unavailable ones are left out of the order", () => {
  const priced = [
    priceLine(line({ quantity: 2, size: "L" }), piece()),
    priceLine(line({ productId: "gone" }), undefined),
    priceLine(line({ productId: "paused" }), piece({ id: "paused", whatsappEnabled: false })),
    priceLine(line({ productId: "ask" }), piece({ id: "ask", name: "Enquiry Agbada", price: null })),
  ];
  const summary = bagSummary(priced);
  assert.equal(summary.total, 180_000);
  assert.equal(summary.pieces, 3);
  assert.equal(summary.hasUnpriced, true);
  const message = buildBagMessage(priced, (p) => `https://example.test/${p.slug}`);
  assert.match(message, /1\. Grey Suit × 2\nSize L\n₦180,000\nhttps:\/\/example\.test\/grey/);
  assert.match(message, /2\. Enquiry Agbada × 1\nPrice on request/);
  assert.match(message, /Total: ₦180,000 plus the pieces priced on request/);
  assert.doesNotMatch(message, /undefined|null|3\. /);
});

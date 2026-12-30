import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TAG,
  collectionChangeTags,
  productChangeTags,
  type ProductState,
} from "@/lib/catalogue/cache-tags";

const piece: ProductState = {
  id: "p1",
  slug: "slate",
  name: "Slate",
  collectionId: "c1",
  available: true,
  featured: false,
};

test("an ordinary edit refreshes the piece and its listing, not the rest of the site", () => {
  assert.deepEqual(
    productChangeTags(piece, piece).sort(),
    [TAG.products, TAG.product("p1"), TAG.productSlug("slate"), TAG.collectionProducts("c1")].sort(),
  );
});

test("a rename refreshes both addresses and the redirects", () => {
  const tags = productChangeTags(piece, { ...piece, slug: "slate-grand" });
  for (const tag of [TAG.productSlug("slate"), TAG.productSlug("slate-grand"), TAG.redirects]) {
    assert.ok(tags.includes(tag), tag);
  }
});

test("a move refreshes the collection it left and the one it joined", () => {
  const tags = productChangeTags(piece, { ...piece, collectionId: "c2" });
  assert.ok(tags.includes(TAG.collectionProducts("c1")));
  assert.ok(tags.includes(TAG.collectionProducts("c2")));
});

test("featuring, un-featuring and removing a featured piece refresh the homepage", () => {
  const featured = { ...piece, featured: true };
  const changes: [ProductState | null, ProductState | null][] = [
    [piece, featured],
    [featured, piece],
    [featured, null],
    [null, featured],
  ];
  for (const [before, after] of changes) {
    assert.ok(productChangeTags(before, after).includes(TAG.featured));
  }
  assert.ok(!productChangeTags(piece, piece).includes(TAG.featured));
});

test("hiding, creating and deleting refresh the list of piece names", () => {
  const changes: [ProductState | null, ProductState | null][] = [
    [piece, { ...piece, available: false }],
    [null, piece],
    [piece, null],
  ];
  for (const [before, after] of changes) {
    assert.ok(productChangeTags(before, after).includes(TAG.pieceNames));
  }
});

test("collection changes refresh redirects only when the address moved", () => {
  assert.ok(!collectionChangeTags(false).includes(TAG.redirects));
  assert.ok(collectionChangeTags(true).includes(TAG.redirects));
});

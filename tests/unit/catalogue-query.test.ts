import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_PAGE,
  applyCatalogueQuery,
  catalogueQueryString,
  isFiltered,
  pageCount,
  pageWindow,
  parseCatalogueQuery,
  requestedQueryString,
  searchTokens,
  usefulFacets,
  type RawParams,
} from "@/lib/catalogue/query";

const facets = {
  fabric: [{ value: "Italian wool", count: 3 }],
  colour: [{ value: "Navy", count: 2 }],
  size: [{ value: "XXL", count: 1 }],
};
const canonical = (raw: RawParams) => catalogueQueryString(parseCatalogueQuery(raw, facets));

test("defaults, blanks and unknown values leave no trace in the address", () => {
  const nothing: RawParams[] = [
    {},
    { page: "1" },
    { sort: "featured" },
    { q: "  " },
    { q: "!!!" },
    { fabric: "Unobtainium" },
    { min: "-5" },
    { min: "0" },
    { max: "abc" },
    { page: "0" },
    { page: "2.5" },
    { page: "1e3" },
    { page: "999999" },
    { sort: "constructor" },
  ];
  for (const raw of nothing) assert.equal(canonical(raw), "", JSON.stringify(raw));
});

test("one state has one address, whatever the order, case or number format", () => {
  const want =
    "q=peak+lapel&fabric=Italian+wool&colour=Navy&min=100000&max=200000&sort=newest&page=2";
  const messy = {
    page: "2",
    sort: "newest",
    max: "₦100,000",
    min: "200 000",
    colour: "NAVY",
    fabric: "italian wool",
    q: " peak   lapel ",
  };
  assert.equal(canonical(messy), want);
  assert.equal(canonical(Object.fromEntries(new URLSearchParams(want))), want);
});

test("a canonical address is recognised as such, so it never redirects to itself", () => {
  for (const qs of ["", "page=2", "q=o%27brien&sort=price-asc", "q=%C3%A0n%C3%A0", "fabric=Italian+wool&page=3"]) {
    const raw = Object.fromEntries(new URLSearchParams(qs));
    assert.equal(requestedQueryString(raw), canonical(raw), qs);
  }
  assert.notEqual(requestedQueryString({ page: "1" }), canonical({ page: "1" }));
  assert.notEqual(requestedQueryString({ q: ["a", "b"] }), canonical({ q: ["a", "b"] }));
});

test("campaign parameters are not part of a listing's state", () => {
  assert.equal(requestedQueryString({ utm_source: "x", page: "2" }), "page=2");
});

test("search words carry no database syntax", () => {
  assert.deepEqual(searchTokens("suit:* & !(x|y) 'drop'; --"), ["suit", "x", "y", "drop"]);
  assert.equal(searchTokens("a b c d e f g h").length, 6);
});

test("only a page number keeps a listing indexable", () => {
  assert.equal(isFiltered(parseCatalogueQuery({ page: "4" }, facets)), false);
  for (const raw of [{ q: "x" }, { colour: "Navy" }, { min: "1" }, { sort: "newest" }]) {
    assert.equal(isFiltered(parseCatalogueQuery(raw, facets)), true, JSON.stringify(raw));
  }
});

test("page counts and the page links shown", () => {
  assert.deepEqual([0, 1, 24, 25, 60].map(pageCount), [1, 1, 1, 2, 3]);
  assert.equal(pageCount(10_000_000), MAX_PAGE);
  assert.deepEqual(pageWindow(1, 3), [1, 2, 3]);
  assert.deepEqual(pageWindow(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageWindow(50, 100), [1, null, 49, 50, 51, null, 100]);
});

test("filters that cannot narrow anything are not offered", () => {
  const offered = usefulFacets({
    fabric: [
      { value: "Help me choose", count: 1 },
      { value: "Linen", count: 2 },
    ],
    colour: [{ value: "Navy", count: 4 }],
    size: [],
    total: 4,
  });
  assert.deepEqual(offered.fabric.map((f) => f.value), ["Linen"]);
  assert.deepEqual(offered.colour, []);
});

test("price on request goes last in both price orders and outside every price range", () => {
  const piece = (id: string, listPrice?: number) => ({
    id,
    name: id,
    description: "",
    collectionName: "",
    fabrics: [],
    colours: [],
    sizes: [],
    listPrice,
    featured: false,
    sortOrder: 0,
    createdAt: "2026-01-01T00:00:00Z",
  });
  const items = [piece("ask"), piece("low", 10), piece("high", 20)];
  const ids = (raw: RawParams) =>
    applyCatalogueQuery(items, parseCatalogueQuery(raw, facets)).map((p) => p.id);
  assert.deepEqual(ids({ sort: "price-asc" }), ["low", "high", "ask"]);
  assert.deepEqual(ids({ sort: "price-desc" }), ["high", "low", "ask"]);
  assert.deepEqual(ids({ min: "1" }).sort(), ["high", "low"]);
});

import { expect, test, type APIRequestContext } from "@playwright/test";
import { BASE_URL } from "./env.mjs";

const get = (request: APIRequestContext, path: string) => request.get(path, { maxRedirects: 0 });
const html = async (request: APIRequestContext, path: string) => (await get(request, path)).text();
const canonical = (page: string) => page.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const robots = (page: string) => page.match(/<meta name="robots" content="([^"]+)"/)?.[1];
const jsonLd = (page: string, type: string) =>
  [...page.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => {
      const data = JSON.parse(m[1]);
      return Array.isArray(data) ? data : (data["@graph"] ?? [data]);
    })
    .find((node) => node["@type"] === type);

for (const [from, to] of [
  ["/collections/formal-suits", "/collections/suits"],
  ["/collections/formal-suits?page=2", "/collections/suits?page=2"],
  ["/collections/agbada/grey-agbada", "/collections/agbada/slate-grand-agbada"],
  ["/collections/agbada/test-suit-1", "/collections/suits/test-suit-1"],
  ["/collections/suits?page=1", "/collections/suits"],
  ["/collections/suits?colour=navy", "/collections/suits?colour=Navy"],
]) {
  test(`${from} moved permanently to ${to}`, async ({ request }) => {
    const res = await get(request, from);
    expect(res.status()).toBe(308);
    // `next start` repeats the header the first time it builds a redirect.
    const locations = res.headersArray().filter((h) => h.name.toLowerCase() === "location");
    expect(locations.length).toBeGreaterThan(0);
    for (const { value } of locations) {
      const { pathname, search } = new URL(value, BASE_URL);
      expect(pathname + search).toBe(to);
    }
    expect((await get(request, to)).status()).toBe(200);
  });
}

for (const path of [
  "/nope",
  "/collections/nope",
  "/collections/suits/nope",
  "/collections/agbada/hidden-agbada",
  "/collections/suits?page=99",
]) {
  test(`${path} is a real 404`, async ({ request }) => {
    const res = await get(request, path);
    expect(res.status()).toBe(404);
    const page = await res.text();
    expect(robots(page)).toMatch(/^noindex/);
    expect(page).not.toContain('content="index');
    expect(canonical(page)).toBeUndefined();
  });
}

test("plain and numbered listings are indexable, narrowed ones aren't", async ({ request }) => {
  const first = await html(request, "/collections/suits");
  expect(robots(first)).toBe("index, follow");
  expect(canonical(first)).toBe(`${BASE_URL}/collections/suits`);
  const second = await html(request, "/collections/suits?page=2");
  expect(robots(second)).toBe("index, follow");
  expect(canonical(second)).toBe(`${BASE_URL}/collections/suits?page=2`);
  for (const params of ["?colour=Navy", "?q=suit", "?sort=price-asc", "?min=1000"]) {
    expect(robots(await html(request, `/collections/suits${params}`)), params).toBe("noindex, follow");
  }
  expect(robots(await html(request, "/collections/accessories"))).toMatch(/^noindex/);
  expect(robots(await html(request, "/search?q=slate"))).toBe("noindex, follow");
});

test("a listing's pieces and page links are in the HTML", async ({ request }) => {
  const page = await html(request, "/collections/suits");
  expect(page).toContain('href="/collections/suits/test-suit-1"');
  expect(page).toMatch(/href="\/collections\/suits\?page=2(#[a-z]+)?"/);
});

test("the sitemap lists what is indexable and nothing else", async ({ request }) => {
  const res = await get(request, "/sitemap.xml");
  expect(res.headers()["content-type"]).toContain("application/xml");
  const urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls).toContain(`${BASE_URL}/collections/suits/test-suit-60`);
  for (const out of ["hidden-agbada", "accessories", "/search", "/bag", "/admin", "?"]) {
    expect(urls.filter((u) => u.includes(out)), out).toEqual([]);
  }
  expect(await html(request, "/robots.txt")).toContain(`Sitemap: ${BASE_URL}/sitemap.xml`);
});

test("structured data repeats what the page shows", async ({ request }) => {
  const suit = await html(request, "/collections/suits/test-suit-1");
  const product = jsonLd(suit, "Product");
  expect(product.name).toBe("Test Suit 1");
  expect(product.offers.priceCurrency).toBe("NGN");
  expect(Number(product.offers.price)).toBe(190_000);
  expect(suit).toContain("₦190,000");
  expect(product.offers.availability).toBe("https://schema.org/MadeToOrder");
  expect(product).not.toHaveProperty("aggregateRating");

  const enquiry = await html(request, "/collections/agbada/enquiry-agbada");
  expect(jsonLd(enquiry, "Product")?.offers).toBeUndefined();

  const paused = await html(request, "/collections/agbada/paused-agbada");
  expect(jsonLd(paused, "Product").offers.availability).toBe("https://schema.org/OutOfStock");
  expect(paused).toContain("not taking orders for this piece right now");
});

test("security headers are sent, and the framework isn't announced", async ({ request }) => {
  const headers = (await get(request, "/")).headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the bag's API gives out published pieces only", async ({ request }) => {
  const hidden = "b0000000-0000-4000-8000-000000000004";
  const res = await get(request, `/api/bag?ids=${hidden},a0000000-0000-4000-8000-000000000001,x'y`);
  expect(res.headers()["cache-control"]).toBe("no-store");
  expect((await res.json()).items.map((p: { slug: string }) => p.slug)).toEqual(["test-suit-1"]);
});

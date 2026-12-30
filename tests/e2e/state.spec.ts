import { expect, test } from "@playwright/test";
import { ADMIN, GATEWAY } from "./env.mjs";

test.describe.configure({ mode: "serial" });
test.afterAll(async ({ playwright }) => {
  const request = await playwright.request.newContext();
  await request.post(`${GATEWAY}/__test/outage?on=0`);
  await request.dispose();
});

// Different each run, so a server that is still up can be tested again.
const PRICE = 100_000 + (Date.now() % 800_000);
const SHOWN = `₦${PRICE.toLocaleString("en-NG")}`;
const PIECE = "/collections/agbada/enquiry-agbada";

test("the admin turns visitors away", async ({ page }) => {
  await page.goto("/admin/products");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("a saved price is on the site at the next visit, and other pieces stay cached", async ({ page, request }) => {
  await page.goto("/admin/login");
  await page.getByLabel("EMAIL").fill(ADMIN.email);
  await page.getByLabel("PASSWORD").fill(ADMIN.password);
  await page.getByRole("button", { name: "SIGN IN" }).click();
  await expect(page).toHaveURL(/\/admin\/stories$/);

  expect(await (await request.get(PIECE)).text()).not.toContain(SHOWN);
  await page.goto("/admin/products/b0000000-0000-4000-8000-000000000002");
  await page.getByLabel("FIXED PRICE (₦)").fill(String(PRICE));
  await page.getByRole("button", { name: "SAVE CHANGES" }).click();
  await expect(page.locator("form p[role=status]")).toBeVisible();

  for (const path of [PIECE, "/collections/agbada"]) {
    expect(await (await request.get(path)).text(), path).toContain(SHOWN);
  }
  await request.post(`${GATEWAY}/__test/clear`);
  await request.get("/collections/suits/test-suit-1");
  const reads: string[] = await (await request.get(`${GATEWAY}/__test/requests`)).json();
  expect(reads.filter((r) => r.includes("test-suit-1"))).toEqual([]);
});

test("with the database down, pages already built stay up and searches say what happened", async ({ page, request }) => {
  const built = ["/", "/collections/suits", "/collections/suits/test-suit-1", "/sitemap.xml"];
  // The save above expired some of them; what no one has asked for since can't be served.
  for (const path of built) await request.get(path);
  await request.post(`${GATEWAY}/__test/outage?on=1`);
  for (const path of built) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  const res = await page.goto("/collections/suits?q=lapel");
  // Not a 200 or a 404: a crawler must come back, not drop the page.
  expect(res!.status()).toBeGreaterThanOrEqual(500);
  await expect(page.getByRole("heading", { name: "We Couldn’t Load This." })).toBeVisible();
  // A bag no one has priced since the last save, so not in the cache either.
  const bag = await request.get("/api/bag?ids=a0000000-0000-4000-8000-000000000042");
  expect(bag.status()).toBe(503);

  await request.post(`${GATEWAY}/__test/outage?on=0`);
  await page.getByRole("button", { name: "TRY AGAIN" }).click();
  await expect(page.locator("#pieces").getByRole("status")).toHaveText("6 pieces");
});

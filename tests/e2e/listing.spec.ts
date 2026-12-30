import { expect, test, type Page } from "@playwright/test";

const results = (page: Page) => page.locator("#pieces");
const cards = (page: Page) => results(page).locator('li a[href^="/collections/suits/"], article a[href^="/collections/suits/"]');
const summary = (page: Page) => results(page).getByRole("status");
const pages = (page: Page) => page.getByRole("navigation", { name: "Pages" });

test("searching keeps the visitor's place in the field, and Back undoes it", async ({ page }) => {
  await page.goto("/collections/suits");
  const search = page.getByRole("searchbox", { name: "Search pieces" });
  await search.click();
  await search.pressSequentially("peak lapel", { delay: 30 });
  await expect(page).toHaveURL(/\?q=peak(\+|%20)lapel$/);
  await expect(summary(page)).toHaveText("6 pieces");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("peak lapel");
  await page.goBack();
  await expect(page).toHaveURL(/\/collections\/suits$/);
  await expect(search).toHaveValue("");
  await expect(summary(page)).toHaveText("1–24 of 60 pieces");
  await page.goForward();
  await expect(summary(page)).toHaveText("6 pieces");
});

test("filters combine, show as chips and can be taken off", async ({ page }) => {
  await page.goto("/collections/suits");
  await results(page).locator("summary").click();
  await page.getByRole("combobox", { name: "Colour" }).selectOption("Navy");
  await expect(page).toHaveURL(/colour=Navy/);
  // The panel stays open across the change.
  await page.getByRole("combobox", { name: "Fabric" }).selectOption("Italian wool");
  await expect(page).toHaveURL(/fabric=Italian(\+|%20)wool/);
  await expect(page).toHaveURL(/colour=Navy/);
  await page.getByRole("link", { name: /Remove filter:\s*Navy/ }).click();
  await expect(page).not.toHaveURL(/colour=/);
  await expect(page).toHaveURL(/fabric=/);
});

test("prices sort in order, and an empty result offers a way on", async ({ page }) => {
  await page.goto("/collections/suits");
  await expect(async () => {
    // Again if the page wasn't interactive yet.
    const sort = page.getByRole("combobox", { name: "Sort pieces" });
    await sort.selectOption("newest");
    await sort.selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/, { timeout: 2000 });
  }).toPass();
  await expect
    .poll(async () => {
      const text = await results(page).locator("li, article").allInnerTexts();
      const prices = text.join(" ").match(/₦[\d,]+/g)?.map((p) => Number(p.replace(/\D/g, ""))) ?? [];
      return prices.length > 20 && prices.every((p, i) => i === 0 || prices[i - 1] <= p);
    })
    .toBe(true);
  await page.goto("/collections/suits?q=zebra");
  await expect(page.getByRole("heading", { name: "Nothing matches that yet." })).toBeVisible();
  await page.getByRole("link", { name: "SHOW EVERY PIECE" }).click();
  await expect(page).toHaveURL(/\/collections\/suits$/);
});

test("numbered pages show different pieces, all of them visible", async ({ page }) => {
  await page.goto("/collections/suits");
  const first = await cards(page).first().getAttribute("href");
  await pages(page).locator('a[href*="page=3"]').first().click();
  await expect(page).toHaveURL(/page=3/);
  await expect(summary(page)).toHaveText(/60 of 60 pieces$/);
  expect(await cards(page).first().getAttribute("href")).not.toBe(first);
  // Reveal animations must not leave a card hidden once it is scrolled to.
  const last = cards(page).last();
  await last.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      last.evaluate((el) => {
        for (let n: Element | null = el; n; n = n.parentElement) {
          if (getComputedStyle(n).opacity !== "1") return false;
        }
        return true;
      }),
    )
    .toBe(true);
});

test("search covers every collection", async ({ page }) => {
  await page.goto("/search?q=slate");
  await expect(results(page).getByRole("link", { name: /Slate Grand Agbada/ }).first()).toBeVisible();
  await expect(summary(page)).toHaveText("1 piece");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("search and pages still work", async ({ page }) => {
    await page.goto("/collections/suits");
    await page.getByRole("searchbox", { name: "Search pieces" }).fill("peak lapel");
    await page.getByRole("button", { name: "APPLY" }).click();
    await expect(page).toHaveURL(/q=peak/);
    await expect(summary(page)).toHaveText("6 pieces");
    await page.goto("/collections/suits");
    await pages(page).locator('a[href*="page=2"]').first().click();
    await expect(page).toHaveURL(/page=2/);
  });

  test("the homepage headline is not hidden", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Expression.", { exact: true }).locator("visible=true")).toBeVisible();
  });
});

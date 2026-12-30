import { expect, test, type Locator } from "@playwright/test";

const message = async (order: Locator) =>
  new URL((await order.getAttribute("href"))!).searchParams.get("text")!;

test("choices, quantity and notes reach the WhatsApp message", async ({ page }) => {
  await page.goto("/collections/suits/test-suit-1");
  const order = page.getByRole("link", { name: "ORDER ON WHATSAPP", exact: true });
  expect(await message(order)).toContain("Test Suit 1");
  await page.getByText("L", { exact: true }).click();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect.poll(() => message(order)).toMatch(/₦380,000/);
  await expect.poll(() => message(order)).toMatch(/Size: L/);
  await page.getByLabel(/NOTES/).fill("For a wedding");
  await expect.poll(() => message(order)).toContain("For a wedding");
  await expect(order).toHaveAttribute("href", /2340000000000/);
});

test("several pieces can be ordered from the bag", async ({ page }) => {
  await page.goto("/collections/suits/test-suit-1");
  await page.getByLabel(/NOTES/).fill("My private note");
  await page.getByRole("button", { name: "ADD TO BAG" }).click();
  await page.goto("/collections/agbada/enquiry-agbada");
  await page.getByRole("button", { name: "ADD TO BAG" }).click();
  await page.getByRole("link", { name: "View your bag" }).click();
  await expect(page).toHaveURL(/\/bag$/);
  await expect(page.getByRole("heading", { name: "Test Suit 1" })).toBeVisible();
  await expect(page.getByText("Plus the pieces priced on request.")).toBeVisible();

  await page.getByRole("button", { name: "Increase quantity of Test Suit 1" }).click();
  const order = page.getByRole("link", { name: "ORDER ON WHATSAPP", exact: true });
  await expect.poll(() => message(order)).toContain("Total: ₦380,000");
  expect(await message(order)).toContain("Enquiry Agbada × 1");

  // Kept on the device: choices only.
  const stored = await page.evaluate(() => localStorage.getItem("kedej:bag"));
  expect(stored).toContain("a0000000-0000-4000-8000-000000000001");
  expect(stored).not.toMatch(/private note|Test Suit|190000/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Test Suit 1" })).toBeVisible();
  await page.getByRole("button", { name: "Remove Test Suit 1" }).click();
  await page.getByRole("button", { name: "Remove Enquiry Agbada" }).click();
  await expect(page.getByText("Your bag is empty.")).toBeVisible();
});

test("a paused piece says so and can't be ordered", async ({ page }) => {
  await page.goto("/collections/agbada/paused-agbada");
  await expect(page.getByText(/not taking orders for this piece right now/)).toBeVisible();
  await expect(page.getByRole("button", { name: "ADD TO BAG" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "ORDER ON WHATSAPP", exact: true })).toHaveCount(0);
});

test("a damaged bag doesn't break the site", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("kedej:bag", '{"state":{"lines":[{"productId":7}]},"version":1}'),
  );
  await page.goto("/bag");
  await expect(page.getByText("Your bag is empty.")).toBeVisible();
});

test("the testimonial form loads when asked for, and says so when it can't", async ({ page }) => {
  await page.goto("/testimonials");
  const open = page.getByRole("button", { name: "LEAVE A TESTIMONIAL" }).last();
  await page.waitForLoadState("networkidle");
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await open.click();
  await expect(page.getByText("The form didn’t load.")).toBeVisible();

  await page.unroute("**/_next/static/chunks/**");
  await page.reload();
  await open.click();
  await expect(page.getByRole("dialog", { name: "Leave a testimonial." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(open).toBeFocused();
});

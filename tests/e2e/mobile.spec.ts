import { expect, test } from "@playwright/test";

test("the menu takes the keyboard while open and gives it back", async ({ page }) => {
  await page.goto("/collections/suits");
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "Site menu" });
  const close = menu.getByRole("button", { name: "Close menu" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("link", { name: "BOOK A FITTING" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.locator("[role=dialog][inert]")).toHaveCount(1);
});

for (const width of [320, 390, 768, 1024, 1280]) {
  test(`at ${width}px nothing scrolls sideways and the site's pages are reachable`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/collections/suits", "/collections/suits/test-suit-1", "/bag"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
      const trigger = page.getByRole("button", { name: "Open menu" });
      const pricing = page.locator('a[href="/pricing"]:visible');
      if (await trigger.isVisible()) {
        await trigger.click();
        await expect(page.locator('[role=dialog]:not([inert]) a[href="/pricing"]'), path).toBeVisible();
      } else {
        await expect(pricing.first(), path).toBeInViewport();
      }
    }
  });
}

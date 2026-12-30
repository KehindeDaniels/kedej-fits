import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// Animations end in their final state, which is the one to measure.
test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const path of [
  "/",
  "/about",
  "/bespoke",
  "/contact",
  "/pricing",
  "/testimonials",
  "/collections",
  "/collections/suits",
  "/collections/suits?colour=Navy",
  "/collections/suits?q=zebra",
  "/collections/accessories",
  "/collections/suits/test-suit-1",
  "/collections/agbada/paused-agbada",
  "/search",
  "/bag",
  "/nope",
  "/admin/login",
]) {
  test(`${path} has no detectable WCAG A or AA problems`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(600);
    // This header inverts whatever is behind it, which axe can't compute: it
    // takes the white text for white on ivory. Everything else in it is checked.
    const inverted = "header.mix-blend-difference";
    const { violations } = await new AxeBuilder({ page }).exclude(inverted).withTags(WCAG).analyze();
    if (await page.locator(inverted).count()) {
      const header = new AxeBuilder({ page }).include(inverted).withTags(WCAG);
      violations.push(...(await header.disableRules(["color-contrast"]).analyze()).violations);
    }
    expect(
      violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target} ${n.any[0]?.message ?? ""}`)),
    ).toEqual([]);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
  });
}

test("the first Tab offers a way past the header", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard check");
  await page.goto("/collections/suits");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

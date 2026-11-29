import { test, expect } from "@playwright/test";

const V3_ROUTES = [
  "/knowledge",
  "/memory",
  "/brain",
  "/adaptive",
  "/agents",
  "/workflows",
  "/integrations",
  "/offline",
  "/builder",
];

test.describe("VSP 3.0 Surfaces — Responsive & Console Smoke", () => {
  test("renders all V3 hubs cleanly at desktop width without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    for (const route of V3_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test("renders key V3 hubs at 375px mobile width without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of ["/agents", "/knowledge", "/integrations", "/builder"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Mobile horizontal overflow on ${route}`).toBe(false);
    }
  });
});

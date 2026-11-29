import { test, expect } from "@playwright/test";

const V4_ROUTES = [
  "/studio",
  "/academics",
  "/exams",
  "/schedule-inbox",
  "/library",
  "/campus",
  "/settings",
];

test.describe("VSP 4.0 Surfaces — Responsive, RTL & Console Smoke", () => {
  test("renders all V4 hubs cleanly at 1440px desktop width without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of V4_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test("renders key V4 hubs at 375px mobile width and supports Arabic RTL toggle", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of ["/studio", "/academics", "/exams", "/campus"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Mobile horizontal overflow on ${route}`).toBe(false);
    }

    await page.goto("/settings", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /العربية/i }).click();
    const dir = await page.evaluate(() => document.documentElement.getAttribute("dir"));
    expect(dir).toBe("rtl");
  });
});

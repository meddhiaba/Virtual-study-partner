import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "wide-1920", width: 1920, height: 1080 },
];

test.describe("VSP 2.0 Phase 2 Responsive & Smoke Checks", () => {
  for (const vp of VIEWPORTS) {
    test(`Landing & Dashboard render without horizontal overflow at ${vp.name}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });

      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await expect(
        page.getByRole("heading", { name: /Plan smarter\. Learn faster\. Achieve more\./i })
      ).toBeVisible();

      const landingOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(landingOverflow).toBe(false);
      if (vp.width === 375 || vp.width === 1440) {
        await page.screenshot({ path: `test-results/landing-${vp.width}.png`, fullPage: true });
      }

      await page.goto("/dashboard");
      await expect(page.getByRole("heading", { name: /Welcome back/i })).toBeVisible();

      const dashOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(dashOverflow).toBe(false);
      if (vp.width === 375 || vp.width === 1440) {
        await page.screenshot({ path: `test-results/dashboard-${vp.width}.png`, fullPage: true });
      }
      expect(consoleErrors).toEqual([]);
    });
  }

  test("Auth and Onboarding routes render cleanly", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Sign in/i })).toBeVisible();

    await page.goto("/register");
    await expect(page.getByRole("heading", { name: /Create your account/i })).toBeVisible();

    await page.goto("/onboarding");
    await expect(page.getByRole("heading", { name: /Personalize your workspace/i })).toBeVisible();
  });
});

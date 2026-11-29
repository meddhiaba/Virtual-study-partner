import { test, expect } from "@playwright/test";

test("landing preview supports task completion and flashcard reveal", async ({ page }) => {
  await page.goto("/");
  const task = page.getByRole("button", { name: "Review today’s lecture notes" });
  await expect(task).toHaveAttribute("aria-pressed", "false");
  await task.click();
  await expect(task).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await page.getByRole("button", { name: "Reveal answer" }).click();
  await expect(page.getByText("Retrieving information from memory", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Focus", exact: true }).click();
  await page.getByRole("link", { name: "Start your session" }).click();
  await expect(page).toHaveURL(/\/focus$/);
});

test("dashboard adds, completes, filters, and persists a real task", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("textbox", { name: "Quick add task" }).fill("Review the design chapter");
  await page.getByRole("button", { name: "Add task", exact: true }).click();
  await page.getByRole("button", { name: "Complete Review the design chapter" }).click();
  await expect(page.getByRole("progressbar", { name: "Task completion" })).toHaveAttribute("aria-valuenow", "100");
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await expect(page.getByText("All caught up. Nicely done.")).toBeVisible();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByText("Review the design chapter", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Reopen Review the design chapter" })).toBeVisible();
  await page.getByRole("link", { name: "View board" }).click();
  await expect(page.getByText("Review the design chapter", { exact: true })).toBeVisible();
});

test("mobile navigation and search contain focus and restore their triggers", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/dashboard");
  const trigger = page.getByRole("button", { name: "Open navigation" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Close navigation" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Sign out" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole("button", { name: "Search workspace", exact: true }).click();
  await page.getByRole("textbox", { name: "Search workspace pages" }).fill("flashcards");
  await page.getByRole("button", { name: /Flashcards & FSRS/ }).click();
  await expect(page).toHaveURL(/\/flashcards$/);
});

test("dark mode and auth layouts fit small screens", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of ["/", "/dashboard", "/login", "/register", "/forgot-password"]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole("main")).toBeVisible();
    if (route === "/dashboard" || route === "/login") {
      await page.screenshot({ path: `test-results/dark-${route.slice(1)}-375.png`, fullPage: true });
    }
  }
});

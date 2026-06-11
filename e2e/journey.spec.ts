import { test, expect } from "@playwright/test";

// /journey is intentionally unguarded (reads local Dexie only). A deep link in
// a fresh browser context — no session, before any guest-session mount effect
// — must render the page, not redirect away (review finding on edeb340).

test("deep link to /journey in a fresh context renders without redirect", async ({ page }) => {
  await page.goto("/journey");
  await expect(page.getByRole("heading", { level: 1, name: "Journey" })).toBeVisible();
  await expect(page).toHaveURL(/\/journey$/);

  // PRD 3.3: learning stats section renders with its empty state for a fresh
  // user (no validation attempts persisted yet).
  await expect(page.getByTestId("learning-stats")).toBeVisible();
  await expect(page.getByTestId("learning-stats-empty")).toBeVisible();
});

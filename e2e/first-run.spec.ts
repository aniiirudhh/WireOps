import { test, expect } from "@playwright/test";

// First-run activation path (PRD section 7, epic 1.1):
// land -> "Try it now" (no account) -> demo canvas -> coach marks -> finish guide.

test("visitor reaches the demo canvas with coach marks without an account", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /try it now/i }).click();

  await page.waitForURL("**/canvas/canvas-demo");

  const guide = page.getByRole("dialog", { name: /getting started guide/i });
  await expect(guide).toBeVisible();
  await expect(guide.getByText(/step 1 of 4/i)).toBeVisible();

  // Walk all steps to completion.
  for (let i = 0; i < 3; i += 1) {
    await guide.getByRole("button", { name: /next/i }).click();
  }
  await guide.getByRole("button", { name: /start building/i }).click();
  await expect(guide).not.toBeVisible();

  // Guide stays dismissed after reload; guest session survives.
  await page.reload();
  await expect(page).toHaveURL(/canvas\/canvas-demo/);
  await expect(page.getByRole("dialog", { name: /getting started guide/i })).not.toBeVisible();
});

test("click/keyboard DnD placement works without dragging", async ({ page }) => {
  // Guest session via demo CTA, then open a known DnD scenario.
  await page.goto("/");
  await page.getByRole("button", { name: /try it now/i }).click();
  await page.waitForURL("**/canvas/canvas-demo");

  await page.goto("/challenge/dnd/classify-cicd-pipeline-stages");
  await page.waitForURL("**/challenge/dnd/**");

  // Select "Build" (belongs in Build Phase), then activate the Build Phase zone.
  const buildItem = page.getByRole("button", { name: "Build", exact: true });
  await buildItem.click();
  await expect(buildItem).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: /^Build Phase zone/ }).click();

  // Item is now placed: a removable button exists inside the zone.
  await expect(page.getByRole("button", { name: /remove build from build phase/i })).toBeVisible();

  // Keyboard removal: activate the placed item to return it to the pool.
  await page.getByRole("button", { name: /remove build from build phase/i }).click();
  await expect(page.getByRole("button", { name: "Build", exact: true })).toBeVisible();
});

import { test, expect } from "@playwright/test";

// First-run activation path (PRD section 7, epic 1.1):
// land -> "Try it now" (no account) -> demo canvas -> coach marks -> finish guide.

test("visitor reaches the demo canvas with the guided overlay, no account", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /try it now/i }).click();

  await page.waitForURL("**/canvas/canvas-demo");

  // Built-in demo tutorial (DemoTooltipOverlay) walks connect -> validate.
  await expect(page.getByText("Connect the nodes")).toBeVisible();
  await page.getByRole("button", { name: /next/i }).click();
  await expect(page.getByText("Validate your setup")).toBeVisible();
  await page.getByRole("button", { name: /got it/i }).click();
  await expect(page.getByText("Connect the nodes")).not.toBeVisible();

  // Guest session survives reload on the canvas route.
  await page.reload();
  await expect(page).toHaveURL(/canvas\/canvas-demo/);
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

import { expect, type Locator, type Page } from "@playwright/test";

/** Land on "/" and enter via the guest "Try it now" path (canvas-demo). */
export async function enterAsGuest(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /try it now/i }).click();
  await page.waitForURL("**/canvas/canvas-demo");
}

/** All quiz option buttons ("a. <label>" ... "d. <label>"), 4 per question, in DOM order. */
export function quizOptions(page: Page) {
  return page.getByRole("button", { name: /^[a-d]\./ });
}

/**
 * Per-question relative option selection: the option labeled `letter` within
 * question `questionIndex` (0-based). Each letter appears exactly once per
 * question, so the nth match of a letter is that question's option.
 */
export function quizOption(page: Page, questionIndex: number, letter: "a" | "b" | "c" | "d"): Locator {
  return page.getByRole("button", { name: new RegExp(`^${letter}\\.`) }).nth(questionIndex);
}

/** Keyboard-only focus: press Tab until the target element holds focus. */
export async function tabUntilFocused(page: Page, target: Locator, maxTabs = 40) {
  await target.waitFor({ state: "visible" });
  for (let i = 0; i < maxTabs; i += 1) {
    const focused = await target
      .evaluate((el) => el === document.activeElement)
      .catch(() => false);
    if (focused) return;
    await page.keyboard.press("Tab");
  }
  expect(
    await target.evaluate((el) => el === document.activeElement),
    "target element never received focus via Tab"
  ).toBe(true);
}

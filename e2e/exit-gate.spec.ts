import { test, expect, type Locator, type Page } from "@playwright/test";

// Phase 1 exit gate (PRD section 7):
// 1. new-visitor activation in < 3 minutes (guest -> scenario -> validate -> XP)
// 2. keyboard-only completion for slider + quiz modalities
// 3. offline reload serves the app shell from the service worker cache

const ACTIVATION_BUDGET_MS = 180_000;

async function enterAsGuest(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /try it now/i }).click();
  await page.waitForURL("**/canvas/canvas-demo");
}

/** Keyboard-only focus: press Tab until the target element holds focus. */
async function tabUntilFocused(page: Page, target: Locator, maxTabs = 80) {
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

// Option buttons render as "a. <label>" ... "d. <label>", 4 per question, in DOM order.
function quizOptions(page: Page) {
  return page.getByRole("button", { name: /^[a-d]\./ });
}

test("new visitor activates in under 3 minutes: guest -> validate -> XP, no account", async ({
  page
}) => {
  const startedAt = Date.now();

  // Land -> "Try it now" guest path -> guided demo overlay.
  await enterAsGuest(page);
  await expect(page.getByText("Connect the nodes")).toBeVisible();
  await page.getByRole("button", { name: /next/i }).click();
  await expect(page.getByText("Validate your setup")).toBeVisible();
  await page.getByRole("button", { name: /got it/i }).click();

  // Complete a real scenario as guest (quiz modality).
  await page.goto("/challenge/quiz/cloud-fundamentals-quiz");
  const options = quizOptions(page);
  await expect(options).toHaveCount(16);
  // Correct answers per objectiveResolver: q1=b, q2=c, q3=a, q4=d.
  for (const [question, answer] of [1, 2, 0, 3].entries()) {
    await options.nth(question * 4 + answer).click();
  }

  // Demonstration gate: open the Reference worked example, then validate.
  await page.getByRole("button", { name: /reference/i }).click();
  await page.getByRole("button", { name: /validate answers/i }).click();

  // XP debrief confirms award — no account was ever created.
  await expect(page.getByText("XP Earned")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/90/).first()).toBeVisible();

  const elapsed = Date.now() - startedAt;
  expect(elapsed, `activation took ${elapsed}ms`).toBeLessThan(ACTIVATION_BUDGET_MS);
});

test("keyboard-only slider completion through validate + XP debrief", async ({ page }) => {
  await enterAsGuest(page);
  await page.goto("/challenge/slider/configure-auto-scaling");

  // Adjust every slider with arrow keys only (values stay inside target ranges:
  // min 2->3 of 2-5, max 10->11 of 8-15, cpu 70->75 of 65-80).
  const adjustments: ReadonlyArray<[string, number]> = [
    ["min-instances", 1],
    ["max-instances", 1],
    ["cpu-target", 1]
  ];
  for (const [id, presses] of adjustments) {
    const slider = page.locator(`#slider-${id}`);
    await tabUntilFocused(page, slider);
    for (let i = 0; i < presses; i += 1) {
      await page.keyboard.press("ArrowRight");
    }
    await expect(slider).toBeFocused();
  }
  await expect(page.getByText("In target range")).toHaveCount(3);

  // Validate via keyboard; the demonstration gate blocks the first attempt.
  const validateButton = page.getByRole("button", { name: /validate config/i });
  await tabUntilFocused(page, validateButton);
  await page.keyboard.press("Enter");

  // Gate nudge appears — take the keyboard "Skip and validate" path.
  const skipButton = page.getByRole("button", { name: /skip and validate/i });
  await expect(skipButton).toBeVisible();
  await tabUntilFocused(page, skipButton);
  await page.keyboard.press("Enter");

  await expect(page.getByText("XP Earned")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/160/).first()).toBeVisible();
});

test("keyboard-only quiz completion through validate + XP debrief", async ({ page }) => {
  await enterAsGuest(page);
  await page.goto("/challenge/quiz/cloud-fundamentals-quiz");

  const options = quizOptions(page);
  await expect(options).toHaveCount(16);

  // Satisfy the demonstration gate via keyboard: Tab to the Reference toggle
  // (sidebar precedes the quiz in DOM/tab order) and open it with Enter.
  const reference = page.getByRole("button", { name: /reference/i });
  await tabUntilFocused(page, reference);
  await page.keyboard.press("Enter");
  await expect(reference).toHaveAttribute("aria-expanded", "true");

  // Answer all four questions with Tab + Enter only (correct: b, c, a, d).
  for (const optionIndex of [1, 6, 8, 15]) {
    const option = options.nth(optionIndex);
    await tabUntilFocused(page, option);
    await page.keyboard.press("Enter");
  }

  // Validate via keyboard — gate already satisfied, debrief opens directly.
  const validateButton = page.getByRole("button", { name: /validate answers/i });
  await tabUntilFocused(page, validateButton);
  await page.keyboard.press("Enter");

  await expect(page.getByText("XP Earned")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/90/).first()).toBeVisible();
});

test("offline reload still serves the app shell from the service worker", async ({
  page,
  context
}) => {
  // The preview server serves the production build, so the SW registers.
  await page.goto("/");
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration?.active != null;
  });

  // Reload once while online so the now-controlling SW caches the hashed assets.
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller != null);
  await page.waitForFunction(async () => {
    const names = await caches.keys();
    for (const name of names) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      if (keys.some((request) => new URL(request.url).pathname.startsWith("/assets/"))) {
        return true;
      }
    }
    return false;
  });

  // Go offline and reload: navigation falls back to the cached shell.
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("button", { name: /try it now/i })).toBeVisible({
    timeout: 15_000
  });
  await context.setOffline(false);
});

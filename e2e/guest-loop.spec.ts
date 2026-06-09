import { test, expect, type Page } from "@playwright/test";

// Critical guest loop (PRD section 6, epic 0.2):
// land -> auth via local fallback (preview server has no /api, adapter falls back)
// -> pick quiz scenario -> answer -> Validate -> XP debrief -> reload persists XP.

async function loginAsGuest(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /get started/i }).first().click();

  await page.locator("#ac-email").fill("e2e@example.com");
  await page.getByRole("button", { name: /send code/i }).click();
  await page.locator("#ac-code").fill("123456");
  await page.getByRole("button", { name: /^verify/i }).click();
  await page.getByRole("button", { name: /enter simulation/i }).click();

  await page.waitForURL("**/scenarios");
}

async function openCloudFundamentalsQuiz(page: Page) {
  await page.getByText("Cloud Fundamentals", { exact: true }).first().click();
  await page.waitForURL("**/challenge/quiz/cloud-fundamentals-quiz");
}

// Option buttons render as "a. <label>" ... "d. <label>", 4 per question, in DOM order.
function optionButtons(page: Page) {
  return page.getByRole("button", { name: /^[a-d]\./ });
}

async function answerQuiz(page: Page, answers: ReadonlyArray<number>) {
  const options = optionButtons(page);
  await expect(options).toHaveCount(16);
  for (let question = 0; question < answers.length; question += 1) {
    await options.nth(question * 4 + answers[question]!).click();
  }
}

test("guest completes the quiz learning loop and earns XP", async ({ page }) => {
  await loginAsGuest(page);
  await openCloudFundamentalsQuiz(page);

  // Correct answers per objectiveResolver: q1=b, q2=c, q3=a, q4=d.
  await answerQuiz(page, [1, 2, 0, 3]);
  await page.getByRole("button", { name: /validate answers/i }).click();

  // Debrief opens on success with the integration summary and XP earned.
  await expect(page.getByText(/you confirmed the four cloud primitives/i)).toBeVisible({
    timeout: 10_000
  });
  await expect(page.getByText(/90/).first()).toBeVisible();

  // Reload: XP persisted locally in the progress store.
  // NOTE: reload on a challenge URL currently bounces to landing (AuthGuard redirects
  // before the auth store rehydrates) — known Phase 1 bug, so assert storage directly.
  await page.reload();
  const persistedXp = await page.evaluate(() => {
    const raw = localStorage.getItem("wireops-progress");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { xp?: number } };
    return parsed.state?.xp ?? null;
  });
  expect(persistedXp).toBe(90);
});

test("guest gets failure feedback and no debrief on wrong answers", async ({ page }) => {
  await loginAsGuest(page);
  await openCloudFundamentalsQuiz(page);

  // Deliberately wrong: option a everywhere (q1 correct is b).
  await answerQuiz(page, [0, 0, 0, 0]);
  await page.getByRole("button", { name: /validate answers/i }).click();

  await expect(page.getByText(/objective pending|not all answers/i).first()).toBeVisible();
  await expect(page.getByText(/you confirmed the four cloud primitives/i)).not.toBeVisible();
});

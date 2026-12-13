import { expect, test } from "@playwright/test";

test.describe("自動生成クイズ", () => {
  test("seed から 10 問を生成し、回答・履歴復元・再挑戦ができる", async ({ page }) => {
    await page.goto("./#/quiz/generated?seed=42");
    await expect(page.getByRole("heading", { level: 1, name: "条件を自動生成するクイズ" })).toBeVisible();
    await expect(page.getByText("10 問中 1 問目")).toBeVisible();
    expect(await page.locator(".quiz-option").count()).toBeGreaterThanOrEqual(3);

    // 3 問だけキーボードで答えてから再読み込みし、4 問目から再開することを確かめる。
    for (let i = 0; i < 3; i += 1) {
      await page.keyboard.press("1");
      await expect(page.locator(".quiz-feedback")).toBeVisible();
      await page.keyboard.press("Enter");
    }
    await expect(page.getByText("10 問中 4 問目")).toBeVisible();
    await page.reload();
    await expect(page.getByText("10 問中 4 問目")).toBeVisible();

    for (let i = 3; i < 10; i += 1) {
      await page.keyboard.press("1");
      await expect(page.locator(".quiz-feedback")).toBeVisible();
      await page.keyboard.press("Enter");
    }
    await expect(page.getByRole("heading", { level: 1, name: "自動生成クイズの結果" })).toBeVisible();
    await expect(page.locator(".quiz-result__score")).toContainText("/ 10");

    await page.getByRole("button", { name: "同じ seed でもう一度" }).click();
    await expect(page.getByText("10 問中 1 問目")).toBeVisible();
    await expect(page.locator(".quiz-seed")).toContainText("42");
  });

  test("カテゴリと難易度で絞り込める", async ({ page }) => {
    await page.goto("./#/quiz/generated?seed=7&genCategory=sorting");
    await expect(page.locator(".quiz-chip").first()).toHaveText("ソート");
    await expect(page.getByText("10 問中 1 問目")).toBeVisible();

    await page.getByLabel("難易度").selectOption("basic");
    await expect(page).toHaveURL(/genDifficulty=basic/);
    await expect(page.locator(".quiz-chip").nth(1)).toHaveText("基本");

    await page.getByLabel("カテゴリ").selectOption("complexity");
    await expect(page).toHaveURL(/genCategory=complexity/);
    await expect(page.locator(".quiz-chip").first()).toHaveText("計算量");
  });

  test("スマートフォンで横スクロールしない", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("./#/quiz/generated?seed=3");
    await expect(page.getByText("10 問中 1 問目")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

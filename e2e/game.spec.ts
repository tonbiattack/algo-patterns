import { expect, test } from "@playwright/test";

test.describe("クイズゲーム", () => {
  test("開始して回答し、やめると結果とハイスコアが残る", async ({ page }) => {
    await page.goto("./#/quiz/game?seed=1");
    await expect(
      page.getByRole("heading", { level: 1, name: "アルゴリズム・ラッシュ" }),
    ).toBeVisible();
    await page.getByRole("button", { name: /ゲームを始める/ }).click();

    await expect(page.getByText("スコア")).toBeVisible();
    await page.keyboard.press("a");
    await expect(page.locator(".quiz-feedback")).toBeVisible();

    await page.getByRole("button", { name: /次の問題へ|結果を見る/ }).click();
    if (await page.getByRole("button", { name: /やめて結果を見る/ }).isVisible()) {
      await page.getByRole("button", { name: /やめて結果を見る/ }).click();
    }

    await expect(page.getByRole("heading", { level: 1, name: "結果" })).toBeVisible();
    const stored = await page.evaluate(() =>
      localStorage.getItem("algo-patterns:quiz:game:v1"),
    );
    expect(stored).toContain('"plays":1');
  });

  test("ハイスコア保存が壊れていても開始できる", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("algo-patterns:quiz:game:v1", "not json");
    });
    await page.goto("./#/quiz/game?seed=1");
    await page.getByRole("button", { name: /ゲームを始める/ }).click();
    await expect(page.getByText("スコア")).toBeVisible();
  });
});

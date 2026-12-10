import { expect, test } from "@playwright/test";

test("バグチャレンジは行と修正候補を選ぶと壊れた版と直した版を比べられる", async ({ page }) => {
  await page.goto("./#/quiz/bugs");
  await expect(page.getByRole("heading", { name: "バグ修正チャレンジ" })).toBeVisible();
  await expect(page.getByText(/1 \/ 8/)).toBeVisible();

  await page.getByRole("button", { name: /7\s+lo = mid;/ }).click();
  await page.getByRole("radio", { name: "lo = mid + 1;" }).click();
  await page.getByRole("button", { name: "この修正で実行する" }).click();

  await expect(page.getByText("正解理由:").first()).toBeVisible();
  await expect(page.getByText(/ステップ上限（20,000 回）で停止しました/).first()).toBeVisible();
  await expect(page.getByText(/hasCycle|無限ループ/).first()).toBeVisible();
});

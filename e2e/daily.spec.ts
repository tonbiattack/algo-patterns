import { expect, test } from "@playwright/test";

test("デイリーチャレンジは今日の3問を出し、回答すると履歴に残る", async ({ page }) => {
  await page.goto("./#/daily");
  await expect(page.getByRole("heading", { name: "デイリーチャレンジ" })).toBeVisible();
  const cards = page.locator(".daily__item");
  await expect(cards).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await cards.nth(index).locator(".quiz-option").first().click();
  }
  await expect(page.locator(".quiz-feedback")).toHaveCount(3);
  await expect(page.locator(".daily__history li")).toHaveCount(7);
  await expect(page.locator(".daily__progress")).toContainText(/問正解/);

  await page.reload();
  await expect(page.getByRole("heading", { name: "デイリーチャレンジ" })).toBeVisible();
  await expect(page.locator(".daily__progress")).toContainText(/問正解/);
  await expect(page.locator(".daily__streak")).toContainText("連続");
});

import { expect, test } from '@playwright/test';

test.describe('クイズ', () => {
  test('解答すると判定と解説が出て、次の問題へ進める', async ({ page }) => {
    await page.goto('./#/quiz');
    await expect(page.getByRole('heading', { level: 1, name: /どの型を持ち出すか/ })).toBeVisible();
    await expect(page.getByText('01 / 15')).toBeVisible();

    const options = page.locator('.quiz-option');
    await expect(options).toHaveCount(4);
    await options.first().click();

    await expect(page.locator('.quiz-feedback')).toBeVisible();
    await expect(page.locator('.quiz-option[data-state="correct"]')).toHaveCount(1);
    await page.getByRole('button', { name: /次の問題/ }).click();
    await expect(page.getByText('02 / 15')).toBeVisible();
  });

  test('最後まで進めると結果と学習記録が残る', async ({ page }) => {
    await page.goto('./#/quiz');
    for (let i = 0; i < 15; i += 1) {
      await page.locator('.quiz-option').first().click();
      await page.getByRole('button', { name: i === 14 ? /結果を見る/ : /次の問題/ }).click();
    }

    await expect(page.getByRole('heading', { level: 1, name: '結果' })).toBeVisible();
    await expect(page.locator('.quiz-result__score')).toContainText('/ 15');
    await expect(page.locator('.quiz-review li')).toHaveCount(15);

    const saved = await page.evaluate(() => localStorage.getItem('algo-patterns:progress:v1'));
    expect(saved).toContain('pattern-selection');

    await page.getByRole('button', { name: 'もう一度解く' }).click();
    await expect(page.getByText('01 / 15')).toBeVisible();
  });
});

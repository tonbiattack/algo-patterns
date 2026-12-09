import { expect, test } from '@playwright/test';

test.describe('NeetCode 150 の対応づけ', () => {
  test('全 150 問が教材にリンクし、準備中の行がない', async ({ page }) => {
    await page.goto('./#/neetcode');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('NeetCode 150');
    await expect(page.locator('.nc-row')).toHaveCount(150);
    await expect(page.locator('.nc-row__soon')).toHaveCount(0);
    await expect(page.locator('.nc-row__link')).toHaveCount(150);
    await expect(page.locator('.nc-summary')).toContainText('150 / 150');
  });

  test('難易度で絞り込め、「解いた」の印がリロード後も残る', async ({ page }) => {
    await page.goto('./#/neetcode');
    await page.getByRole('button', { name: '応用', exact: true }).click();
    await expect(page.locator('.nc-row')).toHaveCount(21);

    await page.getByRole('button', { name: 'すべて', exact: true }).click();
    await page.locator('.nc-row__check').first().click();
    await expect(page.locator('.nc-summary')).toContainText('1 / 150');

    await page.reload();
    await expect(page.locator('.nc-summary')).toContainText('1 / 150');
  });

  test('BST の最小共通祖先は専用教材にリンクする', async ({ page }) => {
    await page.goto('./#/neetcode');
    const row = page.locator('.nc-row', { hasText: 'Lowest Common Ancestor' });
    await expect(row.locator('.nc-row__link')).toHaveAttribute('href', '#/lessons/bst-lca');

    await row.locator('.nc-row__link').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('二分探索木の最小共通祖先');
    await expect(page.locator('.player__stepno')).toHaveText(/ステップ 1 \/ \d+/);
    await expect(page.locator('main a[href*="neetcode"]')).toHaveCount(1);
  });
});

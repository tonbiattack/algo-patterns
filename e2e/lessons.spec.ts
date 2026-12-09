import { expect, test } from '@playwright/test';

test.describe('図鑑の検索と絞り込み', () => {
  test('キーワードで絞り込み、詳細へ遷移する', async ({ page }) => {
    await page.goto('./#/lessons');
    await expect(page.getByRole('heading', { level: 1, name: 'アルゴリズム図鑑' })).toBeVisible();
    await expect(page.locator('.filterbar__count')).toHaveText(/^198 \/ 198$/);

    const search = page.getByRole('searchbox', { name: '教材を検索' });
    await search.fill('Dijkstra');
    await expect(page.locator('.filterbar__count')).toHaveText(/^3 \/ 198$/);
    await expect(page.locator('a[href="#/lessons/dijkstra"]')).toBeVisible();

    await page.locator('a[href="#/lessons/dijkstra"]').click();
    await expect(page).toHaveURL(/#\/lessons\/dijkstra$/);
    await expect(page.getByRole('heading', { level: 1, name: /重みつき最短経路/ })).toBeVisible();
  });

  test('0 件のときは解除できる', async ({ page }) => {
    await page.goto('./#/lessons');
    await page.getByRole('searchbox', { name: '教材を検索' }).fill('存在しない語句xyz');
    await expect(page.getByText('条件に合う図版がありません')).toBeVisible();
    await page.getByRole('button', { name: '絞り込みを解除' }).click();
    await expect(page.locator('.filterbar__count')).toHaveText(/^198 \/ 198$/);
  });

  test('カテゴリと難易度で絞り込める', async ({ page }) => {
    await page.goto('./#/lessons');
    await page.getByRole('button', { name: /グラフ・木/ }).click();
    await expect(page.locator('.filterbar__count')).toHaveText(/^61 \/ 198$/);

    await page.getByRole('button', { name: '応用' }).click();
    await expect(page.locator('.filterbar__count')).toHaveText(/^12 \/ 198$/);
    await expect(page.locator('a[href="#/lessons/dijkstra"]')).toBeVisible();

    await page.getByRole('button', { name: /グラフ・木/ }).click();
    await expect(page.locator('.filterbar__count')).toHaveText(/^33 \/ 198$/);
  });
});

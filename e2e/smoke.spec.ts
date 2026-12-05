import { expect, test } from '@playwright/test';

test.describe('ホームと直接リンク', () => {
  test('ホームが描画され、主要な導線がある', async ({ page }) => {
    await page.goto('./');

    await expect(page.getByRole('heading', { level: 1, name: /解き方/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /アルゴリズム図鑑 ホーム/ })).toBeVisible();
    const nav = page.getByRole('navigation', { name: '主要なページ' });
    await expect(nav.getByRole('link', { name: '図鑑' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'クイズ' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'ロードマップ' })).toBeVisible();
    await expect(page.getByRole('link', { name: /この図版を開く/ })).toHaveAttribute('href', /lesson/);
  });

  test('教材の直接リンクを開いてリロードしても描画される', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await expect(page.getByRole('heading', { level: 1, name: /数の和/ })).toBeVisible();
    await page.keyboard.press('End');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');

    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: /数の和/ })).toBeVisible();
    await expect(page.locator('.code-line')).toHaveCount(15);
  });

  test('存在しない教材 ID は 404 表示になる', async ({ page }) => {
    await page.goto('./#/lessons/no-such-lesson');
    await expect(page.getByRole('heading', { level: 1, name: /見つかりません/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /図鑑の一覧へ/ })).toBeVisible();
  });
});

for (const viewport of [
  { label: 'PC', width: 1440, height: 900 },
  { label: 'タブレット', width: 820, height: 1180 },
  { label: 'スマートフォン', width: 390, height: 844 },
]) {
  test(`${viewport.label} 幅で横スクロールが出ない`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const path of ['./', './#/lessons', './#/lessons/dijkstra', './#/quiz', './#/roadmap']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} が横に ${overflow}px はみ出している`).toBeLessThanOrEqual(1);
    }
  });
}



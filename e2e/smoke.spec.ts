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
    const next = page.getByRole('heading', { name: '次に試す' });
    await next.scrollIntoViewIfNeeded();
    await expect(next).toBeVisible();
    const nextSection = page.locator('section').filter({ has: next });
    await expect(nextSection.getByRole('link')).toHaveCount(2);
    await expect(nextSection.getByRole('link', { name: /Java by Tests/ })).toHaveAttribute(
      'href',
      'https://tonbiattack.github.io/java-by-tests/',
    );
    await expect(nextSection.getByRole('link', { name: /Security Visualizer/ })).toHaveAttribute(
      'href',
      'https://tonbiattack.github.io/security-visualizer/',
    );
    const portal = page.getByRole('link', { name: /他のアプリを見る|See other apps/ });
    await expect(portal).toHaveAttribute('href', 'https://tonbiattack.github.io/');
  });

  test('教材の直接リンクを開いてリロードしても描画される', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await expect(page.getByRole('heading', { level: 1, name: /数の和/ })).toBeVisible();
    await page.keyboard.press('End');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');

    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: /数の和/ })).toBeVisible();
    await expect(page.locator('.code-line')).toHaveCount(12);
    await expect(page.locator('.code-line').first()).toContainText('def two_sum');
  });

  test('比較ページで 2 つの再生を 1 ステップずつ進められる', async ({ page }) => {
    await page.goto('./#/compare');
    await expect(page.getByRole('heading', { level: 1, name: '解き方を並べる' })).toBeVisible();
    await expect(page.locator('.compare-card')).toHaveCount(7);

    await page.goto('./#/compare/two-pointers-vs-hash');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('2 ポインタ');
    const nexts = page.getByRole('button', { name: /の 1 つ次のステップ/ });
    await expect(nexts).toHaveCount(2);
    await nexts.first().click();
    await expect(page.locator('.compare-side').first().locator('.player__stepno')).toContainText('ステップ 2');
    await page.getByRole('button', { name: '両方を再生する' }).click();
    await expect(page.getByRole('button', { name: '両方の再生を止める' })).toBeVisible();
    await page.getByRole('button', { name: '両方の再生を止める' }).click();

    await page.goto('./#/compare/greedy-vs-dp');
    await page.getByRole('button', { name: /^反例（/ }).click();
    await page.keyboard.press('End');
    await expect(page.locator('.compare-side').first().locator('.compare-side__output')).toContainText('3 枚');
    await expect(page.locator('.compare-side').nth(1).locator('.compare-side__output')).toContainText('2 枚');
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
    for (const path of ['./', './#/lessons', './#/lessons/dijkstra', './#/quiz', './#/roadmap', './#/compare', './#/compare/two-pointers-vs-hash', './#/complexity', './#/diagnose', './#/map']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} が横に ${overflow}px はみ出している`).toBeLessThanOrEqual(1);
    }
  });
}








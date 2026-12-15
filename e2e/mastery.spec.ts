import { expect, test } from '@playwright/test';

async function seed(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    localStorage.setItem('algo-patterns:progress:v1', JSON.stringify({ seen: ['two-sum'], quizzes: {} }));
    localStorage.setItem(
      'algo-patterns.review.v1',
      JSON.stringify({
        version: 1,
        cards: {
          'two-sum::a': {
            questionId: 'two-sum::a',
            lessonId: 'two-sum',
            category: '解法選択',
            variant: 'v1',
            attempts: 2,
            correct: 0,
            streak: 0,
            lastAt: '2026-01-01',
            due: '2026-01-02',
          },
        },
      }),
    );
  });
}

test('つながりページに理解度・根拠・次の提案が出る', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'デスクトップの点が対象');
  await seed(page);
  await page.goto('./#/map');
  await expect(page.getByRole('heading', { name: '次にやるなら' })).toBeVisible();
  await expect(page.locator('.map-reco__warn')).toHaveCount(0);
  await expect(page.getByText('関係データの確認')).toHaveCount(0);
  await expect(page.locator('.map-reco__reason')).toContainText('弱点');
  await expect(page.locator('.map-reco')).toContainText('弱点');
  await expect(page.locator('.map__node[aria-label*="弱点"]')).toHaveCount(1);
  await page.locator('.map__node[aria-label*="弱点"]').click();
  await expect(page.locator('.map-detail__state')).toContainText('弱点');
  await expect(page.locator('.map-detail__evidence')).toContainText('正答率 0%');
});

test('スマートフォンでは一覧に理解度が並ぶ', async ({ page }) => {
  test.skip(test.info().project.name !== 'mobile', 'スマートフォンの一覧が対象');
  await seed(page);
  await page.goto('./#/map');
  const list = page.locator('.map-mobile-list');
  await expect(list).toBeVisible();
  await expect(list).toContainText('弱点');
  await expect(list.locator('.map-mobile-item__state').first()).toBeVisible();
});



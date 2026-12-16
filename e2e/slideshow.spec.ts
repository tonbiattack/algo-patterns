import { expect, test } from '@playwright/test';

test.describe('スライドショーモード', () => {
  test('ホームから開始し、位置と自動表示の注意が出る', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('link', { name: 'スライドショーで再生' }).click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=all$/);
    await expect(page.locator('.slideshow__position')).toContainText('スライドショー');
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 198');
    await expect(page.getByText('自動表示は学習完了として記録されません。')).toBeVisible();
  });

  test('図鑑の絞り込み結果から開始できる', async ({ page }) => {
    await page.goto('./#/lessons');
    await page.getByRole('searchbox', { name: '教材を検索' }).fill('Dijkstra');
    await page.getByRole('link', { name: '絞り込み結果をスライドショーで再生' }).click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=filtered&q=Dijkstra$/);
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 3');
  });

  test('ロードマップのカテゴリから開始できる', async ({ page }) => {
    await page.goto('./#/roadmap');
    await page.getByRole('link', { name: 'このカテゴリをスライドショーで再生' }).first().click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=category&category=array-string$/);
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 35');
  });

  test('復習予定から開始できる', async ({ page }) => {
    await page.addInitScript(() => {
      const now = new Date();
      const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).toISOString();
      window.localStorage.setItem(
        'algo-patterns.review.v1',
        JSON.stringify({
          version: 1,
          cards: {
            'selection:two-sum': {
              questionId: 'selection:two-sum',
              lessonId: 'two-sum',
              category: '解法選択',
              variant: 'two-sum',
              attempts: 2,
              correct: 0,
              streak: 0,
              lastAt: now.toISOString(),
              due,
            },
          },
        }),
      );
    });
    await page.goto('./#/review');
    await page.getByRole('link', { name: '復習予定をスライドショーで再生' }).click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=review$/);
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 1');
    await expect(page.locator('.slideshow__lesson')).toContainText('数の和');
  });

  test('一時停止・前後・リピート・シャッフル・設定保存が動く', async ({ page }) => {
    await page.goto('./#/slideshow?scope=custom&ids=two-sum,valid-anagram');
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 2');

    await page.getByRole('button', { name: '一時停止' }).click();
    await expect(page.getByRole('button', { name: '再生' })).toBeVisible();

    await page.getByRole('button', { name: '次の教材' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('教材 2 / 2');
    await page.getByRole('button', { name: '前の教材' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 2');

    await page.getByRole('button', { name: 'この教材をリピート' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('スライド 1 /');

    await page.getByRole('button', { name: 'シャッフル' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 2');

    await page.getByRole('button', { name: '設定' }).click();
    await page.getByLabel('読む時間').selectOption('5');
    await page.reload();
    await page.getByRole('button', { name: '設定' }).click();
    await expect(page.getByLabel('読む時間')).toHaveValue('5');
  });

  test('1 周のみで終了し、最初からで再開できる', async ({ page }) => {
    await page.goto('./#/slideshow?scope=custom&ids=two-sum');
    await page.getByRole('button', { name: '設定' }).click();
    await page.getByLabel('周回').selectOption('once');
    await page.getByRole('button', { name: '次の教材' }).click();
    await expect(page.getByText('スライドショーが終了しました')).toBeVisible();
    await page.getByRole('button', { name: '最初から' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 1');
  });

  test('言語を切り替えても表示が壊れない', async ({ page }) => {
    await page.goto('./#/slideshow?scope=custom&ids=two-sum');
    await page.getByRole('button', { name: 'Switch to English' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('Slideshow');
    await expect(page.locator('.slideshow__position')).toContainText('Lesson 1 / 1');
    await page.getByRole('button', { name: '日本語に切り替える' }).click();
    await expect(page.locator('.slideshow__position')).toContainText('スライドショー');
  });

  test('対象が空のときは案内を出す', async ({ page }) => {
    await page.goto('./#/slideshow?scope=custom&ids=no-such-lesson');
    await expect(page.getByText('対象の教材がありません。')).toBeVisible();
    await expect(page.getByRole('link', { name: '図鑑へ戻る' })).toBeVisible();
  });

  test('自動表示は学習完了として記録しない', async ({ page }) => {
    await page.goto('./#/slideshow?scope=custom&ids=two-sum');
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 1');
    const progress = await page.evaluate(() =>
      JSON.parse(window.localStorage.getItem('algo-patterns:progress:v1') ?? '{}'),
    );
    expect(progress.seen ?? []).not.toContain('two-sum');
  });

  test('教材ページからその教材を開始できる', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await page.getByRole('link', { name: 'この教材からスライドショー' }).click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=custom&ids=two-sum$/);
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 1');
  });

  test('苦手分野と未学習から開始できる', async ({ page }) => {
    await page.addInitScript(() => {
      const now = new Date();
      const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).toISOString();
      window.localStorage.setItem(
        'algo-patterns.review.v1',
        JSON.stringify({
          version: 1,
          cards: {
            'selection:two-sum': {
              questionId: 'selection:two-sum',
              lessonId: 'two-sum',
              category: '解法選択',
              variant: 'two-sum',
              attempts: 2,
              correct: 0,
              streak: 0,
              lastAt: now.toISOString(),
              due,
            },
          },
        }),
      );
      window.localStorage.setItem(
        'algo-patterns:progress:v1',
        JSON.stringify({ seen: ['two-sum'], quizzes: {} }),
      );
    });
    await page.goto('./#/review');
    await page.getByRole('link', { name: '苦手分野をスライドショーで再生' }).click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=weak$/);
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 1');
    await expect(page.locator('.slideshow__lesson')).toContainText('数の和');

    await page.goto('./#/review');
    await page.getByRole('link', { name: '未学習をスライドショーで再生' }).click();
    await expect(page).toHaveURL(/#\/slideshow\?scope=unseen$/);
    await expect(page.locator('.slideshow__position')).toContainText('教材 1 / 197');
  });

  test('モバイル幅で横スクロールが出ない', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./#/slideshow?scope=custom&ids=two-sum');
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

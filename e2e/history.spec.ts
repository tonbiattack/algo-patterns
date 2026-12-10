import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

function bundleJson(seen: string[]): string {
  return JSON.stringify({
    schemaVersion: 1,
    app: 'algo-patterns',
    exportedAt: '2026-01-01T00:00:00.000Z',
    progress: { seen, quizzes: {} },
    review: { version: 1, cards: {} },
  });
}

test('学習履歴を JSON で書き出せる', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'algo-patterns:progress:v1',
      JSON.stringify({ seen: ['two-sum'], quizzes: {} }),
    );
    window.localStorage.setItem(
      'algo-patterns.review.v1',
      JSON.stringify({
        version: 1,
        cards: {
          'two-sum::variant': {
            lessonId: 'two-sum',
            questionId: 'two-sum::variant',
            variant: 'v1',
            category: '解法選択',
            attempts: 2,
            correct: 1,
            streak: 0,
            lastAt: '2026-01-01',
            due: '2026-01-01',
          },
        },
      }),
    );
  });
  await page.goto('./#/history');
  await expect(page.getByRole('heading', { name: '学習履歴のバックアップ' })).toBeVisible();
  await expect(page.locator('.page-head__meta')).toContainText('学習済み 1 図版');
  await expect(page.locator('.page-head__meta')).toContainText('復習 1 件');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /JSON（バックアップ）/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/algo-patterns-history-2026-\d{2}-\d{2}\.json/);
  const path = await download.path();
  const parsed = JSON.parse(readFileSync(path, 'utf8'));
  expect(parsed.schemaVersion).toBe(1);
  expect(parsed.progress.seen).toContain('two-sum');
  await expect(page.getByRole('status').first()).toContainText('JSON を書き出しました');

  await page.getByRole('button', { name: /CSV（分析）/ }).click();
  await expect(page.getByRole('status').first()).toContainText('CSV を書き出しました');
});

test('JSON を読み込んで統合し、壊れたファイルは適用させない', async ({ page }) => {
  await page.goto('./#/history');
  await expect(page.getByText(/学習済み 0 図版/)).toBeVisible();

  await page
    .getByLabel('JSON ファイル')
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(bundleJson(['two-sum', 'valid-anagram'])) });
  await expect(page.locator('.history__preview')).toContainText('学習済み 2 図版');
  await expect(page.getByRole('radio', { name: /統合する/ })).toBeChecked();

  await page.getByRole('button', { name: 'この内容を適用' }).click();
  await expect(page.locator('.history__status')).toContainText('統合しました');
  await expect(page.locator('.page-head__meta')).toContainText('学習済み 2 図版');

  await page.reload();
  await expect(page.locator('.page-head__meta')).toContainText('学習済み 2 図版');

  await page.getByLabel('JSON ファイル').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{ not json'),
  });
  await expect(page.locator('.history__errors')).toContainText('JSON として読み込めませんでした');
  await expect(page.getByRole('button', { name: 'この内容を適用' })).toHaveCount(0);
});




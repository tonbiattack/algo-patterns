import { expect, test } from '@playwright/test';

test('教材データの書き出しを公開し、索引・個別・スキーマを取得できる', async ({ page, request }) => {
  const indexResponse = await request.get('./export/index.json');
  expect(indexResponse.status()).toBe(200);
  const index = await indexResponse.json();
  expect(index.schemaVersion).toBe('1.0');
  expect(index.counts.lessons).toBe(198);
  expect(index.lessons).toHaveLength(198);
  expect(index.lessons[0].json).toContain('/lessons/');

  const schemaResponse = await request.get('./export/schema.json');
  expect(schemaResponse.status()).toBe(200);
  expect((await schemaResponse.json()).$id).toContain('/export/schema.json');

  const lessonResponse = await request.get('./export/lessons/two-sum.json');
  expect(lessonResponse.status()).toBe(200);
  const lesson = await lessonResponse.json();
  expect(lesson.id).toBe('two-sum');
  expect(Object.keys(lesson.code).sort()).toEqual(['go', 'python', 'ts']);
  expect(lesson.steps.length).toBeGreaterThan(0);
  expect(lesson.verification.executed).toBe(true);
  const raw = JSON.stringify(lesson);
  expect(raw).not.toContain('progress');
  expect(raw).not.toContain('algo-atlas:');

  const markdownResponse = await request.get('./export/lessons/two-sum.md');
  expect(markdownResponse.status()).toBe(200);
  const markdown = await markdownResponse.text();
  expect(markdown).toContain('# ');
  expect(markdown).toContain('```go');
  expect(markdown).toContain('ライセンス: MIT');

  await page.goto('./#/export');
  await expect(page.getByRole('heading', { name: '教材データを書き出す' })).toBeVisible();
  await expect(page.getByText('スキーマ版 1.0')).toBeVisible();
  await expect(page.locator('.export-table tbody tr')).toHaveCount(198);
  const jsonLink = page.locator('.export-table tbody tr').first().getByRole('link', { name: 'json' });
  await expect(jsonLink).toHaveAttribute('href', /export\/lessons\/.+\.json$/);
});


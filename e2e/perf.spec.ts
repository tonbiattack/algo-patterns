import { expect, test } from '@playwright/test';

/**
 * 表示の性能を測る。数値は環境で変わるので、厳しすぎない上限だけを置き、
 * 実測値はコンソールに出す（docs/PERF.md に転記する）。
 */
test('初回表示と 1 ステップの描画が予算内に収まる', async ({ page }) => {
  const startedAt = Date.now();
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  const firstPaint = Date.now() - startedAt;

  await page.goto('/#/lessons/dijkstra');
  await page.getByRole('heading', { level: 1 }).waitFor();

  const stepLabel = page.locator('.player__stepno');
  await expect(stepLabel).toContainText('ステップ 1 /');

  const durations: number[] = [];
  for (let index = 0; index < 10; index += 1) {
    const started = Date.now();
    await page.keyboard.press('ArrowRight');
    await expect(stepLabel).toContainText(`ステップ ${index + 2} /`, { timeout: 2000 });
    durations.push(Date.now() - started);
  }

  const max = Math.max(...durations);
  const average = Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length);
  console.log(`[perf] first-contentful-paint=${firstPaint}ms step-avg=${average}ms step-max=${max}ms`);

  expect(firstPaint).toBeGreaterThan(0);
  expect(firstPaint).toBeLessThan(3000);
  expect(max).toBeLessThan(500);
});

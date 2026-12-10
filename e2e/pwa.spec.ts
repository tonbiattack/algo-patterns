import { expect, test } from '@playwright/test';

test('manifest と Service Worker が公開され、一度開いた教材はオフラインでも読める', async ({ page, context }) => {
  await page.goto('./');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', './manifest.webmanifest');
  const manifest = await page.evaluate(async () => {
    const response = await fetch('./manifest.webmanifest');
    return { status: response.status, body: await response.json() };
  });
  expect(manifest.status).toBe(200);
  expect(manifest.body.name).toContain('アルゴリズム図鑑');
  expect(manifest.body.icons.length).toBeGreaterThanOrEqual(2);

  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  await page.goto('./#/lessons/two-sum');
  await expect(page.locator('h1').first()).toContainText('2 数の和');

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1').first()).toContainText('2 数の和');
  await expect(page.locator('.player__stepno')).toContainText('ステップ');
  await context.setOffline(false);
});

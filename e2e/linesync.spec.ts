import { expect, test } from '@playwright/test';

test('言語を切り替えても再生位置が保たれ、対応する行が光る', async ({ page }) => {
  await page.goto('./#/lessons/two-sum');
  const active = page.locator('.code-line[data-active="true"]');
  await expect(active).toHaveCount(1);
  const tsLine = await active.first().getAttribute('data-line');
  const stepText = await page.locator('.player__stepno').innerText();

  await page.getByRole('tab', { name: 'Python' }).click();
  await expect(active).toHaveCount(1);
  const pythonLine = Number(await active.first().getAttribute('data-line'));
  expect(pythonLine).toBeGreaterThan(0);
  expect(pythonLine).not.toBe(undefined);
  await expect(page.locator('.player__stepno')).toHaveText(stepText);

  await page.getByRole('tab', { name: 'Go' }).click();
  await expect(active).toHaveCount(1);

  await page.getByRole('tab', { name: 'TypeScript' }).click();
  await expect(active.first()).toHaveAttribute('data-line', String(tsLine));
  await expect(page.locator('.player__stepno')).toHaveText(stepText);
});

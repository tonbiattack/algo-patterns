import { expect, test } from '@playwright/test';

function encode(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const INPUT = '3, 3 | 6';

test('共有 URL で入力・再生位置・言語が復元され、共有内容が表示される', async ({ page }) => {
  await page.goto(`./#/lessons/two-sum?i=${encode(INPUT)}&s=1&l=python&v=1`);
  await expect(page.getByRole('textbox', { name: /入力/ })).toHaveValue(INPUT);
  await expect(page.locator('.stage__head')).toContainText('STEP 02');
  await expect(page.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');

  await page.getByRole('button', { name: 'この状態を共有' }).click();
  const dialog = page.getByRole('dialog', { name: 'この状態を共有' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('STEP 2 /');
  await expect(dialog).toContainText('学習履歴・個人情報は含みません');
  await expect(dialog.locator('code')).toContainText('#/lessons/two-sum?');
  await expect(dialog.getByRole('button', { name: 'URL をコピー' })).toBeEnabled();
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('壊れた・古い共有 URL でも教材ページは安全に開く', async ({ page }) => {
  await page.goto('./#/lessons/two-sum?v=99&i=***&s=5&l=ruby');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('2 数の和');
  await expect(page.getByRole('status')).toContainText('古い形式');
  await expect(page.getByRole('textbox', { name: /入力/ })).toHaveValue('2, 7, 11, 15 | 9');
});

test('共有した URL を開くと元の状態に戻る（往復）', async ({ page }) => {
  await page.goto('./#/lessons/two-sum');
  await page.getByRole('textbox', { name: /入力/ }).fill(INPUT);
  await page.getByRole('button', { name: 'この入力で再生' }).click();
  await page.getByRole('button', { name: '1 つ次のステップ' }).click();
  await page.getByRole('tab', { name: 'Go' }).click();
  await page.getByRole('button', { name: 'この状態を共有' }).click();
  const url = await page.getByRole('dialog').locator('code').textContent();
  expect(url).toBeTruthy();
  await page.goto(url!);
  await expect(page.getByRole('textbox', { name: /入力/ })).toHaveValue(INPUT);
  await expect(page.getByRole('tab', { name: 'Go' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.stage__head')).toContainText('STEP 02');
});

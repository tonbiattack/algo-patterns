import { expect, test } from '@playwright/test';

test.describe('教材ページの操作', () => {
  test('入力を変えると結果とトレースが変わる', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    const stepno = page.locator('.player__stepno');
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press('End');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');
    await expect(stepno).toHaveText(/ステップ 9 \/ 9/);

    const input = page.getByLabel('アルゴリズムへの入力');
    await input.fill('3, 3 | 6');
    await page.getByRole('button', { name: 'この入力で再生' }).click();
    await expect(stepno).toHaveText(/ステップ 1 \/ 9/);
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press('End');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');
  });

  test('不正な入力はエラーになり、直前の結果を保つ', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press('End');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');

    await page.getByLabel('アルゴリズムへの入力').fill('1, 2 | x');
    await page.getByRole('button', { name: 'この入力で再生' }).click();
    await expect(page.getByRole('alert')).toContainText('整数');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');
  });

  test('キーボードでステップを前後し、自動再生できる', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await page.getByRole('heading', { level: 1 }).click();
    const stepno = page.locator('.player__stepno');
    await expect(stepno).toHaveText(/ステップ 1 \//);

    await page.keyboard.press('ArrowRight');
    await expect(stepno).toHaveText(/ステップ 2 \//);
    await page.keyboard.press('ArrowRight');
    await expect(stepno).toHaveText(/ステップ 3 \//);
    await page.keyboard.press('ArrowLeft');
    await expect(stepno).toHaveText(/ステップ 2 \//);
    await page.keyboard.press('Home');
    await expect(stepno).toHaveText(/ステップ 1 \//);
    await page.keyboard.press('End');
    await expect(stepno).toHaveText(/ステップ 9 \/ 9/);

    await page.keyboard.press('Home');
    await page.locator('.player').getByRole('button', { name: '再生' }).click();
    await expect(page.locator('.player').getByRole('button', { name: '一時停止' })).toBeVisible();
    await expect.poll(async () => stepno.textContent(), { timeout: 8_000 }).not.toContain('ステップ 1 /');
    await page.locator('.player').getByRole('button', { name: '一時停止' }).click();
    await expect(page.locator('.player').getByRole('button', { name: '再生' })).toBeVisible();
  });

  test('ステップを最後まで進めると読了が記録され、リロード後も残る', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press('End');
    await expect(page.locator('.plate-line').getByText('読了', { exact: true })).toBeVisible();

    const progress = await page.evaluate(() => localStorage.getItem('algo-patterns:progress:v1'));
    expect(progress).toContain('two-sum');

    await page.goto('./#/lessons');
    await expect(page.getByRole('link', { name: /2 数の和/ }).locator('.lesson-row__done')).toHaveText('✓');
  });

  test('境界値ケースのボタンで入力が置き換わる', async ({ page }) => {
    await page.goto('./#/lessons/two-sum');
    await page.getByRole('button', { name: /3, 3 \| 6 を入力欄に入れて再生する/ }).click();
    await expect(page.getByLabel('アルゴリズムへの入力')).toHaveValue('3, 3 | 6');
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.press('End');
    await expect(page.locator('.output b')).toHaveText('[0, 1]');
  });
});

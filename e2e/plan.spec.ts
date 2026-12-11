import { expect, test } from '@playwright/test'

test.describe('学習の目安', () => {
  test('目標を選ぶと保存され、7 日分が表示される', async ({ page }) => {
    await page.goto('/?#/plan')
    await expect(
      page.getByRole('heading', { level: 1, name: '学習の目安と目標' }),
    ).toBeVisible()

    await page.getByLabel('1 日の目安').selectOption('15')
    await expect(page.getByText('目標 15 分')).toBeVisible()

    await page.reload()
    await expect(page.getByLabel('1 日の目安')).toHaveValue('15')
    await expect(
      page.getByRole('progressbar', { name: '今日の学習時間' }),
    ).toHaveAttribute('aria-valuenow', '0')

    const days = page.locator('.plan-day')
    await expect(days).toHaveCount(7)
  })

  test('目標なしでも表示でき、罰則の文言は出ない', async ({ page }) => {
    await page.goto('/?#/plan')
    await page.getByLabel('1 日の目安').selectOption('0')
    await expect(page.getByText('目標なしでも使えます。')).toBeVisible()
    await expect(page.getByRole('progressbar')).toHaveCount(0)
  })
})

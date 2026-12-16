import { expect, test } from '@playwright/test'

test.describe('境界値と壊れた入力', () => {
  test('種類で絞り込み、教材へ移動できる', async ({ page }) => {
    await page.goto('/#/edge-cases')
    await expect(
      page.getByRole('heading', { level: 1, name: '境界値と壊れた入力' }),
    ).toBeVisible()
    await expect(page.locator('.edge-card')).toHaveCount(7)

    await page.getByRole('button', { name: /上限ぎりぎり/ }).click()
    await expect(page.locator('.edge-card')).toHaveCount(1)
    await expect(page.locator('.edge-card')).toContainText('語彙 5000 語')

    await page.getByRole('button', { name: /すべて/ }).click()
    await expect(page.locator('.edge-card')).toHaveCount(7)
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('.edge-card').first().getByRole('link').click(),
    ])
    await expect(popup.getByRole('heading', { level: 1 })).not.toContainText(
      '境界値と壊れた入力',
    )
  })
})

import { expect, test } from '@playwright/test'

test.describe('操作回数と実測時間', () => {
  test('計測すると操作回数と中央値が出て、画面は操作可能なまま', async ({ page }) => {
    await page.goto('/#/compare/speed')
    await expect(
      page.getByRole('heading', { level: 1, name: '操作回数と実測時間' }),
    ).toBeVisible()

    await page.getByRole('button', { name: '計測する' }).click()
    await expect(page.locator('.bench-ops').first()).toContainText('回', {
      timeout: 20_000,
    })
    await expect(page.locator('.bench-table')).toContainText('ms')
    await expect(page.getByRole('button', { name: '中断' })).toBeDisabled()

    // 計測後も別の組を選び直せる
    await page.getByLabel('比べる組').selectOption({ index: 1 })
    await expect(page.locator('.bench-note').first()).toBeVisible()
  })
})

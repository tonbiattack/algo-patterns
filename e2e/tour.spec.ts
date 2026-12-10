import { expect, test } from '@playwright/test'

test('3 分ツアーで図鑑・教材・クイズ・つながりを案内する', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(() => window.localStorage.removeItem('algo-atlas:tour'))
  await page.reload()
  await page.getByRole('button', { name: '3 分ツアー' }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('ようこそ')

  await dialog.getByRole('button', { name: '次へ' }).click()
  await expect(page).toHaveURL(/#\/lessons$/)
  await expect(dialog).toContainText('解き方から逆引きできる')

  await dialog.getByRole('button', { name: '次へ' }).click()
  await expect(page).toHaveURL(/#\/lessons\/two-sum$/)
  await expect(dialog).toContainText('1 ステップずつ動かす')
  await expect(page.locator('.tour-target').first()).toBeVisible()

  await dialog.getByRole('button', { name: 'あとで見る' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.reload()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

import { expect, test } from '@playwright/test'

test.describe('学習コース', () => {
  test('コースを切り替えて章を完了できる', async ({ page }) => {
    await page.goto('/?#/course')
    await expect(
      page.getByRole('heading', { level: 1, name: '学習コース' }),
    ).toBeVisible()

    const tabs = page.getByRole('tab')
    await expect(tabs).toHaveCount(3)

    await tabs.nth(1).click()
    await expect(
      page.getByRole('heading', { name: '検索と絞り込み' }),
    ).toBeVisible()

    const done = page.getByRole('button', { name: '章を完了にする' }).first()
    await done.click()
    await expect(
      page.getByRole('button', { name: '完了済み' }).first(),
    ).toBeVisible()
    await expect(page.getByText('1 / 5 章（20%）')).toBeVisible()

    await page.reload()
    await page.getByRole('tab').nth(1).click()
    await expect(
      page.getByRole('button', { name: '完了済み' }).first(),
    ).toBeVisible()
  })

  test('確認クイズに答えると正解が分かる', async ({ page }) => {
    await page.goto('/?#/course')
    await page
      .getByRole('radio', { name: /Map（ハッシュ）/ })
      .check()
    await expect(page.getByText(/正解。/, { exact: false })).toBeVisible()
  })

  test('次の 1 枚から教材へ進める', async ({ page }) => {
    await page.goto('/?#/course')
    const next = page.getByRole('link', { name: /配列とハッシュで数える|数の和/ }).first()
    await next.click()
    await expect(page).toHaveURL(/#\/lessons\//)
  })
})

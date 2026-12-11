import { expect, test } from '@playwright/test'

/** 言語切り替え（#48）。教材 ID・学習状態・URL のハッシュを保つ。 */
test.describe('英語表示', () => {
  test('主要導線を英語に切り替え、教材 ID と学習状態を保つ', async ({ page }) => {
    await page.goto('/?#/lessons/two-sum')
    await expect(page.getByRole('heading', { level: 1, name: '2 数の和を 1 回の走査で見つける' })).toBeVisible()

    const progressBefore = await page.evaluate(() => localStorage.getItem('algo-atlas:progress'))

    await page.getByRole('button', { name: /Switch language|言語を切り替える/ }).click()

    await expect(page).toHaveURL(/lang=en/)
    expect(new URL(page.url()).hash).toBe('#/lessons/two-sum')
    await expect(page.getByRole('heading', { level: 1, name: /Two Sum in one pass|Find two numbers that add up to the target/ })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Main pages' }).getByRole('link', { name: 'Atlas' })).toBeVisible()
    await expect(page.getByText(/Given a sequence nums/).first()).toBeVisible()

    const progressAfter = await page.evaluate(() => localStorage.getItem('algo-atlas:progress'))
    expect(progressAfter).toBe(progressBefore)

    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: /Two Sum in one pass|Find two numbers that add up to the target/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Switch language|言語を切り替える/ })).toBeVisible()

    await page.getByRole('button', { name: /Switch language|言語を切り替える/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: '2 数の和を 1 回の走査で見つける' })).toBeVisible()
  })

  test('未翻訳のページは日本語のまま表示し、その旨を出す', async ({ page }) => {
    await page.goto('/?lang=en#/quiz/steps')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const text = await page.locator('main').innerText()
    expect(text).toMatch(/[\u3040-\u30ff]/)
  })
})




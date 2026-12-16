import { expect, test, type Page } from '@playwright/test'

/**
 * スマートフォンでの学習・クイズ体験（#47）。
 * 主要な学習フローを 320 / 375 / 390 / 768px で開き、横スクロールとタップ対象を確かめる。
 */

const ROUTES = [
  '/',
  '/lessons/two-sum',
  '/neetcode',
  '/quiz',
  '/quiz/steps',
  '/quiz/random',
  '/quiz/generated?seed=1',
  '/quiz/game?seed=1',
  '/review',
  '/map',
  '/compare',
  '/diagnose',
  '/course',
  '/plan',
  '/verification',
  '/edge-cases',
  '/cases',
]

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

test.describe('スマートフォンの学習フロー', () => {
  for (const width of [320, 375, 390, 768]) {
    test(`幅 ${width}px で主要画面に意図しない横スクロールがない`, async ({ page }) => {
      await page.setViewportSize({ width, height: 780 })
      for (const route of ROUTES) {
        await page.goto(`/?mobile=${Date.now()}#${route}`)
        await page.waitForTimeout(250)
        expect(await horizontalOverflow(page), `${route} at ${width}px`).toBeLessThanOrEqual(1)
      }
    })
  }

  test('ナビ・ボタン・クイズの選択肢がタップできる大きさになっている', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 })
    await page.goto('/?#/quiz')

    for (const selector of ['.nav a', '.footer a', 'main button', '.quiz-option']) {
      const boxes = await page.locator(selector).evaluateAll((nodes) =>
        nodes
          .filter((node) => node.getBoundingClientRect().width > 0)
          .map((node) => {
            const rect = node.getBoundingClientRect()
            return { width: rect.width, height: rect.height }
          }),
      )
      for (const box of boxes) {
        expect(box.height, `${selector} height`).toBeGreaterThanOrEqual(24)
        expect(box.width, `${selector} width`).toBeGreaterThanOrEqual(24)
      }
    }
  })

  test('チェックボックスはラベルごとタップでき、横スクロールしない', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 })
    await page.goto('/?#/map')

    const labels = page.locator('.map-type')
    await expect(labels.first()).toBeVisible()
    const count = await labels.count()
    expect(count).toBeGreaterThan(0)
    for (let index = 0; index < count; index += 1) {
      const box = await labels.nth(index).boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(24)
    }
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)
  })

  test('横向き（回転）でも横スクロールしない', async ({ page }) => {
    await page.setViewportSize({ width: 780, height: 360 })
    for (const route of ['/lessons/two-sum', '/quiz/steps', '/map']) {
      await page.goto(`/?landscape=${Date.now()}#${route}`)
      await page.waitForTimeout(200)
      expect(await horizontalOverflow(page), route).toBeLessThanOrEqual(1)
    }
  })

  test('ダークモードでも文字が読め、切り替えが保存される', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 780 })
    await page.goto('/?#/plan')

    const toggle = page.getByRole('button', { name: /テーマに切り替える/ })
    await toggle.click()
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(background).not.toBe('rgb(255, 255, 255)')

    await page.reload()
    const afterReload = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(afterReload).toBe(background)
  })

  test('再生コントロールが画面内にあり、キーボードで操作できる', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 })
    await page.goto('/?#/lessons/two-sum')

    const buttons = page.locator('.player__row button')
    await expect(buttons.first()).toBeVisible()
    expect(await buttons.count()).toBeGreaterThan(0)
    for (let index = 0; index < (await buttons.count()); index += 1) {
      const box = await buttons.nth(index).boundingBox()
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(24)
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(24)
    }

    const first = buttons.first()
    await first.focus()
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toBeVisible()
  })
})


import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  { path: './', name: 'ホーム' },
  { path: './#/lessons', name: '図鑑' },
  { path: './#/lessons/two-sum', name: '教材' },
  { path: './#/quiz', name: 'クイズ' },
  { path: './#/roadmap', name: 'ロードマップ' },
  { path: './#/verification', name: '検証' },
];

for (const target of PAGES) {
  test(`${target.name} に重大なアクセシビリティ違反がない`, async ({ page }) => {
    await page.goto(target.path);
    await page.waitForLoadState('networkidle');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const serious = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    const detail = serious
      .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)
      .join('\n');
    expect(serious, detail).toEqual([]);
  });
}

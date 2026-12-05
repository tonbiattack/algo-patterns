import { describe, expect, it } from 'vitest';
import { CATEGORIES, DIFFICULTY_ORDER, LANG_LABEL } from '../engine/lesson';
import { LESSONS } from './index';

const MIN_LENGTH = {
  summary: 20,
  problem: 60,
  inputSpec: 3,
  outputSpec: 3,
  insight: 20,
} as const;
const STRING_FIELDS = Object.keys(MIN_LENGTH) as (keyof typeof MIN_LENGTH)[];
const LIST_FIELDS = ['constraints', 'applicability', 'counterexamples', 'pitfalls'] as const;

function codeLines(code: string): string[] {
  return code.split('\n').map((line) => line.trim());
}

describe('教材メタデータの監査', () => {
  it.each(LESSONS.map((lesson) => [lesson.id, lesson] as const))(
    '%s は必要な説明とテストを持っている',
    (_, lesson) => {
      for (const key of STRING_FIELDS) {
        const value: string = lesson[key];
        expect(typeof value, `${key} は文字列`).toBe('string');
        expect(value.trim().length, `${key} が空`).toBeGreaterThan(MIN_LENGTH[key]);
      }

      for (const key of LIST_FIELDS) {
        const values = lesson[key];
        expect(Array.isArray(values), `${key} は配列`).toBe(true);
        expect(values.length, `${key} が空`).toBeGreaterThan(0);
        for (const value of values) {
          expect(value.trim().length, `${key} の項目が短すぎる: ${value}`).toBeGreaterThan(2);
        }
      }

      expect(lesson.tags.length, 'tags は 2 つ以上').toBeGreaterThanOrEqual(2);
      expect(new Set(lesson.tags).size, 'tags に重複').toBe(lesson.tags.length);
      expect(DIFFICULTY_ORDER).toContain(lesson.difficulty);

      expect(lesson.complexity.time, '時間計算量は O(...) 形式か指数表記').toMatch(/O\(|指数/);
      expect(lesson.complexity.space, '空間計算量は O(...) 形式').toMatch(/O\(/);

      expect(lesson.cases.length, '境界値ケースは 3 件以上').toBeGreaterThanOrEqual(3);
      const inputs = new Set(lesson.cases.map((testCase) => testCase.input));
      expect(inputs.size, 'ケースの入力が重複しすぎている').toBeGreaterThanOrEqual(3);
      expect(lesson.presets.length, 'プリセットは 2 件以上').toBeGreaterThanOrEqual(2);

      for (const [lang, code] of Object.entries(lesson.code) as [keyof typeof LANG_LABEL, string][]) {
        expect(code.trim(), `${lang} のコードが空`).not.toBe('');
        expect(codeLines(code).length, `${lang} のコードが短すぎる`).toBeGreaterThanOrEqual(5);
      }

      for (const related of lesson.related ?? []) {
        expect(related, 'related に自分自身').not.toBe(lesson.id);
        expect(
          LESSONS.some((candidate) => candidate.id === related),
          `related の参照先 ${related} が存在しない`,
        ).toBe(true);
      }
    },
  );

  it('ステップの行番号はコードの実在する非空行を指す', () => {
    const failures = new Set<string>();

    for (const lesson of LESSONS) {
      const lines = lesson.code.ts.split('\n');
      const inputs = [lesson.defaultInput, ...lesson.presets.map((preset) => preset.input)];

      for (const input of inputs) {
        const trace = lesson.run(input);
        for (const step of trace.steps) {
          const text = lines[step.line - 1]?.trim() ?? '';
          if (text === '' || text.startsWith('//')) {
            failures.add(`${lesson.id}: line ${step.line} (${JSON.stringify(text)})`);
          }
        }
      }
    }

    expect([...failures]).toEqual([]);
  });

  it('カテゴリの件数とロードマップの合計が一致する', () => {
    const total = CATEGORIES.reduce((sum, category) => {
      const count = LESSONS.filter((lesson) => lesson.category === category.id).length;
      expect(count, `${category.label} が空`).toBeGreaterThan(0);
      return sum + count;
    }, 0);
    expect(total).toBe(LESSONS.length);
  });
});

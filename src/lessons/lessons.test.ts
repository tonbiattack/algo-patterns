import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../engine/lesson';
import { lineCount } from '../engine/kit';
import { FEATURED_IDS, LESSONS } from './index';

const PLATE_MAX = Math.max(...LESSONS.map((lesson) => lesson.plate));
const PLATES = Array.from({ length: PLATE_MAX }, (_, i) => i + 1);

describe('教材レジストリ', () => {
  it('番号と ID が重複しない', () => {
    const ids = LESSONS.map((lesson) => lesson.id);
    const plates = LESSONS.map((lesson) => lesson.plate);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(plates).size).toBe(plates.length);
    for (const plate of plates) {
      expect(Number.isInteger(plate), `${plate}`).toBe(true);
      expect(plate).toBeGreaterThanOrEqual(1);
      expect(plate).toBeLessThanOrEqual(PLATE_MAX);
    }
    if (LESSONS.length === PLATE_MAX) {
      expect([...plates].sort((a, b) => a - b)).toEqual(PLATES);
    }
  });

  it('番号順に並んでいる', () => {
    const plates = LESSONS.map((lesson) => lesson.plate);
    expect(plates).toEqual([...plates].sort((a, b) => a - b));
  });

  it('カテゴリと関連教材が解決できる', () => {
    const ids = new Set(LESSONS.map((lesson) => lesson.id));
    const categories = new Set(CATEGORIES.map((category) => category.id));
    for (const lesson of LESSONS) {
      expect(categories.has(lesson.category), lesson.id).toBe(true);
      for (const related of lesson.related ?? []) {
        expect(ids.has(related), `${lesson.id} → ${related}`).toBe(true);
      }
    }
  });

  it('注目教材の ID が存在する', () => {
    const ids = new Set(LESSONS.map((lesson) => lesson.id));
    for (const id of FEATURED_IDS) {
      expect(ids.has(id), id).toBe(true);
    }
  });

  it.each(LESSONS.map((lesson) => [lesson.id, lesson] as const))(
    '%s は既定入力・プリセット・境界値ケースで破綻しない',
    (_id, lesson) => {
      const defaultTrace = lesson.run(lesson.defaultInput);
      expect(defaultTrace.steps.length).toBeGreaterThan(0);
      expect(defaultTrace.output.length).toBeGreaterThan(0);

      const lineMax = lineCount(lesson.code.ts);
      for (const step of defaultTrace.steps) {
        expect(step.line, lesson.id).toBeGreaterThanOrEqual(1);
        expect(step.line, lesson.id).toBeLessThanOrEqual(lineMax);
      }

      for (const preset of lesson.presets) {
        expect(() => lesson.run(preset.input), `${lesson.id}: ${preset.input}`).not.toThrow();
      }

      for (const testCase of lesson.cases) {
        expect(() => lesson.run(testCase.input), `${lesson.id}: ${testCase.input}`).not.toThrow();
        expect(lesson.run(testCase.input).output, `${lesson.id}: ${testCase.input}`).toBe(testCase.expect);
      }

      for (const lang of ['ts', 'python', 'go'] as const) {
        expect(lesson.code[lang].length, `${lesson.id}: ${lang}`).toBeGreaterThan(20);
      }
    },
  );

  it.each(LESSONS.map((lesson) => [lesson.id, lesson] as const))(
    '%s のトレースは決定的',
    (_id, lesson) => {
      const first = lesson.run(lesson.defaultInput);
      const second = lesson.run(lesson.defaultInput);
      expect(second.steps.length).toBe(first.steps.length);
      expect(second.output).toBe(first.output);
      expect(second.steps.map((step) => step.line)).toEqual(first.steps.map((step) => step.line));
    },
  );
});

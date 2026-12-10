import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons';
import {
  EXPORT_SCHEMA_VERSION,
  buildExportIndex,
  lessonExport,
  lessonMarkdown,
  validateExports,
} from './export-data';

describe('教材データの書き出し', () => {
  it('1 教材を必須項目つきで書き出す', () => {
    const lesson = LESSONS.find((item) => item.id === 'two-sum')!;
    const data = lessonExport(lesson);
    expect(data.schemaVersion).toBe(EXPORT_SCHEMA_VERSION);
    expect(data.id).toBe('two-sum');
    expect(data.code.ts.length).toBeGreaterThan(10);
    expect(data.code.python.length).toBeGreaterThan(10);
    expect(data.code.go.length).toBeGreaterThan(10);
    expect(data.steps.length).toBeGreaterThan(0);
    expect(data.cases.length).toBeGreaterThan(0);
    expect(data.verification.executed).toBe(true);
    expect(data.links.json).toContain('/export/lessons/two-sum.json');
    expect(data.license).toBe('MIT');
  });

  it('全教材を検査して問題がない', () => {
    const all = LESSONS.map(lessonExport);
    const index = buildExportIndex(LESSONS);
    expect(index.schemaVersion).toBe(EXPORT_SCHEMA_VERSION);
    expect(index.lessons).toHaveLength(LESSONS.length);
    expect(index.counts.executed).toBe(LESSONS.length);
    expect(validateExports(all, index)).toEqual([]);
  });

  it('Markdown は 3 言語のコードとライセンスを含む', () => {
    const markdown = lessonMarkdown(lessonExport(LESSONS[0]));
    expect(markdown).toContain('```ts');
    expect(markdown).toContain('```python');
    expect(markdown).toContain('```go');
    expect(markdown).toContain('ライセンス: MIT');
  });

  it('学習者のデータは含まない', () => {
    const json = JSON.stringify(LESSONS.map(lessonExport));
    expect(json).not.toContain('algo-patterns:progress');
    expect(json).not.toContain('algo-atlas:');
  });

  it('壊れた出力は検査で検出する', () => {
    const all = LESSONS.map(lessonExport);
    const index = buildExportIndex(LESSONS);
    const broken = all.map((item, i) =>
      i === 0 ? { ...item, steps: [], code: { ...item.code, go: '' } } : item,
    );
    const problems = validateExports(broken, index);
    expect(problems.some((problem) => problem.includes('ステップが空'))).toBe(true);
    expect(problems.some((problem) => problem.includes('コードが空'))).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons';
import { LINE_MAP, syncedLine } from './line-map';

const codeLines = (code: string) => code.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').length;

describe('行対応表', () => {
  it('全教材で TS の行数と対応表の長さが一致する', () => {
    for (const lesson of LESSONS) {
      const map = LINE_MAP[lesson.id];
      expect(map, lesson.id).toBeDefined();
      expect(map.python.length, lesson.id).toBe(codeLines(lesson.code.ts));
      expect(map.go.length, lesson.id).toBe(codeLines(lesson.code.ts));
    }
  });

  it('全教材の全ステップが Python / Go の行範囲に収まる', () => {
    for (const lesson of LESSONS) {
      const pythonLines = codeLines(lesson.code.python);
      const goLines = codeLines(lesson.code.go);
      const trace = lesson.run(lesson.defaultInput);
      for (const step of trace.steps) {
        if (!step.line) continue;
        const python = syncedLine(lesson.id, step.line, 'python');
        const go = syncedLine(lesson.id, step.line, 'go');
        expect(python, `${lesson.id} line ${step.line}`).toBeGreaterThanOrEqual(1);
        expect(python, `${lesson.id} line ${step.line}`).toBeLessThanOrEqual(pythonLines);
        expect(go, `${lesson.id} line ${step.line}`).toBeGreaterThanOrEqual(1);
        expect(go, `${lesson.id} line ${step.line}`).toBeLessThanOrEqual(goLines);
      }
    }
  });

  it('TS は行番号をそのまま返し、不明な教材は undefined を返す', () => {
    expect(syncedLine('two-sum', 3, 'ts')).toBe(3);
    expect(syncedLine('two-sum', 3, 'python')).toBeGreaterThanOrEqual(1);
    expect(syncedLine('missing-lesson', 3, 'go')).toBeUndefined();
    expect(syncedLine('two-sum', undefined, 'go')).toBeUndefined();
  });
});

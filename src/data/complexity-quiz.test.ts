import { describe, expect, it } from 'vitest';
import {
  COMPLEXITY_QUIZ,
  formatOps,
  getComplexityQuestion,
  type ComplexityCase,
  type ComplexityKind,
} from './complexity-quiz';

const CASES: ComplexityCase[] = ['worst', 'average', 'amortized', 'best'];
const KINDS: ComplexityKind[] = ['time', 'space'];

describe('計算量クイズのデータ', () => {
  it('20 問以上あり、id が重複しない', () => {
    expect(COMPLEXITY_QUIZ.length).toBeGreaterThanOrEqual(20);
    expect(new Set(COMPLEXITY_QUIZ.map((q) => q.id)).size).toBe(COMPLEXITY_QUIZ.length);
  });

  it('各問の正解が選択肢の中にあり、選択肢は重複しない', () => {
    for (const question of COMPLEXITY_QUIZ) {
      expect(question.choices.length).toBe(4);
      expect(new Set(question.choices).size).toBe(4);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.choices.length);
      expect(question.explanation.length).toBeGreaterThan(0);
      expect(question.premise.length).toBeGreaterThan(0);
    }
  });

  it('時間と空間の両方を含み、最悪・平均・償却を明示している', () => {
    expect(COMPLEXITY_QUIZ.some((q) => q.kind === 'time')).toBe(true);
    expect(COMPLEXITY_QUIZ.some((q) => q.kind === 'space')).toBe(true);
    expect(COMPLEXITY_QUIZ.some((q) => q.caseType === 'average')).toBe(true);
    expect(COMPLEXITY_QUIZ.some((q) => q.caseType === 'amortized')).toBe(true);
    for (const question of COMPLEXITY_QUIZ) {
      expect(CASES).toContain(question.caseType);
      expect(KINDS).toContain(question.kind);
    }
  });

  it('操作回数の例は正の数を返す', () => {
    for (const question of COMPLEXITY_QUIZ) {
      expect(question.opsExample.n).toBeGreaterThan(0);
      expect(question.opsExample.count(question.opsExample.n)).toBeGreaterThan(0);
      expect(formatOps(question, question.opsExample.n)).not.toBe('0');
    }
  });

  it('コードは複数行で、行番号表示に耐える', () => {
    for (const question of COMPLEXITY_QUIZ) {
      expect(question.code.split('\n').length).toBeGreaterThan(2);
    }
  });

  it('id から引ける', () => {
    const first = COMPLEXITY_QUIZ[0];
    expect(getComplexityQuestion(first.id)?.id).toBe(first.id);
    expect(getComplexityQuestion('nope')).toBeUndefined();
  });
});

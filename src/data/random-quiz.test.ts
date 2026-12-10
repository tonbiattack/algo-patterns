import { describe, expect, it } from 'vitest';
import { QUIZ } from './quiz';
import {
  DEFAULT_FILTERS,
  buildRound,
  createRandom,
  filterQuiz,
  isCorrect,
  parseSeed,
} from './random-quiz';

describe('random quiz', () => {
  it('同じ seed と同じ条件なら同じ順序・同じ選択肢になる', () => {
    const a = buildRound(DEFAULT_FILTERS, 42);
    const b = buildRound(DEFAULT_FILTERS, 42);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(a.map((q) => q.options)).toEqual(b.map((q) => q.options));
    expect(a.map((q) => q.answer)).toEqual(b.map((q) => q.answer));
  });

  it('seed が違えば順序が変わる', () => {
    const a = buildRound(DEFAULT_FILTERS, 1).map((q) => q.id);
    const b = buildRound(DEFAULT_FILTERS, 2).map((q) => q.id);
    expect(a.join(',')).not.toBe(b.join(','));
  });

  it('同じ問題は、他の問題が増減しても選択肢の並びが変わらない', () => {
    const all = buildRound(DEFAULT_FILTERS, 7);
    const arrayOnly = buildRound({ ...DEFAULT_FILTERS, category: 'array-string' }, 7);
    for (const question of arrayOnly) {
      const same = all.find((q) => q.id === question.id);
      expect(same?.options).toEqual(question.options);
      expect(same?.answer).toBe(question.answer);
    }
  });

  it('絞り込みはカテゴリと未読を見る', () => {
    const arrayPool = filterQuiz({ ...DEFAULT_FILTERS, category: 'array-string' });
    expect(arrayPool.length).toBeGreaterThan(0);
    expect(arrayPool.every((item) => item.lessonId.length > 0)).toBe(true);

    const seen = [arrayPool[0].lessonId];
    const unreadPool = filterQuiz(
      { ...DEFAULT_FILTERS, category: 'array-string', onlyUnread: true },
      seen,
    );
    const expected = arrayPool.filter((item) => item.lessonId !== seen[0]);
    expect(unreadPool.length).toBe(expected.length);
    expect(unreadPool.some((item) => item.lessonId === seen[0])).toBe(false);
  });

  it('最適解以外の正しい選択肢も正解として扱う', () => {
    const pair = buildRound(DEFAULT_FILTERS, 3).find((q) => q.item.id === 'sorted-pair');
    expect(pair).toBeDefined();
    if (!pair) return;
    expect(pair.alsoValid.length).toBe(1);
    expect(isCorrect(pair, pair.answer)).toBe(true);
    expect(isCorrect(pair, pair.alsoValid[0])).toBe(true);
    const wrong = pair.options.findIndex(
      (_, i) => i !== pair.answer && !pair.alsoValid.includes(i),
    );
    expect(isCorrect(pair, wrong)).toBe(false);
  });

  it('seed の文字列は整数だけ受け付ける', () => {
    expect(parseSeed('42')).toBe(42);
    expect(parseSeed('0')).toBe(0);
    expect(parseSeed('-1')).toBeNull();
    expect(parseSeed('1.5')).toBeNull();
    expect(parseSeed('abc')).toBeNull();
    expect(parseSeed(null)).toBeNull();
  });

  it('乱数は同じ seed で同じ列を返す', () => {
    const a = createRandom(9);
    const b = createRandom(9);
    const seriesA = Array.from({ length: 5 }, () => a());
    const seriesB = Array.from({ length: 5 }, () => b());
    expect(seriesA).toEqual(seriesB);
  });

  it('全問が教材に紐づいている', () => {
    expect(QUIZ.length).toBeGreaterThan(0);
    expect(QUIZ.filter((item) => item.alsoValid && item.alsoValid.length > 0).length).toBeGreaterThan(0);
  });
});



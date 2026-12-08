import { describe, expect, it } from 'vitest';
import { LESSON_BY_ID } from '../lessons';
import { NC_CATEGORIES, NC_PROBLEMS, NC_CATEGORY_MAP } from './neetcode';

describe('NeetCode 150 のデータ', () => {
  it('150 問を重複なく収録している', () => {
    expect(NC_PROBLEMS).toHaveLength(150);
    expect(new Set(NC_PROBLEMS.map((problem) => problem.id)).size).toBe(150);
    expect(new Set(NC_PROBLEMS.map((problem) => problem.title)).size).toBe(150);
  });

  it('カテゴリは公式の順と件数に一致する', () => {
    expect(NC_CATEGORIES.map((category) => category.id)).toEqual([
      'arrays-hashing',
      'two-pointers',
      'stack',
      'linked-list',
      'binary-search',
      'sliding-window',
      'trees',
      'tries',
      'heap',
      'backtracking',
      'graphs',
      'advanced-graphs',
      'dp-1d',
      'dp-2d',
      'greedy',
      'intervals',
      'math',
      'bit',
    ]);

    const counts = Object.fromEntries(
      NC_CATEGORIES.map((category) => [
        category.id,
        NC_PROBLEMS.filter((problem) => problem.category === category.id).length,
      ]),
    );
    expect(counts).toEqual({
      'arrays-hashing': 9,
      'two-pointers': 5,
      'sliding-window': 6,
      stack: 6,
      'binary-search': 7,
      'linked-list': 11,
      trees: 15,
      tries: 3,
      heap: 7,
      backtracking: 10,
      graphs: 13,
      'dp-1d': 12,
      intervals: 6,
      greedy: 8,
      'advanced-graphs': 6,
      math: 8,
      'dp-2d': 11,
      bit: 7,
    });
  });

  it('難易度の内訳が公式と一致する', () => {
    const count = (difficulty: string) =>
      NC_PROBLEMS.filter((problem) => problem.difficulty === difficulty).length;
    expect(count('Easy')).toBe(28);
    expect(count('Medium')).toBe(101);
    expect(count('Hard')).toBe(21);
  });

  it('教材への参照は実在する教材を指す', () => {
    NC_PROBLEMS.forEach((problem) => {
      if (!problem.lessonId) return;
      expect(LESSON_BY_ID[problem.lessonId], `${problem.id} → ${problem.lessonId}`).toBeTruthy();
    });
  });

  it('全カテゴリに日本語名がある', () => {
    expect(NC_PROBLEMS.every((problem) => NC_CATEGORY_MAP.has(problem.category))).toBe(true);
    expect(NC_CATEGORIES.every((category) => category.ja.length > 0)).toBe(true);
  });
});

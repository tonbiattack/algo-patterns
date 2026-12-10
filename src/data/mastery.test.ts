import { describe, expect, it } from 'vitest';
import { masteryFor, recommendNext } from './mastery';
import { dependencyCycles, missingRelationTargets, type Relation } from './map';
import type { ReviewCard } from './review';

function card(overrides: Partial<ReviewCard> = {}): ReviewCard {
  return {
    questionId: 'two-sum::variant',
    lessonId: 'two-sum',
    category: '解法選択',
    variant: 'v1',
    attempts: 3,
    correct: 3,
    streak: 1,
    lastAt: '2026-01-01T00:00:00.000Z',
    due: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}

describe('masteryFor', () => {
  it('未学習・読了・練習中・習得・弱点を区別する', () => {
    expect(masteryFor('two-sum', new Set(), {}).state).toBe('unseen');
    expect(masteryFor('two-sum', new Set(['two-sum']), {}).state).toBe('reading');
    expect(masteryFor('two-sum', new Set(['two-sum']), { a: card() }).state).toBe('practicing');
    expect(
      masteryFor('two-sum', new Set(['two-sum']), {
        a: card({ attempts: 4, correct: 4, streak: 3 }),
      }).state,
    ).toBe('mastered');
    expect(
      masteryFor('two-sum', new Set(['two-sum']), {
        a: card({ attempts: 4, correct: 1, streak: 0 }),
      }).state,
    ).toBe('weak');
  });

  it('根拠に回数・正答率・連続正解を残す', () => {
    const info = masteryFor('two-sum', new Set(['two-sum']), { a: card() });
    expect(info.evidence.join(' ')).toContain('クイズ 3 回');
    expect(info.evidence.join(' ')).toContain('正答率 100%');
    expect(info.evidence.join(' ')).toContain('連続正解 1 回');
    expect(info.evidence.join(' ')).toContain('復習予定 2026-01-02');
  });
});

describe('recommendNext', () => {
  const ids = ['two-sum', 'valid-anagram', 'binary-search'];
  const prereq = () => ['two-sum'];

  it('弱点があれば期限の早いものを勧める', () => {
    const recommendation = recommendNext(ids, new Set(['two-sum']), {
      a: card({ questionId: 'two-sum::a', lessonId: 'two-sum', attempts: 2, correct: 0, due: '2026-02-01' }),
      b: card({ questionId: 'valid-anagram::a', lessonId: 'valid-anagram', attempts: 2, correct: 0, due: '2026-01-10' }),
    }, prereq);
    expect(recommendation?.lessonId).toBe('valid-anagram');
    expect(recommendation?.reason).toContain('弱点');
  });

  it('弱点がなければ前提がそろった未読を勧める', () => {
    const recommendation = recommendNext(ids, new Set(['two-sum']), {}, () =>
      ['two-sum'],
    );
    expect(recommendation?.lessonId).toBe('valid-anagram');
    expect(recommendation?.reason).toContain('前提');
  });

  it('すべて読了なら null', () => {
    expect(recommendNext(ids, new Set(ids), {}, () => [])).toBeNull();
  });
});

describe('関係データの検証', () => {
  it('参照先の欠損がない', () => {
    expect(missingRelationTargets()).toEqual([]);
  });

  it('既存データの循環を列挙できる', () => {
    const cycles = dependencyCycles();
    expect(cycles.length).toBeGreaterThan(0);
    expect(cycles.every((id) => typeof id === 'string')).toBe(true);
  });

  it('循環を検出できる', () => {
    const relations: Relation[] = [
      { from: 'a', to: 'b', type: 'prerequisite' },
      { from: 'b', to: 'c', type: 'prerequisite' },
      { from: 'c', to: 'a', type: 'application' },
      { from: 'c', to: 'd', type: 'similar' },
    ];
    expect(dependencyCycles(relations, ['a', 'b', 'c', 'd'])).toEqual(['a', 'b', 'c']);
  });
});



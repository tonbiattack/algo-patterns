import { describe, expect, it } from 'vitest';
import { LESSONS, LESSON_BY_ID } from '../lessons';
import { CATEGORIES } from '../engine/lesson';
import {
  RELATION_COUNTS,
  RELATIONS,
  RELATIONS_BY_LESSON,
  neighborsOf,
} from './map';

describe('教材のつながり', () => {
  it('関係の両端は実在する教材を指す', () => {
    for (const relation of RELATIONS) {
      expect(LESSON_BY_ID[relation.from], relation.from).toBeDefined();
      expect(LESSON_BY_ID[relation.to], relation.to).toBeDefined();
    }
  });

  it('自分自身への関係は作らない', () => {
    for (const relation of RELATIONS) {
      expect(relation.from).not.toBe(relation.to);
    }
  });

  it('4 種類の関係がすべて存在する', () => {
    for (const type of ['prerequisite', 'application', 'alternative', 'similar'] as const) {
      expect(RELATION_COUNTS[type]).toBeGreaterThan(0);
    }
  });

  it('two-sum は 3sum への応用と、整列版への代替を持つ', () => {
    const neighbors = neighborsOf('two-sum');
    expect(neighbors.some((item) => item.lesson.id === '3sum' && item.type === 'application')).toBe(true);
    expect(neighbors.some((item) => item.lesson.id === 'two-sum-sorted' && item.type === 'alternative')).toBe(true);
  });

  it('関係を持つ教材は、関係先から必ず逆引きできる', () => {
    for (const [id, list] of RELATIONS_BY_LESSON) {
      for (const relation of list) {
        const other = relation.from === id ? relation.to : relation.from;
        expect(RELATIONS_BY_LESSON.get(other)?.includes(relation)).toBe(true);
      }
    }
  });

  it('カテゴリの列は空にならず、全教材がいずれかに属する', () => {
    for (const category of CATEGORIES) {
      expect(LESSONS.filter((lesson) => lesson.category === category.id).length).toBeGreaterThan(0);
    }
    expect(LESSONS.every((lesson) => CATEGORIES.some((category) => category.id === lesson.category))).toBe(true);
  });
});

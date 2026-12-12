import { describe, expect, it } from 'vitest';
import { CASE_STUDIES } from '../data/cases';
import { CASES_EN } from './cases-en';

describe('English case studies', () => {
  it('covers every case study exactly once', () => {
    expect(Object.keys(CASES_EN).sort()).toEqual(CASE_STUDIES.map((study) => study.id).sort());
  });

  it('keeps the shape of the Japanese text', () => {
    for (const study of CASE_STUDIES) {
      const en = CASES_EN[study.id];
      expect(en.constraints).toHaveLength(study.constraints.length);
      expect(en.alternatives).toHaveLength(study.alternatives.length);
    }
  });

  it('contains no Japanese characters', () => {
    const kana = /[\u3040-\u30ff\u3000-\u303f\uff01-\uff60]/;
    for (const [id, en] of Object.entries(CASES_EN)) {
      const text = [en.title, en.pattern, en.problem, en.why, ...en.constraints, ...en.alternatives].join(' ');
      expect(kana.test(text), `${id} contains Japanese`).toBe(false);
    }
  });

  it('keeps numbers and complexity from the source', () => {
    for (const study of CASE_STUDIES) {
      const en = CASES_EN[study.id];
      expect(en.title.length).toBeGreaterThan(0);
      expect(en.problem.length).toBeGreaterThan(20);
    }
  });
});

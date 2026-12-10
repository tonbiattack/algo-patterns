import { describe, expect, it } from 'vitest';
import { buildFillQuestions, equivalentForms } from './fill-quiz';

describe('fill quiz generator', () => {
  const questions = buildFillQuestions(42);

  it('makes at least 20 questions across categories and languages', () => {
    expect(questions.length).toBeGreaterThanOrEqual(20);
    expect(new Set(questions.map((q) => q.category)).size).toBe(6);
    expect(new Set(questions.map((q) => q.language)).size).toBe(3);
  });

  it('is deterministic for a seed', () => {
    expect(buildFillQuestions(42).map((q) => q.id)).toEqual(questions.map((q) => q.id));
    expect(buildFillQuestions(43).map((q) => q.id)).not.toEqual(questions.map((q) => q.id));
  });

  it('blanks a real line and offers four unique choices', () => {
    for (const question of questions) {
      const line = question.code.split('\n')[question.blankLine - 1];
      expect(line, question.id).toBeTruthy();
      expect(question.choices).toHaveLength(4);
      expect(new Set(question.choices).size).toBe(4);
      expect(question.choices).toContain(line.trim());
      expect(question.correct.length).toBeGreaterThan(0);
    }
  });

  it('accepts equivalent comparison forms', () => {
    expect(equivalentForms('a < b').sort()).toEqual(equivalentForms('b > a').sort());
    expect(equivalentForms('a <= b').sort()).toEqual(equivalentForms('b >= a').sort());
    expect(equivalentForms('x += 1')).toEqual(equivalentForms('x += 1'));
  });

  it('does not leak the answer through the prompt', () => {
    for (const question of questions) {
      for (const index of question.correct) {
        expect(question.prompt).not.toContain(question.choices[index]);
      }
    }
  });
});



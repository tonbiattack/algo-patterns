import { describe, expect, it } from 'vitest';
import { buildStepQuestions } from './step-quiz';
import { LESSONS } from '../lessons';

describe('step quiz generator', () => {
  const questions = buildStepQuestions(42);

  it('makes two questions for each of the six categories', () => {
    expect(questions).toHaveLength(12);
    const counts = new Map<string, number>();
    for (const question of questions) counts.set(question.category, (counts.get(question.category) ?? 0) + 1);
    expect([...counts.values()]).toEqual([2, 2, 2, 2, 2, 2]);
  });

  it('is deterministic for a seed and different across seeds', () => {
    expect(buildStepQuestions(42).map((q) => q.id)).toEqual(questions.map((q) => q.id));
    expect(buildStepQuestions(43).map((q) => q.id)).not.toEqual(questions.map((q) => q.id));
  });

  it('has four unique choices and a valid answer', () => {
    for (const question of questions) {
      expect(question.choices).toHaveLength(4);
      expect(new Set(question.choices).size).toBe(4);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(4);
    }
  });

  it('points at lessons that exist and steps that are in range', () => {
    for (const question of questions) {
      const lesson = LESSONS.find((item) => item.id === question.lessonId);
      expect(lesson, question.lessonId).toBeTruthy();
      const trace = lesson!.run(lesson!.presets[0]?.input ?? lesson!.defaultInput);
      expect(question.stepIndex).toBeGreaterThanOrEqual(0);
      expect(question.stepIndex).toBeLessThan(trace.steps.length);
    }
  });

  it('does not leak the answer in the prompt', () => {
    for (const question of questions) {
      const answer = question.choices[question.answer];
      if (question.kind === 'final-output' || question.kind === 'step-count') {
        expect(question.prompt).not.toContain(answer);
      }
    }
  });

  it('covers more than one question kind', () => {
    expect(new Set(questions.map((q) => q.kind)).size).toBeGreaterThanOrEqual(3);
  });
});


import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons';
import { PATTERN_EN, patternText } from './patterns';

const used = [...new Set(LESSONS.map((lesson) => lesson.pattern))];

describe('pattern translation', () => {
  it('has an English label for every pattern a lesson uses', () => {
    expect(used.filter((pattern) => !PATTERN_EN[pattern])).toEqual([]);
  });

  it('has no Japanese characters in the English labels', () => {
    expect(used.map((pattern) => PATTERN_EN[pattern]).filter((label) => /[\u3040-\u30ff]/.test(label))).toEqual([]);
  });

  it('falls back to the Japanese label for unknown patterns', () => {
    expect(patternText('未知の型', true)).toBe('未知の型');
    expect(patternText('XOR', false)).toBe('XOR');
    expect(patternText('XOR', true)).toBe('XOR');
  });
});

import { describe, expect, it } from 'vitest';
import { COUNTEREXAMPLE_PATTERNS } from './counterexample';

describe('counterexample patterns', () => {
  it('has ten patterns', () => {
    expect(COUNTEREXAMPLE_PATTERNS.length).toBeGreaterThanOrEqual(10);
  });

  it('each pattern parses its default input', () => {
    for (const pattern of COUNTEREXAMPLE_PATTERNS) {
      expect(pattern.run(pattern.defaultInput), pattern.id).not.toBeNull();
    }
  });

  it('breaking samples really diverge and safe samples agree', () => {
    for (const pattern of COUNTEREXAMPLE_PATTERNS) {
      for (const sample of pattern.samples) {
        const result = pattern.run(sample.input);
        expect(result, `${pattern.id} ${sample.input}`).not.toBeNull();
        if (sample.breaks) {
          expect(result!.naive, `${pattern.id} ${sample.input}`).not.toBe(result!.correct);
        } else {
          expect(result!.naive, `${pattern.id} ${sample.input}`).toBe(result!.correct);
        }
      }
    }
  });

  it('rejects malformed input', () => {
    expect(COUNTEREXAMPLE_PATTERNS[0].run('1,2|x')).toBeNull();
    expect(COUNTEREXAMPLE_PATTERNS[1].run('a,b')).toBeNull();
  });
});

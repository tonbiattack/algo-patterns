import { describe, expect, it } from "vitest";
import { BUG_CHALLENGES, STEP_LIMIT, runGuarded } from "./bugs";

describe("bughunt challenge data", () => {
  it("has at least 8 distinct challenges", () => {
    expect(BUG_CHALLENGES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(BUG_CHALLENGES.map((challenge) => challenge.id)).size).toBe(BUG_CHALLENGES.length);
  });

  it("keeps the listed fix line inside the code and offers exactly one correct fix", () => {
    for (const challenge of BUG_CHALLENGES) {
      const lines = challenge.code.split("\n");
      expect(challenge.buggyLine).toBeGreaterThan(0);
      expect(challenge.buggyLine).toBeLessThanOrEqual(lines.length);
      expect(challenge.fixes.filter((fix) => fix.correct)).toHaveLength(1);
      expect(challenge.fixes.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("every broken version fails on the failing input", () => {
    for (const challenge of BUG_CHALLENGES) {
      const result = runGuarded(challenge.broken, challenge.failingInput);
      const failed = !result.ok || result.output !== challenge.expected;
      expect(failed, challenge.id).toBe(true);
    }
  });

  it("every fixed version returns the expected answer", () => {
    for (const challenge of BUG_CHALLENGES) {
      const result = runGuarded(challenge.fixed, challenge.failingInput);
      if (!result.ok || result.output !== challenge.expected) console.log('MISMATCH', challenge.id, result.message || result.output, 'expected', challenge.expected);
      expect(result.ok && result.output, challenge.id).toBe(challenge.expected);
    }
  });

  it("stops an infinite loop at the step limit", () => {
    const loop = BUG_CHALLENGES.find((challenge) => challenge.id === "lower-bound");
    expect(loop).toBeTruthy();
    const result = runGuarded(loop!.broken, loop!.failingInput);
    expect(result.error).toBe("step-limit");
    expect(STEP_LIMIT).toBeGreaterThan(1000);
  });
});


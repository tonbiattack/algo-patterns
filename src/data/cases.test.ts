import { describe, expect, it } from "vitest";
import { CASE_STUDIES } from "../data/cases";
import { LESSONS } from "../lessons";

describe("実務事例", () => {
  it("15 種類以上のパターンがあり、主要な型を備える", () => {
    expect(CASE_STUDIES.length).toBeGreaterThanOrEqual(15);
    expect(new Set(CASE_STUDIES.map((item) => item.id)).size).toBe(
      CASE_STUDIES.length,
    );
    expect(
      new Set(CASE_STUDIES.map((item) => item.pattern)).size,
    ).toBeGreaterThanOrEqual(12);
    for (const item of CASE_STUDIES) {
      expect(item.problem.length).toBeGreaterThan(30);
      expect(item.constraints.length).toBeGreaterThanOrEqual(2);
      expect(item.alternatives.length).toBeGreaterThanOrEqual(2);
      expect(item.complexity.length).toBeGreaterThan(0);
      expect(item.code).toContain("function");
    }
  });

  it("実在の採用例にはリンクがあり、架空の例とは区別されている", () => {
    const documented = CASE_STUDIES.filter(
      (item) => item.evidence.kind === "documented",
    );
    const fictional = CASE_STUDIES.filter(
      (item) => item.evidence.kind === "fictional",
    );
    expect(documented.length).toBeGreaterThanOrEqual(6);
    expect(fictional.length).toBeGreaterThanOrEqual(4);
    for (const item of documented) {
      expect(item.evidence.url).toMatch(/^https:\/\//);
    }
    for (const item of fictional) {
      expect(item.evidence.url).toBeUndefined();
    }
  });

  it("紹介したコードが入力に対して動く", () => {
    for (const item of CASE_STUDIES) {
      expect(item.examples.length).toBeGreaterThan(0);
      const name = /function (\w+)/.exec(item.code)?.[1];
      expect(name, item.id).toBeTruthy();
      // eslint-disable-next-line no-new-func
      const displayed = new Function(
        `${item.code}\nreturn ${name};`,
      )() as (input: string) => string;
      for (const example of item.examples) {
        expect(item.run(example.input), `${item.id} run ${example.input}`).toBe(
          example.expected,
        );
        expect(
          displayed(example.input),
          `${item.id} code ${example.input}`,
        ).toBe(example.expected);
      }
    }
  });

  it("関連教材の ID は実在する", () => {
    const known = new Set(LESSONS.map((lesson) => lesson.id));
    for (const item of CASE_STUDIES) {
      for (const lessonId of item.lessonIds) {
        expect(known.has(lessonId), `${item.id} -> ${lessonId}`).toBe(true);
      }
    }
  });
});

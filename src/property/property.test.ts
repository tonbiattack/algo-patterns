import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { LESSONS } from '../lessons';
import { DEFAULT_SEED, formatFailure, parseRepro, runSpec } from './harness';
import { mapToText } from './helpers';
import { PROPERTY_EXEMPTIONS, PROPERTY_SPECS } from './specs';
import type { PropertySpec } from './types';

const env =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const only = (env.PROPERTY_ONLY ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const repro = parseRepro(env.PROPERTY_REPRO);
const seed = repro?.seed ?? (env.PROPERTY_SEED ? Number(env.PROPERTY_SEED) : DEFAULT_SEED);
const numRuns = repro ? 1 : env.PROPERTY_RUNS ? Number(env.PROPERTY_RUNS) : 15;
const specs = only.length > 0 ? PROPERTY_SPECS.filter((spec) => only.includes(spec.id)) : PROPERTY_SPECS;

describe('プロパティ検証の仕組み', () => {
  it('失敗した入力を最小まで縮小する', () => {
    const shrinking: PropertySpec = {
      id: 'two-sum',
      property: '合成: 5 個以上の数値で失敗',
      raw: mapToText(fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 0, maxLength: 12 }), (nums) => nums.join(',')),
      parseArgs: (raw) =>
        raw
          .split(',')
          .filter(Boolean)
          .map(Number),
      parseOutput: (output) => output,
      run: (raw) => ({ output: raw }),
      check: ({ args }) => {
        if ((args as number[]).length >= 5) throw new Error('5 個以上の数値');
      },
    };
    const result = runSpec(shrinking, { seed: 1, numRuns: 200 });
    expect(result.failed).toBe(true);
    expect(result.failure?.raw.split(',').length).toBe(5);
    expect(result.failure?.path).toBeTruthy();
  });

  it('シードとパスで同じ反例を再現できる', () => {
    const replayable: PropertySpec = {
      id: 'two-sum',
      property: '合成: 5 個以上の数値で失敗',
      raw: mapToText(fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 0, maxLength: 12 }), (nums) => nums.join(',')),
      parseArgs: (raw) => raw.split(',').filter(Boolean).map(Number),
      parseOutput: (output) => output,
      run: (raw) => ({ output: raw }),
      check: ({ args }) => {
        if ((args as number[]).length >= 5) throw new Error('5 個以上の数値');
      },
    };
    const result = runSpec(replayable, { seed: 7, numRuns: 50 });
    expect(result.failed).toBe(true);
    const replayed = runSpec(replayable, {
      seed: result.failure!.seed,
      path: result.failure!.path,
      numRuns: 1,
    });
    expect(replayed.failed).toBe(true);
    expect(replayed.failure?.raw).toBe(result.failure?.raw);
  });

  it('壊した出力を検出し、教材 id を含む失敗メッセージを返す', () => {
    const spec = PROPERTY_SPECS.find((item) => item.id === 'two-sum');
    expect(spec).toBeDefined();
    const broken: PropertySpec = { ...spec!, run: () => ({ output: '[0, 0]' }) };
    const result = runSpec(broken, { seed: 3, numRuns: 30 });
    expect(result.failed).toBe(true);
    const message = formatFailure(result.failure!);
    expect(message).toContain('two-sum');
    expect(message).toContain('PROPERTY_REPRO=');
  });
});

describe('プロパティ定義の網羅', () => {
  it('全教材にプロパティまたは免除理由がある', () => {
    const lessonIds = new Set(LESSONS.map((lesson) => lesson.id));
    const specIds = PROPERTY_SPECS.map((spec) => spec.id);
    expect(new Set(specIds).size).toBe(specIds.length);
    for (const id of specIds) expect(lessonIds.has(id), `未知の教材 ${id}`).toBe(true);
    for (const id of Object.keys(PROPERTY_EXEMPTIONS)) {
      expect(lessonIds.has(id), `免除の未知の教材 ${id}`).toBe(true);
      expect(specIds.includes(id), `${id} はプロパティと免除の両方`).toBe(false);
    }
    const covered = new Set([...specIds, ...Object.keys(PROPERTY_EXEMPTIONS)]);
    const missing = [...lessonIds].filter((id) => !covered.has(id));
    expect(missing, `未定義: ${missing.join(', ')}`).toEqual([]);
    for (const spec of PROPERTY_SPECS) {
      expect(spec.property.trim().length, `${spec.id} の property が空`).toBeGreaterThan(5);
    }
    for (const [id, exemption] of Object.entries(PROPERTY_EXEMPTIONS)) {
      expect(exemption.reason.trim().length, `${id} の reason が空`).toBeGreaterThan(10);
      expect(exemption.alternative.trim().length, `${id} の alternative が空`).toBeGreaterThan(5);
    }
  });
});

const knownIds = new Set(PROPERTY_SPECS.map((spec) => spec.id));
const unknown = only.filter((id) => !knownIds.has(id));
if (unknown.length > 0) {
  describe('PROPERTY_ONLY', () => {
    it('指定された教材 id がすべて存在する', () => {
      expect(unknown, `知らない教材 id: ${unknown.join(', ')}`).toEqual([]);
    });
  });
}

describe('プロパティ検証', () => {
  for (const spec of specs) {
    it(`${spec.id} — ${spec.property}`, () => {
      const result = runSpec(spec, { seed, numRuns, path: repro?.path });
      if (result.failed && result.failure) throw new Error(formatFailure(result.failure));
      expect(result.runs).toBeGreaterThan(0);
    }, 30_000);
  }
});





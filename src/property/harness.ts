import fc from 'fast-check';
import { getLesson } from '../lessons';
import { getAdapter } from './adapters';
import type { PropertySpec, VerifyInput } from './types';

export interface RunOptions {
  seed: number;
  numRuns: number;
  /** fast-check の再現経路（"0:1:2" 形式）。seed と一緒に渡す。 */
  path?: string;
}

export interface PropertyFailure {
  id: string;
  seed: number;
  path: string;
  raw: string;
  args: unknown[];
  actual: unknown;
  detail: string;
}

export interface SpecResult {
  id: string;
  failed: boolean;
  runs: number;
  seed: number;
  shrinks: number;
  failure?: PropertyFailure;
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** 1 つの入力に対して、教材の実行結果と独立した期待値を用意し、check を呼ぶ。 */
function evaluate(spec: PropertySpec, raw: string): VerifyInput {
  const lesson = getLesson(spec.id);
  if (!lesson) throw new Error(`教材が見つかりません: ${spec.id}`);
  const adapter = getAdapter(spec.id);
  const run = spec.run ?? ((value: string) => lesson.run(value));
  let output: string;
  try {
    output = run(raw).output;
  } catch (error) {
    throw new Error(`教材の実行が例外を投げました: ${messageOf(error)} (raw=${JSON.stringify(raw)})`);
  }
  let args: unknown[];
  try {
    args = spec.parseArgs ? spec.parseArgs(raw) : adapter?.args ? adapter.args(raw) : [];
  } catch (error) {
    throw new Error(`入力の解釈に失敗しました: ${messageOf(error)} (raw=${JSON.stringify(raw)})`);
  }
  let actual: unknown;
  try {
    actual = spec.parseOutput
      ? spec.parseOutput(output, raw)
      : adapter?.expect
        ? adapter.expect(output)
        : output;
  } catch (error) {
    throw new Error(`出力の解釈に失敗しました: ${messageOf(error)} (output=${JSON.stringify(output)})`);
  }
  return { raw, args, actual, output };
}

export function runSpec(spec: PropertySpec, options: RunOptions): SpecResult {
  const property = fc.property(spec.raw, (raw) => {
    const input = evaluate(spec, raw);
    spec.check(input);
  });
  const details = fc.check(property, {
    seed: options.seed,
    numRuns: options.numRuns,
    ...(options.path ? { path: options.path } : {}),
  });
  if (!details.failed) {
    return { id: spec.id, failed: false, runs: details.numRuns, seed: details.seed, shrinks: details.numShrinks };
  }
  const raw = details.counterexample?.[0] ?? '';
  let input: VerifyInput = { raw, args: [], actual: undefined, output: '' };
  let detail = messageOf(details.errorInstance);
  try {
    const evaluated = evaluate(spec, raw);
    input = evaluated;
    try {
      spec.check(evaluated);
    } catch (error) {
      detail = messageOf(error);
    }
  } catch (error) {
    detail = messageOf(error);
  }
  return {
    id: spec.id,
    failed: true,
    runs: details.numRuns,
    seed: details.seed,
    shrinks: details.numShrinks,
    failure: {
      id: spec.id,
      seed: details.seed,
      path: details.counterexamplePath ?? '',
      raw: input.raw,
      args: input.args,
      actual: input.actual,
      detail,
    },
  };
}

export function formatFailure(failure: PropertyFailure): string {
  return [
    `プロパティ検証に失敗しました: ${failure.id}`,
    `再現: PROPERTY_ONLY=${failure.id} PROPERTY_REPRO="${failure.seed}:${failure.path}" npm test`,
    `seed=${failure.seed} path=${failure.path}`,
    `入力: ${failure.raw}`,
    `引数: ${JSON.stringify(failure.args)}`,
    `実際の値: ${JSON.stringify(failure.actual)}`,
    `詳細: ${failure.detail}`,
  ].join('\n');
}

export function assertSpecPasses(spec: PropertySpec, options: RunOptions): SpecResult {
  const result = runSpec(spec, options);
  if (result.failed && result.failure) {
    throw new Error(formatFailure(result.failure));
  }
  return result;
}

export function parseRepro(value: string | undefined): { seed: number; path: string } | undefined {
  if (!value) return undefined;
  const [seedText, ...rest] = value.split(':');
  const seed = Number(seedText);
  if (!Number.isFinite(seed) || rest.length === 0) return undefined;
  return { seed, path: rest.join(':') };
}

export const DEFAULT_SEED = 20261215;


import type { Arbitrary } from 'fast-check';

/** 実行照合用アダプタ（scripts/exec-adapters/*.mjs）のうち、プロパティ検証で使う面。 */
export interface ExecAdapter {
  kind?: 'ops' | 'mutate' | 'custom';
  fn?: string;
  args?: (raw: string, lang?: string) => unknown[];
  expect?: (output: string) => unknown;
  normalize?: (value: unknown) => unknown;
  ops?: (raw: string) => unknown[];
  setup?: (raw: string) => unknown[];
  returns?: string[];
  languages?: string[];
  cases?: unknown[];
  run?: (...args: unknown[]) => unknown;
}

/** 1 回のプロパティ検査に渡される材料。 */
export interface VerifyInput {
  /** 教材へ渡した生の入力文字列（教材のプリセットと同じ書式）。 */
  raw: string;
  /** アダプタ（または parseArgs）が解釈した入力引数。 */
  args: unknown[];
  /** 教材の表示出力をアダプタ（または parseOutput）が解釈した結果。 */
  actual: unknown;
  /** 教材のトレースの output 文字列そのもの。 */
  output: string;
}

/**
 * 教材 1 件ぶんのプロパティ定義。
 *
 * - `raw` は教材の入力契約を満たす文字列の生成器。
 * - 検証は `check` の中で独立した参照実装・不変条件と突き合わせ、違反時は Error を投げる。
 * - `actual` は既定で実行照合アダプタの `expect(output)` の結果を使う。
 *   ops / custom 等で `expect` が無い教材は `parseOutput` を用意する。
 * - 期待値の生成に教材自身の `run` を使ってはならない（自己参照になるため）。
 */
export interface PropertySpec {
  id: string;
  raw: Arbitrary<string>;
  /** 何を確かめているか（棚卸し表・ドキュメントに載る 1 行）。 */
  property: string;
  check: (input: VerifyInput) => void;
  parseArgs?: (raw: string) => unknown[];
  parseOutput?: (output: string, raw: string) => unknown;
  /** バグ混入テスト用に実行関数を差し替える。通常は未指定（教材の run を使う）。 */
  run?: (raw: string) => { output: string };
}

/** プロパティ検証を免除する教材と、その理由・代替検証。 */
export interface PropertyExemption {
  reason: string;
  alternative: string;
}

import fc from 'fast-check';

function stable(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (typeof value === 'number') return String(value);
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stable(record[key])}`).join(',')}}`;
}

/** 順序を持つ値の比較（オブジェクトはキー順に依存しない）。 */
export function canonical(value: unknown): string {
  return stable(value);
}

export function deepEqual(actual: unknown, expected: unknown): boolean {
  return canonical(actual) === canonical(expected);
}

export function assertEqual(actual: unknown, expected: unknown, label = ''): void {
  if (!deepEqual(actual, expected)) {
    throw new Error(`${label ? `${label}: ` : ''}expected=${canonical(expected)} actual=${canonical(actual)}`);
  }
}

export function assertTrue(condition: unknown, message: string): void {
  if (!condition) throw new Error(message);
}

/** 配列の並びを無視して比較する（部分集合・順列・グループなど）。 */
export function assertUnorderedEqual(actual: unknown, expected: unknown, label = ''): void {
  if (!Array.isArray(actual) || !Array.isArray(expected)) {
    assertEqual(actual, expected, label);
    return;
  }
  const a = actual.map(canonical).sort();
  const b = expected.map(canonical).sort();
  if (a.length !== b.length || a.some((value, index) => value !== b[index])) {
    throw new Error(`${label ? `${label}: ` : ''}expected(unordered)=${canonical(expected)} actual=${canonical(actual)}`);
  }
}

/** 配列の要素が同じ多重集合か（空配列・重複を含む）。 */
export function assertMultisetEqual(actual: unknown, expected: unknown, label = ''): void {
  assertUnorderedEqual(actual, expected, label);
}

export function parseNumberList(text: string): number[] {
  return text
    .split(/[\s,]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map(Number);
}

/** 昇順の数値配列を返す（入力を変更しない）。 */
export function sortedNumbers(nums: readonly number[]): number[] {
  return [...nums].sort((a, b) => a - b);
}

/**
 * 構造化した生成器を入力文字列へ変換する。
 *
 * 注意: fast-check の `.map()` で作った Arbitrary は縮小（shrinking）を持たない。
 * 「失敗入力を最小まで縮小する」要件を満たすため、文字列化は chain + constant で行う。
 */
export function mapToText<T>(arb: fc.Arbitrary<T>, toText: (value: T) => string): fc.Arbitrary<string> {
  return arb.chain((value) => fc.constant(toText(value)));
}

export function commaInts(arb: fc.Arbitrary<number[]>): fc.Arbitrary<string> {
  return mapToText(arb, (nums) => nums.join(','));
}

export function spaceInts(arb: fc.Arbitrary<number[]>): fc.Arbitrary<string> {
  return mapToText(arb, (nums) => nums.join(' '));
}

export function linesOf(arb: fc.Arbitrary<string[]>): fc.Arbitrary<string> {
  return mapToText(arb, (lines) => lines.join('\n'));
}

/** 指定の文字だけを使う文字列。 */
export function letters(alphabet = 'abcd', maxLength = 8): fc.Arbitrary<string> {
  return fc.string({ unit: fc.constantFrom(...alphabet.split('')), maxLength });
}

/** 区切り文字でつなぐ（数値は文字列化）。 */
export function joinWith(sep: string, parts: fc.Arbitrary<string | number>[]): fc.Arbitrary<string> {
  const tuple = fc.tuple(...(parts as [fc.Arbitrary<string | number>, ...fc.Arbitrary<string | number>[]]));
  return mapToText(tuple, (values) => values.map((value) => String(value)).join(sep));
}

/** 小さな整数配列（空・重複・負数を含みうる）。 */
export function smallInts(maxLength = 8, min = -10, max = 10): fc.Arbitrary<number[]> {
  return fc.array(fc.integer({ min, max }), { maxLength });
}

/** 昇順の相異なる整数配列（二分探索など順序済み入力向け）。 */
export function sortedUniqueInts(minLength = 0, maxLength = 8, min = -20, max = 20): fc.Arbitrary<number[]> {
  return fc
    .uniqueArray(fc.integer({ min, max }), { minLength, maxLength })
    .chain((nums) => fc.constant([...nums].sort((a, b) => a - b)));
}

/** グラフの辺リストを "0-1,1-2" 形式にする。 */
export function edgeText(edges: fc.Arbitrary<Array<[number, number]>>): fc.Arbitrary<string> {
  return mapToText(edges, (list) => list.map(([from, to]) => `${from}-${to}`).join(','));
}

/** グラフの重み付き辺リストを "0-1:4,1-2:2" 形式にする。 */
export function weightedEdgeText(edges: fc.Arbitrary<Array<[number, number, number]>>): fc.Arbitrary<string> {
  return mapToText(edges, (list) => list.map(([from, to, weight]) => `${from}-${to}:${weight}`).join(','));
}

import fc from 'fast-check';
import type { PropertySpec } from '../types';
import {
  assertEqual,
  assertTrue,
  assertUnorderedEqual,
  mapToText,
  parseNumberList,
} from '../helpers';

/** 1〜4 の重複なし整数列（1〜4 個）。教材の入力契約を満たす。 */
function distinctOneToFour(minLength = 1, maxLength = 4): fc.Arbitrary<number[]> {
  return fc.uniqueArray(fc.integer({ min: 1, max: 4 }), { minLength, maxLength });
}

/** 1〜10 の重複なし整数列（昇順）。combination-sum の候補。 */
function sortedDistinctCandidates(): fc.Arbitrary<number[]> {
  return fc
    .uniqueArray(fc.integer({ min: 1, max: 10 }), { minLength: 1, maxLength: 4 })
    .chain((list) => fc.constant([...list].sort((a, b) => a - b)));
}

/** 与えられた数列のすべての部分集合を、元の順序を保って列挙する（独立参照）。 */
function allSubsets(nums: readonly number[]): number[][] {
  const result: number[][] = [];
  const n = nums.length;
  for (let mask = 0; mask < 1 << n; mask += 1) {
    const subset: number[] = [];
    for (let i = 0; i < n; i += 1) {
      if (mask & (1 << i)) subset.push(nums[i]);
    }
    result.push(subset);
  }
  return result;
}

/** 順列を再帰で列挙する（独立参照）。 */
function allPermutations(nums: readonly number[]): number[][] {
  if (nums.length === 0) return [[]];
  const result: number[][] = [];
  nums.forEach((value, index) => {
    const rest = [...nums.slice(0, index), ...nums.slice(index + 1)];
    for (const tail of allPermutations(rest)) {
      result.push([value, ...tail]);
    }
  });
  return result;
}

/** 1..n から k 個を選ぶ組合せを昇順のまま列挙する（独立参照）。 */
function allCombinations(n: number, k: number): number[][] {
  const result: number[][] = [];
  const current: number[] = [];
  const walk = (start: number): void => {
    if (current.length === k) {
      result.push([...current]);
      return;
    }
    for (let value = start; value <= n; value += 1) {
      current.push(value);
      walk(value + 1);
      current.pop();
    }
  };
  walk(1);
  return result;
}

/** 候補を繰り返し使って合計が target になる組合せを列挙する（独立参照）。 */
function allCombinationSums(candidates: readonly number[], target: number): number[][] {
  const result: number[][] = [];
  const current: number[] = [];
  const walk = (start: number, remaining: number): void => {
    if (remaining === 0) {
      result.push([...current]);
      return;
    }
    for (let i = start; i < candidates.length; i += 1) {
      const value = candidates[i];
      if (value > remaining) break;
      current.push(value);
      walk(i, remaining - value);
      current.pop();
    }
  };
  walk(0, target);
  return result;
}

/** 階段の上り方の数（独立参照: 漸化式を直接書く）。 */
function climbWays(n: number): number {
  let a = 1;
  let b = 1;
  for (let step = 0; step < n; step += 1) {
    const next = a + b;
    a = b;
    b = next;
  }
  return a;
}

/** 0-1 ナップサックの最大価値（独立参照: 全部分集合を素朴に試す）。 */
function knapsackBrute(weights: readonly number[], values: readonly number[], capacity: number): number {
  let best = 0;
  for (let mask = 0; mask < 1 << weights.length; mask += 1) {
    let weight = 0;
    let value = 0;
    for (let i = 0; i < weights.length; i += 1) {
      if (mask & (1 << i)) {
        weight += weights[i];
        value += values[i];
      }
    }
    if (weight <= capacity && value > best) best = value;
  }
  return best;
}

/** 最長共通部分列の長さ（独立参照: 素朴な 2 次元 DP）。 */
function lcsLength(a: string, b: string): number {
  const table: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      table[i][j] =
        a[i - 1] === b[j - 1]
          ? table[i - 1][j - 1] + 1
          : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  return table[a.length][b.length];
}

export const dpBacktrackingA: PropertySpec[] = [
  {
    id: 'subsets',
    property: '部分集合の個数は 2^n、重複なし、各要素は入力の部分集合',
    raw: mapToText(distinctOneToFour(), (nums) => nums.join(', ')),
    check: ({ raw, actual }) => {
      const nums = parseNumberList(raw);
      const expected = allSubsets(nums);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const lists = actual as number[][];
      assertEqual(lists.length, 1 << nums.length, '個数');
      const seen = new Set<string>();
      for (const subset of lists) {
        seen.add(JSON.stringify(subset));
        for (const value of subset) {
          assertTrue(nums.includes(value), `元の数列にない値 ${value}`);
        }
        for (let i = 1; i < subset.length; i += 1) {
          assertTrue(
            nums.indexOf(subset[i - 1]) < nums.indexOf(subset[i]),
            `要素の順序が入力順でない: ${JSON.stringify(subset)}`,
          );
        }
      }
      assertEqual(seen.size, lists.length, '重複');
      assertUnorderedEqual(lists, expected, '部分集合');
    },
  },
  {
    id: 'permutations',
    property: '順列の個数は n!、各順列は入力の並べ替え、重複なし',
    raw: mapToText(distinctOneToFour(), (nums) => nums.join(', ')),
    check: ({ raw, actual }) => {
      const nums = parseNumberList(raw);
      const expected = allPermutations(nums);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const lists = actual as number[][];
      assertEqual(lists.length, expected.length, '個数');
      for (const perm of lists) {
        assertEqual([...perm].sort((a, b) => a - b), [...nums].sort((a, b) => a - b), '並べ替え');
      }
      assertUnorderedEqual(lists, expected, '順列');
    },
  },
  {
    id: 'combinations',
    property: '1..n から k 個を選ぶ組合せを重複なくすべて列挙',
    raw: mapToText(
      fc
        .tuple(fc.integer({ min: 1, max: 5 }), fc.integer({ min: 1, max: 5 }))
        .filter(([n, k]) => k <= n),
      ([n, k]) => `${n} | ${k}`,
    ),
    check: ({ raw, actual }) => {
      const [nText, kText] = raw.split('|');
      const n = Number(nText.trim());
      const k = Number(kText.trim());
      const expected = allCombinations(n, k);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const lists = actual as number[][];
      assertEqual(lists.length, expected.length, '個数');
      for (const combo of lists) {
        assertEqual(combo.length, k, '長さ');
        for (let i = 1; i < combo.length; i += 1) {
          assertTrue(combo[i - 1] < combo[i], `昇順でない: ${JSON.stringify(combo)}`);
        }
        assertTrue(combo.every((v) => Number.isInteger(v) && v >= 1 && v <= n), '範囲外');
      }
      assertUnorderedEqual(lists, expected, '組合せ');
    },
  },
  {
    id: 'combination-sum',
    property: '重複なしの組合せで合計が目標値、重複なくすべて列挙',
    raw: mapToText(
      fc.tuple(sortedDistinctCandidates(), fc.integer({ min: 1, max: 10 })),
      ([candidates, target]) => `${candidates.join(', ')} | ${target}`,
    ),
    check: ({ raw, actual }) => {
      const [listText, targetText] = raw.split('|');
      const candidates = parseNumberList(listText);
      const target = Number(targetText.trim());
      const expected = allCombinationSums(candidates, target);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const lists = actual as number[][];
      assertEqual(lists.length, expected.length, '個数');
      const seen = new Set<string>();
      for (const combo of lists) {
        assertEqual(
          combo.reduce((sum, v) => sum + v, 0),
          target,
          '合計',
        );
        for (let i = 1; i < combo.length; i += 1) {
          assertTrue(combo[i - 1] <= combo[i], `非減少でない: ${JSON.stringify(combo)}`);
        }
        assertTrue(combo.every((v) => candidates.includes(v)), '候補以外の値');
        seen.add(JSON.stringify(combo));
      }
      assertEqual(seen.size, lists.length, '重複');
      assertUnorderedEqual(lists, expected, '組合せ');
    },
  },
  {
    id: 'climb-stairs',
    property: '上り方の数はフィボナッチ漸化式と一致',
    raw: mapToText(fc.integer({ min: 1, max: 15 }), (n) => String(n)),
    check: ({ raw, actual }) => {
      const n = Number(raw.trim());
      assertEqual(actual, climbWays(n), '上り方の数');
    },
  },
  {
    id: 'knapsack',
    property: '全部分集合の総当たりと最大価値が一致',
    raw: mapToText(
      fc.array(fc.integer({ min: 1, max: 6 }), { minLength: 1, maxLength: 5 }).chain((weights) =>
        fc.tuple(
          fc.constant(weights),
          fc.array(fc.integer({ min: 1, max: 5 }), { minLength: weights.length, maxLength: weights.length }),
          fc.integer({ min: 1, max: 20 }),
        ),
      ),
      ([weights, values, capacity]) =>
        `${weights.join(', ')} | ${values.join(', ')} | ${capacity}`,
    ),
    check: ({ raw, actual }) => {
      const [wText, vText, cText] = raw.split('|');
      const weights = parseNumberList(wText);
      const values = parseNumberList(vText);
      const capacity = Number(cText.trim());
      assertEqual(actual, knapsackBrute(weights, values, capacity), '最大価値');
    },
  },
  {
    id: 'lcs',
    property: 'LCS の長さは 2 次元 DP と一致、0〜最小長の範囲',
    raw: mapToText(
      fc.tuple(
        fc.string({ unit: fc.constantFrom('A', 'B', 'C', 'D'), minLength: 1, maxLength: 8 }),
        fc.string({ unit: fc.constantFrom('A', 'B', 'C', 'D'), minLength: 1, maxLength: 8 }),
      ),
      ([a, b]) => `${a} | ${b}`,
    ),
    check: ({ raw, actual }) => {
      const [aText, bText] = raw.split('|');
      const a = aText.trim().toUpperCase();
      const b = bText.trim().toUpperCase();
      const expected = lcsLength(a, b);
      assertEqual(actual, expected, 'LCS 長');
      assertTrue(expected >= 0 && expected <= Math.min(a.length, b.length), '範囲');
    },
  },
];

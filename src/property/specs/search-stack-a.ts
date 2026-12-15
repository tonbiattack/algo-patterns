import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, parseNumberList, sortedNumbers } from '../helpers';

/** "配列 | 目標値" 形式の共通検査（target があればその値を持つ添字、無ければ -1）。 */
function checkSearchIndex(actual: unknown, args: unknown[]): void {
  const [nums, target] = args as [number[], number];
  assertTrue(typeof actual === 'number' && Number.isInteger(actual), `整数の添字でない: ${String(actual)}`);
  const index = actual as number;
  if (!nums.includes(target)) {
    assertTrue(index === -1, `存在しない target=${target} に対して ${index} を返した`);
    return;
  }
  assertTrue(index >= 0 && index < nums.length, `添字が範囲外: ${index} (length=${nums.length})`);
  assertTrue(nums[index] === target, `nums[${index}]=${nums[index]} が target=${target} と一致しない`);
}

/** 連続 k 部分に分けたときの「部分和の最大値」の最小値（正整数前提・全列挙の参照実装）。 */
function minimizeMaxPartSum(nums: number[], k: number): number {
  const n = nums.length;
  let best = Number.POSITIVE_INFINITY;
  const walk = (start: number, partsLeft: number, maxSoFar: number): void => {
    if (partsLeft === 1) {
      let sum = 0;
      for (let i = start; i < n; i += 1) sum += nums[i];
      best = Math.min(best, Math.max(maxSoFar, sum));
      return;
    }
    for (let end = start + 1; end <= n - partsLeft + 1; end += 1) {
      let sum = 0;
      for (let i = start; i < end; i += 1) sum += nums[i];
      walk(end, partsLeft - 1, Math.max(maxSoFar, sum));
    }
  };
  walk(0, k, 0);
  return best;
}

/** 右側で最初に現れるより大きい値（無ければ -1）。 */
function nextGreaterRef(nums: number[]): number[] {
  return nums.map((value, i) => {
    for (let j = i + 1; j < nums.length; j += 1) {
      if (nums[j] > value) return nums[j];
    }
    return -1;
  });
}

/** ヒストグラムの最大長方形（全区間の最小高さ × 幅）。 */
function largestRectangleRef(heights: number[]): number {
  let best = 0;
  for (let left = 0; left < heights.length; left += 1) {
    let minHeight = heights[left];
    for (let right = left; right < heights.length; right += 1) {
      minHeight = Math.min(minHeight, heights[right]);
      best = Math.max(best, minHeight * (right - left + 1));
    }
  }
  return best;
}

export const searchStackA: PropertySpec[] = [
  {
    id: 'binary-search-bound',
    property: 'target が見つかればその値を持つ添字、無ければ -1 を返す',
    raw: mapToText(
      fc.tuple(
        fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 }),
        fc.integer({ min: -25, max: 25 }),
      ),
      ([nums, target]) => `${sortedNumbers(nums).join(', ')} | ${target}`,
    ),
    check: ({ actual, args }) => checkSearchIndex(actual, args),
  },
  {
    id: 'search-rotated',
    property: '回転した配列でも target の添字、無ければ -1 を返す',
    raw: mapToText(
      fc.tuple(
        fc.uniqueArray(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 }),
        fc.nat({ max: 30 }),
        fc.integer({ min: -25, max: 25 }),
      ),
      ([nums, offset, target]) => {
        const ordered = sortedNumbers(nums);
        const cut = ordered.length === 0 ? 0 : offset % ordered.length;
        const rotated = [...ordered.slice(cut), ...ordered.slice(0, cut)];
        return `${rotated.join(', ')} | ${target}`;
      },
    ),
    check: ({ actual, args }) => checkSearchIndex(actual, args),
  },
  {
    id: 'binary-search-answer',
    property: 'k 分割した部分和の最大値として達成できる最小値を返す',
    raw: mapToText(
      fc.tuple(
        fc.array(fc.integer({ min: 1, max: 20 }), { minLength: 1, maxLength: 8 }),
        fc.integer({ min: 0, max: 7 }),
      ),
      ([nums, kRaw]) => `${nums.join(', ')} | ${(kRaw % nums.length) + 1}`,
    ),
    check: ({ actual, args }) => {
      const [nums, k] = args as [number[], number];
      assertTrue(Array.isArray(nums) && nums.length > 0, '配列が空');
      assertTrue(Number.isInteger(k) && k >= 1 && k <= nums.length, `k が範囲外: ${k}`);
      assertEqual(actual, minimizeMaxPartSum(nums, k), '最大部分和の最小値が違う');
    },
  },
  {
    id: 'next-greater',
    property: '各要素について右で最初に現れるより大きい値、無ければ -1 を返す',
    raw: mapToText(fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 }), (nums) =>
      nums.join(', '),
    ),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      assertTrue(Array.isArray(actual), `配列でない: ${String(actual)}`);
      const result = actual as number[];
      assertEqual(result.length, nums.length, '出力の長さが入力と違う');
      assertEqual(result, nextGreaterRef(nums), '次に大きい要素が違う');
    },
  },
  {
    id: 'largest-rectangle',
    property: 'ヒストグラムで作れる長方形の最大面積を返す',
    raw: mapToText(fc.array(fc.integer({ min: 0, max: 20 }), { minLength: 1, maxLength: 8 }), (heights) =>
      heights.join(', '),
    ),
    check: ({ actual, args }) => {
      const [heights] = args as [number[]];
      assertTrue(Array.isArray(heights) && heights.length > 0, '高さ配列が空');
      assertEqual(actual, largestRectangleRef(heights), '最大面積が違う');
    },
  },
  {
    id: 'top-k-frequent',
    property: '出力は重複なしの k 件で、その頻度が上位 k 件と一致する',
    raw: mapToText(
      fc.tuple(
        fc.array(fc.integer({ min: -5, max: 5 }), { minLength: 1, maxLength: 8 }),
        fc.integer({ min: 0, max: 7 }),
      ),
      ([nums, kRaw]) => {
        const unique = new Set(nums).size;
        const k = (kRaw % Math.max(unique, 1)) + 1;
        return `${nums.join(', ')} | ${k}`;
      },
    ),
    check: ({ actual, args }) => {
      const [nums, k] = args as [number[], number];
      assertTrue(Array.isArray(actual), `配列でない: ${String(actual)}`);
      const result = actual as number[];
      const freq = new Map<number, number>();
      for (const value of nums) freq.set(value, (freq.get(value) ?? 0) + 1);
      assertTrue(Number.isInteger(k) && k >= 1 && k <= freq.size, `k がユニーク数 ${freq.size} を超える: ${k}`);
      assertEqual(result.length, k, 'k 件を返していない');
      assertTrue(new Set(result).size === result.length, `同じ要素を重複して返した: ${result.join(', ')}`);
      for (const value of result) assertTrue(freq.has(value), `入力に無い値を返した: ${value}`);
      const expectedFreqs = [...freq.values()].sort((a, b) => b - a).slice(0, k);
      const actualFreqs = result.map((value) => freq.get(value) ?? 0).sort((a, b) => b - a);
      assertEqual(actualFreqs, expectedFreqs, '頻度上位 k 件になっていない');
    },
  },
  {
    id: 'median-stream',
    property: '各時点の中央値（奇数は中央、偶数は中央2つの平均）を順に返す',
    raw: mapToText(fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 }), (nums) =>
      nums.join(', '),
    ),
    parseArgs: (raw) => [parseNumberList(raw)],
    parseOutput: (output) => parseNumberList(output),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      assertTrue(Array.isArray(actual), `配列でない: ${String(actual)}`);
      const medians = actual as number[];
      assertEqual(medians.length, nums.length, '中央値の個数が入力長と違う');
      const window: number[] = [];
      nums.forEach((value, i) => {
        window.push(value);
        const ordered = [...window].sort((a, b) => a - b);
        const n = ordered.length;
        const expected = n % 2 === 1 ? ordered[(n - 1) / 2] : (ordered[n / 2 - 1] + ordered[n / 2]) / 2;
        assertTrue(Number.isFinite(medians[i]), `中央値が数値でない: index=${i}`);
        assertEqual(medians[i], expected, `i=${i} prefix=[${window.join(', ')}] の中央値`);
      });
    },
  },
  {
    id: 'merge-intervals',
    property: '併合結果は入力区間の和集合と一致し、互いに重ならない昇順の区間になる',
    raw: mapToText(
      fc.array(fc.tuple(fc.integer({ min: 0, max: 20 }), fc.integer({ min: 0, max: 20 })), {
        minLength: 1,
        maxLength: 6,
      }),
      (pairs) => pairs.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`).join(', '),
    ),
    check: ({ actual, args }) => {
      const [inputPairs] = args as [number[][]];
      assertTrue(Array.isArray(actual), `区間の配列でない: ${String(actual)}`);
      const merged = actual as number[][];
      const sorted = [...inputPairs].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const runs: number[][] = [];
      for (const [start, end] of sorted) {
        const last = runs[runs.length - 1];
        if (last !== undefined && start <= last[1]) last[1] = Math.max(last[1], end);
        else runs.push([start, end]);
      }
      assertEqual(merged, runs, '併合結果が区間の和集合と一致しない');
    },
  },
];

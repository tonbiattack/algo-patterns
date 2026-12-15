import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, parseNumberList } from '../helpers';

/** 独立参照: LIS の長さ（O(n^2) の素朴な DP）。 */
function lisLength(nums: readonly number[]): number {
  const dp = new Array<number>(nums.length).fill(1);
  let best = 0;
  for (let i = 0; i < nums.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
    best = Math.max(best, dp[i]);
  }
  return best;
}

/** 独立参照: 4x4 以内の行列の最長増加路の長さ（メモ化 DFS）。 */
function longestIncreasingPath(matrix: number[][]): number {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const memo = new Map<string, number>();
  const walk = (r: number, c: number): number => {
    const key = `${r},${c}`;
    const known = memo.get(key);
    if (known !== undefined) return known;
    let best = 1;
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (matrix[nr][nc] > matrix[r][c]) {
        best = Math.max(best, 1 + walk(nr, nc));
      }
    }
    memo.set(key, best);
    return best;
  };
  let best = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) best = Math.max(best, walk(r, c));
  }
  return best;
}

/** 独立参照: 最大積の連続部分列（全列挙）。 */
function maxProductBrute(nums: readonly number[]): number {
  let best = nums[0];
  for (let i = 0; i < nums.length; i += 1) {
    let product = 1;
    for (let j = i; j < nums.length; j += 1) {
      product *= nums[j];
      best = Math.max(best, product);
    }
  }
  return best;
}

/** 独立参照: 最遠到達点を前から更新する素朴な判定。 */
function canJumpBrute(nums: readonly number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i += 1) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}

/** 独立参照: 最小ジャンプ回数（BFS 的な素朴 DP）。 */
function minJumpsDp(nums: readonly number[]): number {
  const n = nums.length;
  if (n <= 1) return 0;
  const inf = Number.POSITIVE_INFINITY;
  const dp = new Array<number>(n).fill(inf);
  dp[0] = 0;
  for (let i = 0; i < n; i += 1) {
    if (dp[i] === inf) continue;
    for (let j = i + 1; j <= Math.min(n - 1, i + nums[i]); j += 1) {
      dp[j] = Math.min(dp[j], dp[i] + 1);
    }
  }
  return dp[n - 1];
}

/** 独立参照: クールダウン付き売買の最大利益（全日を再帰で全探索）。 */
function cooldownProfit(prices: readonly number[]): number {
  const n = prices.length;
  const memo = new Map<string, number>();
  const walk = (day: number, holding: boolean, cooldown: number): number => {
    if (day >= n) return 0;
    const key = `${day}:${holding ? 1 : 0}:${cooldown}`;
    const known = memo.get(key);
    if (known !== undefined) return known;
    let best = walk(day + 1, holding, Math.max(0, cooldown - 1));
    if (cooldown === 0 && !holding) {
      best = Math.max(best, -prices[day] + walk(day + 1, true, 0));
    } else if (holding) {
      best = Math.max(best, prices[day] + walk(day + 1, false, 1));
    }
    memo.set(key, best);
    return best;
  };
  return walk(0, false, 0);
}

/** 独立参照: 出発可能な最小のガソリンスタンド位置（全始点を試す）。 */
function gasStationStart(gas: readonly number[], cost: readonly number[]): number {
  const n = gas.length;
  for (let start = 0; start < n; start += 1) {
    let tank = 0;
    let ok = true;
    for (let step = 0; step < n; step += 1) {
      const i = (start + step) % n;
      tank += gas[i] - cost[i];
      if (tank < 0) {
        ok = false;
        break;
      }
    }
    if (ok) return start;
  }
  return -1;
}

const csv = (min: number, max: number, minLength: number, maxLength: number): fc.Arbitrary<number[]> =>
  fc.array(fc.integer({ min, max }), { minLength, maxLength });

export const dpBacktrackingD: PropertySpec[] = [
  {
    id: 'lis',
    property: '最長増加部分列の長さは O(n^2) DP と一致し、1〜n の範囲',
    raw: mapToText(csv(-50, 50, 1, 10), (nums) => nums.join(', ')),
    check: ({ raw, actual }) => {
      const nums = parseNumberList(raw);
      const expected = lisLength(nums);
      assertEqual(actual, expected, 'LIS 長');
      assertTrue(expected >= 1 && expected <= nums.length, '範囲');
    },
  },
  {
    id: 'longest-increasing-path-in-a-matrix',
    property: '最長増加路の長さはメモ化 DFS と一致し、1〜セル数の範囲',
    raw: mapToText(
      fc.integer({ min: 1, max: 4 }).chain((rows) =>
        fc.integer({ min: 1, max: 4 }).chain((cols) =>
          fc.array(
            fc.array(fc.integer({ min: 0, max: 9 }), { minLength: cols, maxLength: cols }),
            { minLength: rows, maxLength: rows },
          ),
        ),
      ),
      (matrix) => matrix.map((row) => row.join(' ')).join('\n'),
    ),
    check: ({ raw, actual }) => {
      const matrix = raw
        .split('\n')
        .map((line) => line.split(/\s+/).map(Number));
      const expected = longestIncreasingPath(matrix);
      assertEqual(actual, expected, '最長増加路');
      assertTrue(expected >= 1 && expected <= matrix.length * matrix[0].length, '範囲');
    },
  },
  {
    id: 'maximum-product-subarray',
    property: '最大積は全連続部分列の全列挙と一致',
    raw: mapToText(csv(-10, 10, 1, 8), (nums) => nums.join(', ')),
    check: ({ raw, actual }) => {
      const nums = parseNumberList(raw);
      assertEqual(actual, maxProductBrute(nums), '最大積');
    },
  },
  {
    id: 'jump-game',
    property: '到達可否は最遠点の素朴な更新と一致',
    raw: mapToText(csv(0, 5, 1, 10), (nums) => nums.join(', ')),
    check: ({ raw, actual }) => {
      const nums = parseNumberList(raw);
      assertEqual(actual, canJumpBrute(nums), '到達可否');
    },
  },
  {
    id: 'jump-game-ii',
    property: '最小ジャンプ回数は素朴 DP と一致（到達可能な入力を生成）',
    raw: mapToText(
      fc.integer({ min: 1, max: 10 }).chain((n) => {
        if (n === 1) return fc.constant([0] as number[]);
        return fc.array(fc.integer({ min: 1, max: 3 }), { minLength: n, maxLength: n });
      }),
      (nums) => nums.join(', '),
    ),
    check: ({ raw, actual }) => {
      const nums = parseNumberList(raw);
      assertEqual(actual, minJumpsDp(nums), '最小ジャンプ回数');
    },
  },
  {
    id: 'best-time-to-buy-and-sell-stock-with-cooldown',
    property: '最大利益は全売買を探索する再帰と一致し、0 以上',
    raw: mapToText(csv(0, 10, 1, 8), (prices) => prices.join(', ')),
    check: ({ raw, actual }) => {
      const prices = parseNumberList(raw);
      const expected = cooldownProfit(prices);
      assertEqual(actual, expected, '最大利益');
      assertTrue(expected >= 0, '0 以上');
    },
  },
  {
    id: 'gas-station',
    property: '出発位置は全始点の素朴な試行と一致し、総量不足なら -1',
    raw: mapToText(
      fc
        .integer({ min: 1, max: 8 })
        .chain((n) =>
          fc.tuple(
            fc.array(fc.integer({ min: 0, max: 6 }), { minLength: n, maxLength: n }),
            fc.array(fc.integer({ min: 0, max: 6 }), { minLength: n, maxLength: n }),
          ),
        ),
      ([gas, cost]) => `${gas.join(', ')}\n${cost.join(', ')}`,
    ),
    check: ({ raw, actual }) => {
      const [gasLine, costLine] = raw.split('\n');
      const gas = parseNumberList(gasLine);
      const cost = parseNumberList(costLine);
      assertEqual(actual, gasStationStart(gas, cost), '出発位置');
    },
  },
];

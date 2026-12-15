import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, mapToText } from '../helpers';

function numsArbitrary(minLen: number, maxLen: number, min: number, max: number): fc.Arbitrary<number[]> {
  return fc.array(fc.integer({ min, max }), { minLength: minLen, maxLength: maxLen });
}

const coinRaw: fc.Arbitrary<string> = mapToText(
  fc.tuple(numsArbitrary(1, 5, 1, 9), fc.integer({ min: 0, max: 20 })),
  ([coins, amount]) => `${coins.join(', ')} | ${amount}`,
);

const coinIIRaw: fc.Arbitrary<string> = mapToText(
  fc.tuple(numsArbitrary(1, 6, 1, 12), fc.integer({ min: 0, max: 12 })),
  ([coins, amount]) => `${coins.join(', ')}\n${amount}`,
);

const targetRaw: fc.Arbitrary<string> = mapToText(
  fc.tuple(numsArbitrary(1, 7, 1, 5), fc.integer({ min: -10, max: 10 })),
  ([nums, target]) => `${nums.join(', ')}\n${target}`,
);

const partitionRaw: fc.Arbitrary<string> = mapToText(numsArbitrary(1, 6, 1, 6), (nums) => nums.join(', '));

const houseRaw: fc.Arbitrary<string> = mapToText(numsArbitrary(1, 8, 0, 20), (nums) => nums.join(', '));

const stairsRaw: fc.Arbitrary<string> = mapToText(numsArbitrary(2, 8, 0, 20), (nums) => nums.join(', '));

function minCoins(coins: readonly number[], amount: number): number | null {
  const dp = Array<number>(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a += 1) {
    for (const coin of coins) {
      if (coin <= a && dp[a - coin] + 1 < dp[a]) dp[a] = dp[a - coin] + 1;
    }
  }
  return dp[amount] === Infinity ? null : dp[amount];
}

function coinWays(coins: readonly number[], amount: number): number {
  const dp = Array<number>(amount + 1).fill(0);
  dp[0] = 1;
  for (const coin of coins) {
    for (let a = coin; a <= amount; a += 1) dp[a] += dp[a - coin];
  }
  return dp[amount];
}

function targetSignWays(nums: readonly number[], target: number): number {
  let count = 0;
  const walk = (index: number, sum: number) => {
    if (index === nums.length) {
      if (sum === target) count += 1;
      return;
    }
    walk(index + 1, sum + nums[index]);
    walk(index + 1, sum - nums[index]);
  };
  walk(0, 0);
  return count;
}

function canPartitionBrute(nums: readonly number[]): boolean {
  const total = nums.reduce((sum, value) => sum + value, 0);
  if (total % 2 !== 0) return false;
  const half = total / 2;
  for (let mask = 0; mask < 1 << nums.length; mask += 1) {
    let sum = 0;
    for (let i = 0; i < nums.length; i += 1) {
      if (mask & (1 << i)) sum += nums[i];
    }
    if (sum === half) return true;
  }
  return false;
}

function robLine(nums: readonly number[]): number {
  let prev = 0;
  let current = 0;
  for (const value of nums) {
    const next = Math.max(current, prev + value);
    prev = current;
    current = next;
  }
  return current;
}

function robCircle(nums: readonly number[]): number {
  if (nums.length === 1) return nums[0];
  return Math.max(robLine(nums.slice(0, -1)), robLine(nums.slice(1)));
}

function minStairs(cost: readonly number[]): number {
  let prev = cost[0];
  let current = cost[1];
  for (let i = 2; i < cost.length; i += 1) {
    const next = cost[i] + Math.min(prev, current);
    prev = current;
    current = next;
  }
  return Math.min(prev, current);
}

export const dpBacktrackingB: PropertySpec[] = [
  {
    id: 'coin-change',
    property: '最小の硬貨枚数は独立な動的計画法と一致し、作れない金額は -1 になる',
    raw: coinRaw,
    parseOutput: (output) => Number(output),
    check: ({ raw, actual }) => {
      const [coinsPart, amountPart] = raw.split('|');
      const coins = coinsPart.split(',').map((token) => Number(token.trim()));
      const amount = Number(amountPart.trim());
      assertEqual(actual, minCoins(coins, amount) ?? -1, '最小の枚数');
    },
  },
  {
    id: 'coin-change-ii',
    property: '作れる組み合わせの数は独立な順序を区別しない DP と一致する',
    raw: coinIIRaw,
    check: ({ raw, actual }) => {
      const [coinsLine, amountLine] = raw.split('\n');
      const coins = coinsLine.split(',').map((token) => Number(token.trim()));
      const amount = Number(amountLine.trim());
      assertEqual(actual, coinWays(coins, amount), '組み合わせの数');
    },
  },
  {
    id: 'target-sum',
    property: '符号の付け方の数は全探索で数えたときの数と一致する',
    raw: targetRaw,
    check: ({ raw, actual }) => {
      const [numsLine, targetLine] = raw.split('\n');
      const nums = numsLine.split(',').map((token) => Number(token.trim()));
      const target = Number(targetLine.trim());
      assertEqual(actual, targetSignWays(nums, target), '符号の付け方の数');
    },
  },
  {
    id: 'partition-equal-subset',
    property: '等分割できることは全体の半分に等しい部分集合が存在することと同値',
    raw: partitionRaw,
    parseOutput: (output) => output.trim() === 'true',
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((token) => Number(token.trim()));
      assertEqual(actual, canPartitionBrute(nums), '等分割できるか');
    },
  },
  {
    id: 'house-robber',
    property: '隣り合う家を選ばない最大額は独立な直前 2 状態 DP と一致する',
    raw: houseRaw,
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((token) => Number(token.trim()));
      assertEqual(actual, robLine(nums), '最大額');
    },
  },
  {
    id: 'house-robber-ii',
    property: '円環の最大額は先頭を除く直線と末尾を除く直線の大きい方と一致する',
    raw: houseRaw,
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((token) => Number(token.trim()));
      assertEqual(actual, robCircle(nums), '最大額');
    },
  },
  {
    id: 'min-cost-climbing-stairs',
    property: '頂上までの最小コストは前の 2 段からの遷移を独立に計算した結果と一致する',
    raw: stairsRaw,
    check: ({ raw, actual }) => {
      const cost = raw.split(',').map((token) => Number(token.trim()));
      assertEqual(actual, minStairs(cost), '最小コスト');
    },
  },
];

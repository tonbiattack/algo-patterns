/**
 * 解法の「操作回数」を決定的に数えるための定義。
 * 時間はブラウザで測るが、回数は環境に依存しないのでテストできる。
 */

export interface BenchmarkOutput {
  result: string;
  ops: number;
}

export interface BenchmarkPair {
  id: string;
  title: string;
  summary: string;
  lessonIds: string[];
  /** 選べる入力サイズ */
  sizes: number[];
  defaultSize: number;
  /** これ以上は UI を止めないため選ばせない */
  maxSize: number;
  /** seed 付きの入力を組み立てる */
  setup: (size: number) => string;
  runA: (input: string) => BenchmarkOutput;
  runB: (input: string) => BenchmarkOutput;
}

const lcg = (seed: number) => {
  let state = seed >>> 0;
  return (max: number) => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state % max;
  };
};

const parseNumbers = (input: string) =>
  input
    .split(/\s+/)
    .filter(Boolean)
    .map(Number)
    .filter((value) => Number.isFinite(value));

export const BENCHMARKS: BenchmarkPair[] = [
  {
    id: 'linear-vs-binary-search',
    title: '線形探索と二分探索',
    summary: '並んだ値から 1 つ探すとき、前から見るか、半分ずつ捨てるか。',
    lessonIds: ['binary-search', 'linear-search'],
    sizes: [10_000, 100_000, 1_000_000],
    defaultSize: 100_000,
    maxSize: 1_000_000,
    setup: (size) => `${size}\n-1`,
    runA: (input) => {
      const [size] = parseNumbers(input);
      let ops = 0;
      for (let i = 0; i < size * 2; i += 2) {
        ops += 1;
      }
      return { result: '見つからない', ops };
    },
    runB: (input) => {
      const [size] = parseNumbers(input);
      let ops = 0;
      let low = 0;
      let high = size - 1;
      while (low <= high) {
        ops += 1;
        const mid = (low + high) >> 1;
        if (mid * 2 === -1) return { result: String(mid * 2), ops };
        if (mid * 2 < -1) low = mid + 1;
        else high = mid - 1;
      }
      return { result: '見つからない', ops };
    },
  },
  {
    id: 'two-sum-brute-vs-hash',
    title: '2 数の和 — 総当たりとハッシュ',
    summary: '組を全部試すか、補数を覚えて 1 回で通すか。',
    lessonIds: ['two-sum', 'two-sum-sorted'],
    sizes: [500, 2_000, 5_000],
    defaultSize: 2_000,
    maxSize: 5_000,
    setup: (size) => `${size}\n7`,
    runA: (input) => {
      const [size] = parseNumbers(input);
      const next = lcg(42);
      const nums = Array.from({ length: size }, () => next(1000));
      const target = 7;
      let ops = 0;
      for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
          ops += 2;
          if (nums[i] + nums[j] === target) return { result: `${i},${j}`, ops };
        }
      }
      return { result: 'なし', ops };
    },
    runB: (input) => {
      const [size] = parseNumbers(input);
      const next = lcg(42);
      const nums = Array.from({ length: size }, () => next(1000));
      const target = 7;
      const seen = new Map<number, number>();
      let ops = 0;
      for (let i = 0; i < nums.length; i++) {
        ops += 1;
        if (seen.has(target - nums[i])) {
          return { result: `${seen.get(target - nums[i])},${i}`, ops };
        }
        seen.set(nums[i], i);
        ops += 1;
      }
      return { result: 'なし', ops };
    },
  },
  {
    id: 'fib-naive-vs-dp',
    title: 'フィボナッチ — 素朴な再帰と配列 DP',
    summary: '同じ計算を何度もやり直すか、結果を覚えておくか。',
    lessonIds: ['memoization', 'dp-fib'],
    sizes: [18, 22, 26],
    defaultSize: 22,
    maxSize: 26,
    setup: (size) => String(size),
    runA: (input) => {
      const n = Number(input);
      let ops = 0;
      const fib = (value: number): number => {
        ops += 1;
        if (value <= 1) return value;
        return fib(value - 1) + fib(value - 2);
      };
      return { result: String(fib(n)), ops };
    },
    runB: (input) => {
      const n = Number(input);
      let ops = 0;
      const memo = new Array<number>(n + 1).fill(-1);
      const fib = (value: number): number => {
        ops += 1;
        if (value <= 1) return value;
        if (memo[value] >= 0) return memo[value];
        memo[value] = fib(value - 1) + fib(value - 2);
        return memo[value];
      };
      return { result: String(fib(n)), ops };
    },
  },
  {
    id: 'max-subarray-brute-vs-kadane',
    title: '最大部分配列 — 総当たりと Kadane',
    summary: '始点と終点を全部試すか、いまの和が負になったら捨てるか。',
    lessonIds: ['maximum-subarray', 'kadane'],
    sizes: [200, 1_000, 4_000],
    defaultSize: 1_000,
    maxSize: 4_000,
    setup: (size) => String(size),
    runA: (input) => {
      const n = Number(input);
      const next = lcg(7);
      const nums = Array.from({ length: n }, () => next(21) - 10);
      let ops = 0;
      let best = -Infinity;
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = i; j < n; j++) {
          sum += nums[j];
          ops += 2;
          if (sum > best) best = sum;
        }
      }
      return { result: String(best), ops };
    },
    runB: (input) => {
      const n = Number(input);
      const next = lcg(7);
      const nums = Array.from({ length: n }, () => next(21) - 10);
      let ops = 0;
      let best = nums[0];
      let current = nums[0];
      for (let i = 1; i < n; i++) {
        ops += 2;
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
      }
      return { result: String(best), ops };
    },
  },
  {
    id: 'pair-count-brute-vs-two-pointer',
    title: '和が k 以下の組の数 — 総当たりと 2 本のポインタ',
    summary: 'ソート済みなら、左端と右端から挟むだけで数えられる。',
    lessonIds: ['two-pointers', 'binary-search'],
    sizes: [400, 1_600, 4_000],
    defaultSize: 1_600,
    maxSize: 4_000,
    setup: (size) => String(size),
    runA: (input) => {
      const n = Number(input);
      const next = lcg(11);
      const nums = Array.from({ length: n }, () => next(1000)).sort((a, b) => a - b);
      const k = 900;
      let ops = 0;
      let count = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          ops += 2;
          if (nums[i] + nums[j] <= k) count += 1;
        }
      }
      return { result: String(count), ops };
    },
    runB: (input) => {
      const n = Number(input);
      const next = lcg(11);
      const nums = Array.from({ length: n }, () => next(1000)).sort((a, b) => a - b);
      const k = 900;
      let ops = 0;
      let count = 0;
      let left = 0;
      let right = n - 1;
      while (left < right) {
        ops += 2;
        if (nums[left] + nums[right] <= k) {
          count += right - left;
          left += 1;
        } else {
          right -= 1;
        }
      }
      return { result: String(count), ops };
    },
  },
  {
    id: 'primes-trial-vs-sieve',
    title: '素数の数え上げ — 割り切れるか試すか、ふるいにかけるか',
    summary: '各数で割ってみるか、倍数をまとめて消すか。',
    lessonIds: ['sieve', 'trial-division'],
    sizes: [2_000, 10_000, 30_000],
    defaultSize: 10_000,
    maxSize: 30_000,
    setup: (size) => String(size),
    runA: (input) => {
      const n = Number(input);
      let ops = 0;
      let count = 0;
      for (let value = 2; value <= n; value++) {
        let prime = true;
        for (let divisor = 2; divisor * divisor <= value; divisor++) {
          ops += 1;
          if (value % divisor === 0) {
            prime = false;
            break;
          }
        }
        if (prime) count += 1;
      }
      return { result: String(count), ops };
    },
    runB: (input) => {
      const n = Number(input);
      let ops = 0;
      const sieve = new Array<boolean>(n + 1).fill(true);
      sieve[0] = false;
      sieve[1] = false;
      for (let value = 2; value * value <= n; value++) {
        if (!sieve[value]) continue;
        for (let multiple = value * value; multiple <= n; multiple += value) {
          ops += 1;
          sieve[multiple] = false;
        }
      }
      let count = 0;
      for (let value = 2; value <= n; value++) {
        ops += 1;
        if (sieve[value]) count += 1;
      }
      return { result: String(count), ops };
    },
  },
];

export const BENCHMARK_BY_ID = new Map(BENCHMARKS.map((pair) => [pair.id, pair]));

/** 中央値。測定値のばらつきを平均で誤魔化さない。 */
export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText } from '../helpers';

function popcount(value: number): number {
  let count = 0;
  let n = value;
  while (n > 0) {
    count += n & 1;
    n = Math.floor(n / 2);
  }
  return count;
}

function reverseIntegerExpected(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const reversed = sign * Number(Math.abs(x).toString().split('').reverse().join(''));
  return reversed < -2147483648 || reversed > 2147483647 ? 0 : reversed;
}

export const bitA: PropertySpec[] = [
  {
    id: 'single-number',
    property: '奇数回（1 回）だけ現れる値と一致する',
    raw: fc.integer({ min: 0, max: 4 }).chain((pairCount) => {
      const distinct = pairCount + 1;
      return fc
        .uniqueArray(fc.integer({ min: 0, max: 63 }), { minLength: distinct, maxLength: distinct })
        .chain((values) => {
          const single = values[0];
          const pairs = values.slice(1);
          const nums = [single, ...pairs, ...pairs];
          return mapToText(
            fc.shuffledSubarray(nums, { minLength: nums.length, maxLength: nums.length }),
            (shuffled) => shuffled.join(', '),
          );
        });
    }),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      const counts = new Map<number, number>();
      for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1);
      const odd = [...counts.entries()].filter(([, count]) => count % 2 === 1).map(([value]) => value);
      assertTrue(odd.length === 1, '奇数回現れる値が 1 つではない');
      assertEqual(actual, odd[0]);
    },
  },
  {
    id: 'bitmask-subsets',
    property: 'マスク順の全 2^n 個の部分集合と一致する',
    raw: mapToText(
      fc.uniqueArray(fc.integer({ min: 1, max: 9 }), { minLength: 1, maxLength: 4 }),
      (nums) => nums.join(', '),
    ),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      const n = nums.length;
      const expected: number[][] = [];
      for (let mask = 0; mask < 1 << n; mask++) {
        const subset: number[] = [];
        for (let i = 0; i < n; i++) {
          if ((mask >> i) & 1) subset.push(nums[i]);
        }
        expected.push(subset);
      }
      assertEqual(actual, expected);
    },
  },
  {
    id: 'counting-bits',
    property: '0〜n の各値の 1 のビット数と一致する',
    raw: mapToText(fc.integer({ min: 0, max: 15 }), (n) => String(n)),
    check: ({ actual, args }) => {
      const [n] = args as [number];
      const expected = Array.from({ length: n + 1 }, (_, i) => popcount(i));
      assertEqual(actual, expected);
    },
  },
  {
    id: 'number-of-1-bits',
    property: '2 進表記の 1 の個数と一致する',
    raw: mapToText(fc.integer({ min: 0, max: 255 }), (n) => String(n)),
    check: ({ actual, args }) => {
      const [n] = args as [number];
      assertEqual(actual, popcount(n));
    },
  },
  {
    id: 'reverse-bits',
    property: '32 ビットを左右反転した値と一致する',
    raw: mapToText(
      fc.tuple(fc.integer({ min: 0, max: 0xffff }), fc.integer({ min: 0, max: 0xffff })),
      ([high, low]) => String(high * 65536 + low),
    ),
    check: ({ actual, args }) => {
      const [n] = args as [number];
      const bits = n.toString(2).padStart(32, '0');
      const expected = parseInt(bits.split('').reverse().join(''), 2);
      assertEqual(actual, expected);
    },
  },
  {
    id: 'missing-number',
    property: '0〜n の総和から配列の和を引いた欠けた数と一致する',
    raw: fc.integer({ min: 1, max: 16 }).chain((n) =>
      fc.integer({ min: 0, max: n }).chain((missing) => {
        const present = Array.from({ length: n + 1 }, (_, i) => i).filter((value) => value !== missing);
        return mapToText(
          fc.shuffledSubarray(present, { minLength: present.length, maxLength: present.length }),
          (nums) => nums.join(', '),
        );
      }),
    ),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      const n = nums.length;
      const expected = (n * (n + 1)) / 2 - nums.reduce((sum, value) => sum + value, 0);
      assertEqual(actual, expected);
    },
  },
  {
    id: 'sum-of-two-integers',
    property: 'a と b の算術和と一致する',
    raw: mapToText(
      fc.tuple(fc.integer({ min: -50, max: 50 }), fc.integer({ min: -50, max: 50 })),
      ([a, b]) => `${a}, ${b}`,
    ),
    check: ({ actual, args }) => {
      const [a, b] = args as [number, number];
      assertEqual(actual, a + b);
    },
  },
  {
    id: 'reverse-integer',
    property: '桁反転した値（範囲外なら 0）と一致する',
    raw: mapToText(fc.integer({ min: -2147483648, max: 2147483647 }), (x) => String(x)),
    check: ({ actual, args }) => {
      const [x] = args as [number];
      assertEqual(actual, reverseIntegerExpected(x));
    },
  },
];

import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, sortedUniqueInts } from '../helpers';

/** 英小文字だけの非空文字列（教材の入力契約: 1〜maxLength 文字・空白なし）。 */
function lettersText(maxLength: number): fc.Arbitrary<string> {
  return mapToText(
    fc.array(fc.constantFrom('a', 'b', 'c', 'd'), { minLength: 1, maxLength }),
    (chars) => chars.join(''),
  );
}

function countIn(nums: readonly number[], value: number): number {
  return nums.filter((item) => item === value).length;
}

export const arrayStringA: PropertySpec[] = [
  {
    id: 'most-frequent-number',
    property: '返した値は nums に含まれ、出現回数が最大で、同数なら最初に現れた値である',
    raw: mapToText(
      fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 2, maxLength: 8 }),
      (nums) => nums.join(', '),
    ),
    check: ({ args, actual }) => {
      const nums = args[0] as number[];
      const value = actual as number;
      assertTrue(nums.includes(value), `nums に無い値を返した: ${value}`);

      const maxCount = Math.max(...nums.map((item) => countIn(nums, item)));
      assertEqual(countIn(nums, value), maxCount, `頻度が最大でない: ${value} in ${JSON.stringify(nums)}`);

      // 同数のときは「nums の中で最初に現れる方」だけが正解。
      const firstWithMax = nums.find((item) => countIn(nums, item) === maxCount) as number;
      assertEqual(value, firstWithMax, '同数のときに先頭優先になっていない');
    },
  },
  {
    id: 'two-sum-sorted',
    property: '返した 2 添字は相異なり和が target に一致するか、解が無ければ [-1] を返す',
    raw: mapToText(
      fc.tuple(sortedUniqueInts(2, 8), fc.integer({ min: -40, max: 40 })),
      ([nums, target]) => `${nums.join(', ')} | ${target}`,
    ),
    check: ({ args, actual }) => {
      const [nums, target] = args as [number[], number];
      const pair = actual as number[];
      const exists = nums.some((value, i) => nums.some((other, j) => i !== j && value + other === target));

      if (pair.length === 1) {
        assertEqual(pair[0], -1, '解なしの表現が [-1] でない');
        assertTrue(!exists, `解が存在するのに [-1] を返した: ${JSON.stringify(nums)} target=${target}`);
        return;
      }

      assertEqual(pair.length, 2, '2 添字でない');
      const [i, j] = pair;
      assertTrue(i !== j, `同じ添字を返した: ${JSON.stringify(pair)}`);
      assertTrue(i >= 0 && j >= 0 && i < nums.length && j < nums.length, `添字が範囲外: ${JSON.stringify(pair)}`);
      assertTrue(
        nums[i] + nums[j] === target,
        `和が target と違う: ${nums[i]} + ${nums[j]} != ${target} (nums=${JSON.stringify(nums)})`,
      );
    },
  },
  {
    id: 'palindrome-check',
    property: '返した真偽は「文字列が自身の反転と一致するか」と一致する',
    raw: lettersText(12),
    check: ({ args, actual }) => {
      const text = args[0] as string;
      const reversed = [...text].reverse().join('');
      assertEqual(actual, text === reversed, `回文判定が違う: ${JSON.stringify(text)}`);
    },
  },
  {
    id: 'max-sum-fixed-window',
    property: '返した値は長さ k の全連続区間の和の最大値と一致する',
    raw: fc
      .array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 })
      .chain((nums) =>
        fc.integer({ min: 1, max: nums.length }).chain((k) => fc.constant(`${nums.join(', ')} | ${k}`)),
      ),
    check: ({ args, actual }) => {
      const [nums, k] = args as [number[], number];
      let best = Number.NEGATIVE_INFINITY;
      for (let start = 0; start + k <= nums.length; start++) {
        let sum = 0;
        for (let i = start; i < start + k; i++) sum += nums[i];
        if (sum > best) best = sum;
      }
      assertEqual(actual, best, `窓幅 ${k} の最大和が違う: ${JSON.stringify(nums)}`);
    },
  },
  {
    id: 'longest-unique-substring',
    property: '返した長さは重複文字を含まない最長連続部分文字列の長さと一致する',
    raw: lettersText(10),
    check: ({ args, actual }) => {
      const text = args[0] as string;
      let best = 0;
      for (let start = 0; start < text.length; start++) {
        const seen = new Set<string>();
        for (let end = start; end < text.length; end++) {
          if (seen.has(text[end])) break;
          seen.add(text[end]);
          if (seen.size > best) best = seen.size;
        }
      }
      assertEqual(actual, best, `重複なし最長長さが違う: ${JSON.stringify(text)}`);
    },
  },
  {
    id: 'range-sum-query',
    property: '返した値は区間 [left, right]（両端含む）の要素の和と一致する',
    raw: fc
      .array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 })
      .chain((nums) =>
        fc
          .tuple(fc.integer({ min: 0, max: nums.length - 1 }), fc.integer({ min: 0, max: nums.length - 1 }))
          .chain(([a, b]) =>
            fc.constant(`${nums.join(', ')} | ${Math.min(a, b)} | ${Math.max(a, b)}`),
          ),
      ),
    check: ({ args, actual }) => {
      const [nums, left, right] = args as [number[], number, number];
      assertTrue(left <= right, `区間の指定が逆: ${left} > ${right}`);
      let expected = 0;
      for (let i = left; i <= right; i++) expected += nums[i];
      assertEqual(actual, expected, `区間和が違う: [${left}, ${right}] of ${JSON.stringify(nums)}`);
    },
  },
  {
    id: 'subarray-sum-k',
    property: '返した個数は和が k になる連続部分配列の個数と一致する（負数を含む）',
    raw: mapToText(
      fc.tuple(
        fc.array(fc.integer({ min: -5, max: 5 }), { minLength: 1, maxLength: 8 }),
        fc.integer({ min: -10, max: 10 }),
      ),
      ([nums, k]) => `${nums.join(', ')} | ${k}`,
    ),
    check: ({ args, actual }) => {
      const [nums, k] = args as [number[], number];
      let expected = 0;
      for (let start = 0; start < nums.length; start++) {
        let sum = 0;
        for (let end = start; end < nums.length; end++) {
          sum += nums[end];
          if (sum === k) expected += 1;
        }
      }
      assertEqual(actual, expected, `和が ${k} の区間の個数が違う: ${JSON.stringify(nums)}`);
    },
  },
];

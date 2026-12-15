import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, parseNumberList } from '../helpers';

/** 同じ文字だけを使う 1 文字以上の文字列（空白・引用符・`|` を含まない）。 */
function word(minLength = 1, maxLength = 8): fc.Arbitrary<string> {
  return fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength, maxLength });
}

export const arrayStringB: PropertySpec[] = [
  {
    id: 'product-except-self',
    property: '各位置の値は、自分以外の全要素の積と一致する（0 や負数を含んでも）',
    raw: mapToText(fc.array(fc.integer({ min: -9, max: 9 }), { minLength: 1, maxLength: 8 }), (nums) => nums.join(', ')),
    check: ({ args, actual }) => {
      const [nums] = args as [number[]];
      const answer = actual as number[];
      assertEqual(answer.length, nums.length, '要素数');
      const expected = nums.map((_, i) => nums.reduce((acc, value, j) => (j === i ? acc : acc * value), 1));
      assertEqual(answer, expected, '自分以外の積');
    },
  },
  {
    id: 'difference-array',
    property: '差分の累積は、各区間加算を愚直に適用した結果と一致する',
    raw: (() => {
      const input = fc.tuple(
        fc.array(fc.integer({ min: -5, max: 5 }), { minLength: 1, maxLength: 8 }),
        fc.array(
          fc.tuple(fc.integer({ min: 0, max: 7 }), fc.integer({ min: 0, max: 7 }), fc.integer({ min: -4, max: 4 })),
          { maxLength: 5 },
        ),
      );
      return mapToText(input, ([nums, updates]) => {
        const n = nums.length;
        const parts = updates.map(([a, b, delta]) => {
          const l = Math.min(a % n, b % n);
          const r = Math.max(a % n, b % n);
          return `${l}-${r}:${delta}`;
        });
        return `${nums.join(', ')} | ${parts.length > 0 ? parts.join(', ') : '-'}`;
      });
    })(),
    parseArgs: (raw) => {
      const [base, updatesPart] = raw.split('|').map((part) => part.trim());
      const nums = parseNumberList(base);
      if (updatesPart === '-') return [nums, []];
      const updates = updatesPart.split(',').map((token): [number, number, number] => {
        const [range, delta] = token.trim().split(':');
        const [l, r] = range.split('-').map(Number);
        return [l, r, Number(delta)];
      });
      return [nums, updates];
    },
    check: ({ args, actual }) => {
      const [nums, updates] = args as [number[], [number, number, number][]];
      const expected = [...nums];
      for (const [l, r, delta] of updates) {
        for (let i = l; i <= r; i++) expected[i] += delta;
      }
      assertEqual(actual, expected, '区間加算の反映');
    },
  },
  {
    id: 'coordinate-compression',
    property: '同じ値は同じ順位、異なる値は大小どおりの順位（0 始まりの連番）になる',
    raw: mapToText(fc.array(fc.integer({ min: -6, max: 6 }), { minLength: 1, maxLength: 8 }), (values) => values.join(', ')),
    check: ({ args, actual }) => {
      const [values] = args as [number[]];
      const ranks = actual as number[];
      const sortedUnique = [...new Set(values)].sort((a, b) => a - b);
      const expected = values.map((value) => sortedUnique.indexOf(value));
      assertEqual(ranks, expected, '順位番号');
      const used = new Set(ranks);
      assertEqual(used.size, sortedUnique.length, '使われた番号の種類数');
      for (let i = 0; i < values.length; i++) {
        for (let j = i + 1; j < values.length; j++) {
          const sameOrder = (values[i] < values[j]) === (ranks[i] < ranks[j]);
          assertTrue(values[i] === values[j] ? ranks[i] === ranks[j] : sameOrder, `大小関係が壊れた: i=${i}, j=${j}`);
        }
      }
    },
  },
  {
    id: 'kadane',
    property: '返す最大部分配列和は、全連続区間の和の最大値と一致する',
    raw: mapToText(fc.array(fc.integer({ min: -9, max: 9 }), { minLength: 1, maxLength: 8 }), (nums) => nums.join(', ')),
    check: ({ args, actual }) => {
      const [nums] = args as [number[]];
      let best = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < nums.length; i++) {
        let sum = 0;
        for (let j = i; j < nums.length; j++) {
          sum += nums[j];
          if (sum > best) best = sum;
        }
      }
      assertEqual(actual, best, '最大部分配列和');
    },
  },
  {
    id: 'kmp-search',
    property: 'LPS を使った探索位置は、素朴な indexOf の最初の一致位置と一致する',
    raw: mapToText(fc.tuple(word(1, 8), word(1, 8)), ([text, pattern]) => `${text} | ${pattern}`),
    check: ({ args, actual }) => {
      const [text, pattern] = args as [string, string];
      assertEqual(actual, text.indexOf(pattern), '最初の一致位置');
    },
  },
  {
    id: 'z-algorithm',
    property: 'z[i] は s と s[i..] の先頭一致長、z[0] は 0 になる',
    raw: mapToText(word(1, 8), (text) => text),
    check: ({ args, actual }) => {
      const [s] = args as [string];
      const expected = s.split('').map((_, i) => {
        if (i === 0) return 0;
        let k = 0;
        while (i + k < s.length && s[k] === s[i + k]) k++;
        return k;
      });
      assertEqual(actual, expected, 'Z 配列');
      const z = actual as number[];
      assertEqual(z.length, s.length, 'Z 配列の長さ');
      z.forEach((value, i) => {
        assertTrue(value >= 0 && value + i <= s.length, `z[${i}] = ${value} が範囲外`);
      });
    },
  },
  {
    id: 'rolling-hash',
    property: '窓ハッシュで絞った探索位置は、文字列比較で確かめた最初の一致位置と一致する',
    raw: word(1, 8).chain((text) =>
      word(1, text.length).chain((pattern) => fc.constant(`${text} | ${pattern}`)),
    ),
    check: ({ args, actual }) => {
      const [text, pattern] = args as [string, string];
      assertTrue(pattern.length <= text.length, `パターンがテキストより長い: ${pattern} / ${text}`);
      const position = actual as number;
      assertEqual(position, text.indexOf(pattern), '最初の一致位置');
      if (position !== -1) assertEqual(text.slice(position, position + pattern.length), pattern, '一致した窓の中身');
    },
  },
];

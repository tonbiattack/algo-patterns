import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, assertUnorderedEqual, mapToText } from '../helpers';

/** 和が 0 になる三つ組の集合を、値の昇順にそろえた数値配列で列挙する（重複なし）。 */
function tripleSums(nums: readonly number[]): number[][] {
  const found = new Set<string>();
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      for (let k = j + 1; k < nums.length; k++) {
        if (nums[i] + nums[j] + nums[k] !== 0) continue;
        found.add(JSON.stringify([nums[i], nums[j], nums[k]].sort((a, b) => a - b)));
      }
    }
  }
  return [...found].map((key) => JSON.parse(key) as number[]);
}

/** 実装が返した三つ組を昇順にそろえ、3 要素の整数組であることを確かめる。 */
function normalizeTriples(value: unknown): number[][] {
  assertTrue(Array.isArray(value), `三つ組の配列でない: ${JSON.stringify(value)}`);
  return (value as unknown[]).map((triple) => {
    assertTrue(
      Array.isArray(triple) && triple.length === 3,
      `3 要素の組でない: ${JSON.stringify(triple)}`,
    );
    const values = triple as number[];
    assertTrue(
      values.every((item) => Number.isInteger(item)),
      `整数でない値を含む: ${JSON.stringify(values)}`,
    );
    return [...values].sort((a, b) => a - b);
  });
}

/** 文字列中の文字の出現回数。 */
function charCounts(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return counts;
}

/** window が need の各文字を必要回数以上含むか。 */
function covers(window: string, need: Map<string, number>): boolean {
  const counts = charCounts(window);
  for (const [ch, required] of need) {
    if ((counts.get(ch) ?? 0) < required) return false;
  }
  return true;
}

/** 置換 k 回で同一文字にできる最長の連続区間の長さ（区間ごとに最頻文字数を数える）。 */
function bestRepeatingLength(text: string, k: number): number {
  let best = 0;
  for (let start = 0; start < text.length; start++) {
    const counts = new Map<string, number>();
    let maxCount = 0;
    for (let end = start; end < text.length; end++) {
      const ch = text[end];
      const next = (counts.get(ch) ?? 0) + 1;
      counts.set(ch, next);
      if (next > maxCount) maxCount = next;
      const length = end - start + 1;
      if (length - maxCount <= k && length > best) best = length;
    }
  }
  return best;
}

/** t の全文字を必要回数含む s の最短部分文字列の長さ（無ければ Infinity）。 */
function shortestCoveringLength(s: string, t: string): number {
  const need = charCounts(t);
  let best = Number.POSITIVE_INFINITY;
  for (let start = 0; start < s.length; start++) {
    for (let end = start + 1; end <= s.length; end++) {
      const length = end - start;
      if (length >= best) break;
      if (covers(s.slice(start, end), need)) {
        best = length;
        break;
      }
    }
  }
  return best;
}

export const arrayStringE: PropertySpec[] = [
  {
    id: '3sum',
    property: '返した三つ組は重複がなく、和が 0 になる全三つ組の集合と一致する',
    raw: mapToText(
      fc.array(fc.integer({ min: -5, max: 5 }), { minLength: 3, maxLength: 8 }),
      (nums) => [...nums].sort((a, b) => a - b).join(', '),
    ),
    check: ({ args, actual }) => {
      const nums = args[0] as number[];
      const expected = tripleSums(nums);
      const triples = normalizeTriples(actual);

      const keys = triples.map((triple) => JSON.stringify(triple));
      assertTrue(
        new Set(keys).size === keys.length,
        `同じ三つ組を重複して返した: ${JSON.stringify(triples)}`,
      );
      assertUnorderedEqual(triples, expected, `nums=${JSON.stringify(nums)} の三つ組集合が違う`);
    },
  },
  {
    id: 'container-with-most-water',
    property: '返した面積は 2 本の組で作れる面積の最大値と一致する',
    raw: mapToText(
      fc.array(fc.integer({ min: 0, max: 10 }), { minLength: 2, maxLength: 8 }),
      (heights) => heights.join(', '),
    ),
    check: ({ args, actual }) => {
      const heights = args[0] as number[];
      let expected = 0;
      for (let i = 0; i < heights.length; i++) {
        for (let j = i + 1; j < heights.length; j++) {
          const area = (j - i) * Math.min(heights[i], heights[j]);
          if (area > expected) expected = area;
        }
      }
      assertEqual(actual, expected, `最大面積が違う: height=${JSON.stringify(heights)}`);
    },
  },
  {
    id: 'trapping-rain-water',
    property: '返した水量は各位置の左右最大高から求めた総水量と一致する',
    raw: mapToText(
      fc.array(fc.integer({ min: 0, max: 8 }), { minLength: 1, maxLength: 8 }),
      (heights) => heights.join(', '),
    ),
    check: ({ args, actual }) => {
      const heights = args[0] as number[];
      let expected = 0;
      for (let i = 0; i < heights.length; i++) {
        let leftMax = 0;
        for (let j = 0; j <= i; j++) leftMax = Math.max(leftMax, heights[j]);
        let rightMax = 0;
        for (let j = i; j < heights.length; j++) rightMax = Math.max(rightMax, heights[j]);
        expected += Math.min(leftMax, rightMax) - heights[i];
      }
      assertEqual(actual, expected, `たまる水の総量が違う: height=${JSON.stringify(heights)}`);
    },
  },
  {
    id: 'best-time-to-buy-and-sell-stock',
    property: '返した利益は前で買って後で売る全組の差益の最大値と一致する',
    raw: mapToText(
      fc.array(fc.integer({ min: 0, max: 10 }), { minLength: 1, maxLength: 8 }),
      (prices) => prices.join(', '),
    ),
    check: ({ args, actual }) => {
      const prices = args[0] as number[];
      let expected = 0;
      for (let buy = 0; buy < prices.length; buy++) {
        for (let sell = buy + 1; sell < prices.length; sell++) {
          const profit = prices[sell] - prices[buy];
          if (profit > expected) expected = profit;
        }
      }
      assertEqual(actual, expected, `最大利益が違う: prices=${JSON.stringify(prices)}`);
    },
  },
  {
    id: 'longest-repeating-character-replacement',
    property: '返した長さは置換 k 回で同一文字にできる最長連続区間の長さと一致する',
    raw: fc
      .array(fc.constantFrom('A', 'B', 'C'), { minLength: 1, maxLength: 7 })
      .chain((chars) => {
        const text = chars.join('');
        return fc
          .integer({ min: 0, max: Math.min(3, text.length) })
          .chain((k) => fc.constant(`${text} | ${k}`));
      }),
    check: ({ args, actual }) => {
      const [text, k] = args as [string, number];
      assertTrue(Number.isInteger(k) && k >= 0, `k が不正: ${String(k)}`);
      const expected = bestRepeatingLength(text, k);
      assertEqual(actual, expected, `置換 ${k} 回の最長長さが違う: s=${JSON.stringify(text)}`);
    },
  },
  {
    id: 'minimum-window-substring',
    property: '返した文字列は t を必要回数含む s の部分文字列で、その長さが最短である',
    raw: fc
      .array(fc.constantFrom('A', 'B', 'C'), { minLength: 1, maxLength: 7 })
      .chain((chars) => {
        const s = chars.join('');
        return fc
          .array(fc.constantFrom('A', 'B', 'C'), { minLength: 1, maxLength: 3 })
          .chain((target) => fc.constant(`${s} | ${target.join('')}`));
      }),
    check: ({ args, actual }) => {
      const [s, t] = args as [string, string];
      const expected = shortestCoveringLength(s, t);
      const answer = actual as string;

      if (expected === Number.POSITIVE_INFINITY) {
        assertEqual(answer, '', `t を含む窓が無いのに空文字でない: s=${JSON.stringify(s)} t=${JSON.stringify(t)}`);
        return;
      }

      assertTrue(
        typeof answer === 'string' && answer.length === expected,
        `最短長が違う: 期待 ${expected} だが ${JSON.stringify(answer)} (s=${JSON.stringify(s)} t=${JSON.stringify(t)})`,
      );
      assertTrue(
        s.includes(answer),
        `s の連続部分文字列でない: ${JSON.stringify(answer)} (s=${JSON.stringify(s)})`,
      );
      assertTrue(
        covers(answer, charCounts(t)),
        `t の全文字を必要回数含まない: ${JSON.stringify(answer)} (t=${JSON.stringify(t)})`,
      );
    },
  },
];

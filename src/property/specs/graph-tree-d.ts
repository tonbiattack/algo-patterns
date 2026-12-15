import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual } from '../helpers';

function intList(minLen: number, maxLen: number, min: number, max: number): fc.Arbitrary<number[]> {
  return fc.array(fc.integer({ min, max }), { minLength: minLen, maxLength: maxLen });
}

function sortedList(minLen: number, maxLen: number): fc.Arbitrary<number[]> {
  return intList(minLen, maxLen, 0, 20).map((values) => [...values].sort((a, b) => a - b));
}

const listRaw: fc.Arbitrary<string> = intList(0, 6, -10, 10).map((values) => values.join(', '));

const mergeTwoRaw: fc.Arbitrary<string> = fc
  .tuple(sortedList(0, 5), sortedList(0, 5))
  .map(([left, right]) => `${left.join(', ')} | ${right.join(', ')}`);

const cycleRaw: fc.Arbitrary<string> = intList(1, 8, -10, 10).chain((values) =>
  fc.integer({ min: -1, max: values.length - 1 }).map((pos) => `${values.join(', ')} | ${pos}`),
);

const addTwoRaw: fc.Arbitrary<string> = fc
  .tuple(
    fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 5 }),
    fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 5 }),
  )
  .map(([left, right]) => `${left.join(', ')} | ${right.join(', ')}`);

const duplicateRaw: fc.Arbitrary<string> = fc.integer({ min: 1, max: 8 }).chain((n) => {
  const base = Array.from({ length: n }, (_, index) => index + 1);
  return fc
    .tuple(
      fc.integer({ min: 1, max: n }),
      fc.integer({ min: 0, max: n - 1 }),
      fc.array(fc.integer({ min: 0, max: 10000 }), { minLength: n + 1, maxLength: n + 1 }),
    )
    .map(([duplicate, position, keys]) => {
      const values = [...base];
      values.splice(position, 0, duplicate);
      const shuffled = values
        .map((value, index) => ({ value, key: keys[index] }))
        .sort((a, b) => a.key - b.key)
        .map((entry) => entry.value);
      return shuffled.join(', ');
    });
});

const lruRaw: fc.Arbitrary<string> = fc.integer({ min: 1, max: 4 }).chain((capacity) =>
  fc
    .array(
      fc.oneof(
        fc
          .tuple(fc.integer({ min: 0, max: 5 }), fc.integer({ min: -5, max: 20 }))
          .map(([key, value]) => `put ${key} ${value}`),
        fc.integer({ min: 0, max: 5 }).map((key) => `get ${key}`),
      ),
      { minLength: 1, maxLength: 12 },
    )
    .map((ops) => `${capacity} | ${ops.join(', ')}`),
);

const mergeKRaw: fc.Arbitrary<string> = fc
  .array(sortedList(0, 4), { minLength: 2, maxLength: 4 })
  .filter((lists) => lists.some((list) => list.length > 0))
  .map((lists) => lists.map((list) => list.join(' ')).join(' | '));

const reverseKRaw: fc.Arbitrary<string> = fc
  .tuple(fc.array(fc.integer({ min: 0, max: 20 }), { minLength: 1, maxLength: 8 }), fc.integer({ min: 1, max: 4 }))
  .map(([values, k]) => `${values.join(' ')} | ${k}`);

function reorderRef(values: readonly number[]): number[] {
  const result: number[] = [];
  let left = 0;
  let right = values.length - 1;
  while (left <= right) {
    result.push(values[left]);
    if (left !== right) result.push(values[right]);
    left += 1;
    right -= 1;
  }
  return result;
}

function addTwoRef(left: readonly number[], right: readonly number[]): number[] {
  const n = Math.max(left.length, right.length);
  const digits: number[] = [];
  let carry = 0;
  for (let i = 0; i < n || carry > 0; i += 1) {
    const sum = (left[i] ?? 0) + (right[i] ?? 0) + carry;
    digits.push(sum % 10);
    carry = Math.floor(sum / 10);
  }
  return digits;
}

function lruRef(raw: string): number[] {
  const [capacityPart, opsPart] = raw.split('|').map((part) => part.trim());
  const capacity = Number(capacityPart);
  const cache = new Map<number, number>();
  const output: number[] = [];
  for (const token of opsPart.split(',').map((part) => part.trim())) {
    const parts = token.split(/\s+/);
    const key = Number(parts[1]);
    if (parts[0] === 'put') {
      cache.delete(key);
      cache.set(key, Number(parts[2]));
      if (cache.size > capacity) {
        const oldest = cache.keys().next().value as number;
        cache.delete(oldest);
      }
    } else if (cache.has(key)) {
      const value = cache.get(key)!;
      cache.delete(key);
      cache.set(key, value);
      output.push(value);
    } else {
      output.push(-1);
    }
  }
  return output;
}

function reverseKRef(values: readonly number[], k: number): number[] {
  const result = [...values];
  for (let start = 0; start + k <= result.length; start += k) {
    const chunk = result.slice(start, start + k).reverse();
    for (let i = 0; i < k; i += 1) result[start + i] = chunk[i];
  }
  return result;
}

function copyRandomRef(raw: string): Array<{ value: number; random: number | null }> {
  const [left, right] = raw.split('|').map((part) => part.trim());
  const values = left.split(/[\s,]+/).filter(Boolean).map(Number);
  const randoms = right.split(/[\s,]+/).filter(Boolean).map(Number);
  return values.map((value, index) => ({ value, random: randoms[index] === -1 ? null : randoms[index] }));
}

export const graphTreeD: PropertySpec[] = [
  {
    id: 'reverse-linked-list',
    property: '反転した連結リストの値列は入力の逆順と一致する',
    raw: listRaw,
    check: ({ raw, actual }) => {
      const values = raw.split(',').filter((part) => part.trim() !== '').map((part) => Number(part.trim()));
      assertEqual(actual, [...values].reverse(), '反転後の値列');
    },
  },
  {
    id: 'merge-two-sorted-lists',
    property: '2 本の昇順リストをまとめた結果は全体を並べ替えた列と一致する',
    raw: mergeTwoRaw,
    check: ({ raw, actual }) => {
      const [left, right] = raw.split('|').map((part) =>
        part
          .split(',')
          .map((token) => token.trim())
          .filter(Boolean)
          .map(Number),
      );
      const merged = [...left, ...right].sort((a, b) => a - b);
      assertEqual(actual, merged, 'マージ後の値列');
    },
  },
  {
    id: 'linked-list-cycle',
    property: '循環があることと cyclePos が 0 以上であることが同値',
    raw: cycleRaw,
    parseOutput: (output) => output.trim() === 'true',
    check: ({ raw, actual }) => {
      const [, posPart] = raw.split('|');
      assertEqual(actual, Number(posPart.trim()) >= 0, '循環の有無');
    },
  },
  {
    id: 'reorder-list',
    property: '並べ替えた連結リストは両端から交互に取った列と一致する',
    raw: listRaw,
    check: ({ raw, actual }) => {
      const values = raw.split(',').filter((part) => part.trim() !== '').map((part) => Number(part.trim()));
      assertEqual(actual, reorderRef(values), '並べ替え後の値列');
    },
  },
  {
    id: 'remove-nth-node-from-end-of-list',
    property: '末尾から n 番目のノードを除いた列は単純な添字の除去と一致する',
    raw: fc
      .array(fc.integer({ min: -10, max: 20 }), { minLength: 1, maxLength: 8 })
      .chain((values) =>
        fc.integer({ min: 1, max: values.length }).map((n) => `${values.join(', ')} | ${n}`),
      ),
    check: ({ raw, actual }) => {
      const [valuesPart, nPart] = raw.split('|');
      const values = valuesPart.split(',').map((part) => Number(part.trim()));
      const n = Number(nPart.trim());
      const kept = values.filter((_, index) => index !== values.length - n);
      assertEqual(actual, kept, '削除後の値列');
    },
  },
  {
    id: 'copy-list-with-random-pointer',
    property: '複製したリストは値とランダム参照のインデックスを入力どおりに保つ',
    raw: fc.integer({ min: 1, max: 6 }).chain((length) =>
      fc
        .tuple(
          fc.array(fc.integer({ min: -5, max: 20 }), { minLength: length, maxLength: length }),
          fc.array(fc.integer({ min: -1, max: length - 1 }), { minLength: length, maxLength: length }),
        )
        .map(([values, randoms]) => `${values.join(', ')} | ${randoms.join(', ')}`),
    ),
    parseOutput: (output) => {
      const result: Array<{ value: number; random: number | null }> = [];
      const pattern = /\[(-?\d+),r:(null|-?\d+)\]/g;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(output)) !== null) {
        result.push({ value: Number(match[1]), random: match[2] === 'null' ? null : Number(match[2]) });
      }
      return result;
    },
    check: ({ raw, actual }) => {
      assertEqual(actual, copyRandomRef(raw), '複製リストの値とランダム参照');
    },
  },
  {
    id: 'add-two-numbers',
    property: '逆順に並んだ 2 数の和の桁列は独立な筆算と一致する',
    raw: addTwoRaw,
    check: ({ raw, actual }) => {
      const [left, right] = raw.split('|').map((part) =>
        part
          .split(',')
          .map((token) => token.trim())
          .filter(Boolean)
          .map(Number),
      );
      assertEqual(actual, addTwoRef(left, right), '和の桁列');
    },
  },
  {
    id: 'find-the-duplicate-number',
    property: '重複して現れる値は値の出現回数を数えた重複値と一致する',
    raw: duplicateRaw,
    check: ({ raw, actual }) => {
      const values = raw.split(',').map((part) => Number(part.trim()));
      const counts = new Map<number, number>();
      for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
      const duplicate = [...counts.entries()].find(([, count]) => count > 1)?.[0];
      assertEqual(actual, duplicate, '重複値');
    },
  },
  {
    id: 'lru-cache',
    property: 'get の結果列は挿入順 Map による独立シミュレーションと一致する',
    raw: lruRaw,
    parseOutput: (output) =>
      output
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(Number),
    check: ({ raw, actual }) => {
      assertEqual(actual, lruRef(raw), 'get の結果列');
    },
  },
  {
    id: 'merge-k-sorted-lists',
    property: '複数リストのマージ結果は全要素を平坦化して並べ替えた列と一致する',
    raw: mergeKRaw,
    check: ({ raw, actual }) => {
      const merged = raw
        .split('|')
        .flatMap((part) =>
          part
            .split(/\s+/)
            .filter(Boolean)
            .map(Number),
        )
        .sort((a, b) => a - b);
      assertEqual(actual, merged, 'マージ後の値列');
    },
  },
  {
    id: 'reverse-nodes-in-k-group',
    property: 'k 個ずつの反転結果は k 要素の区間ごとに逆順にした列と一致する',
    raw: reverseKRaw,
    check: ({ raw, actual }) => {
      const [valuesPart, kPart] = raw.split('|');
      const values = valuesPart
        .split(/\s+/)
        .filter(Boolean)
        .map(Number);
      assertEqual(actual, reverseKRef(values, Number(kPart.trim())), '反転後の値列');
    },
  },
];

import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText, parseNumberList, sortedNumbers } from '../helpers';

type StackOp =
  | { kind: 'push'; value: number }
  | { kind: 'pop' }
  | { kind: 'top' }
  | { kind: 'getMin' };

/** 区間集合の最大非重複選択数（終了時刻順の DP による独立参照実装）。 */
function maxNonOverlapping(pairs: number[][]): number {
  const sorted = [...pairs].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const n = sorted.length;
  const dp: number[] = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i += 1) {
    const start = sorted[i - 1][0];
    let prev = 0;
    for (let j = i - 1; j >= 1; j -= 1) {
      if (sorted[j - 1][1] <= start) {
        prev = j;
        break;
      }
    }
    dp[i] = Math.max(dp[i - 1], dp[prev] + 1);
  }
  return dp[n];
}

/** 括弧列が正しく対応しているか（自前のスタック実装）。 */
function isBalanced(s: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      continue;
    }
    if (stack.length === 0 || stack[stack.length - 1] !== pairs[ch]) return false;
    stack.pop();
  }
  return stack.length === 0;
}

export const searchStackB: PropertySpec[] = [
  {
    id: 'interval-scheduling',
    property: '選べる区間の最大数は非重複な部分集合の最大基数に一致する',
    raw: mapToText(
      fc.array(fc.tuple(fc.integer({ min: 0, max: 20 }), fc.integer({ min: 0, max: 20 })), {
        minLength: 1,
        maxLength: 6,
      }),
      (pairs) => pairs.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`).join(', '),
    ),
    check: ({ actual, args }) => {
      const [pairs] = args as [number[][]];
      assertEqual(actual, maxNonOverlapping(pairs), '最大選択数');
    },
  },
  {
    id: 'valid-parentheses',
    property: '有効判定は独立実装の括弧対応検査と一致する',
    raw: fc.string({ unit: fc.constantFrom(...'()[]{}'.split('')), minLength: 1, maxLength: 12 }),
    check: ({ actual, args }) => {
      const [s] = args as [string];
      assertTrue(typeof actual === 'boolean', `真偽値でない: ${String(actual)}`);
      assertEqual(actual, isBalanced(s), `括弧列 ${s} の判定`);
    },
  },
  {
    id: 'sliding-window-max',
    property: '各窓の最大値が全窓の素朴な最大値列と一致する',
    raw: fc
      .array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 })
      .chain((nums) => mapToText(fc.integer({ min: 1, max: nums.length }), (k) => `${nums.join(', ')} | ${k}`)),
    parseArgs: (raw) => {
      const [list, k] = raw.split('|');
      return [parseNumberList(list), Number(k.trim())];
    },
    parseOutput: (output) => JSON.parse(output),
    check: ({ actual, args }) => {
      const [nums, k] = args as [number[], number];
      const expected: number[] = [];
      for (let i = 0; i + k <= nums.length; i += 1) {
        expected.push(Math.max(...nums.slice(i, i + k)));
      }
      assertEqual(actual, expected, '各窓の最大値');
    },
  },
  {
    id: 'quickselect-kth',
    property: '返る値は 1 始まり k 番目の小さい値（ソート後の nums[k-1]）と一致する',
    raw: fc
      .array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 })
      .chain((nums) => mapToText(fc.integer({ min: 1, max: nums.length }), (k) => `${nums.join(', ')} | ${k}`)),
    parseArgs: (raw) => {
      const [list, k] = raw.split('|');
      return [parseNumberList(list), Number(k.trim())];
    },
    check: ({ actual, args }) => {
      const [nums, k] = args as [number[], number];
      const expected = sortedNumbers(nums)[k - 1];
      assertEqual(actual, expected, `k=${k} 番目に小さい値`);
    },
  },
  {
    id: 'segment-tree',
    property: '区間最大クエリの結果が配列の該当範囲の最大値と一致する',
    raw: fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 }).chain((nums) => {
      const n = nums.length;
      return mapToText(
        fc.tuple(fc.integer({ min: 0, max: n - 1 }), fc.integer({ min: 0, max: n - 1 })),
        ([a, b]) => `${nums.join(', ')} | ${Math.min(a, b)};${Math.max(a, b)}`,
      );
    }),
    parseArgs: (raw) => {
      const [list, query] = raw.split('|');
      const [left, right] = query.split(';');
      return [parseNumberList(list), Number(left.trim()), Number(right.trim())];
    },
    parseOutput: (output) => Number(output),
    check: ({ actual, args }) => {
      const [nums, left, right] = args as [number[], number, number];
      const expected = Math.max(...nums.slice(left, right + 1));
      assertEqual(actual, expected, `[${left}, ${right}] の最大値`);
    },
  },
  {
    id: 'sparse-table',
    property: '区間最小クエリの結果が配列の該当範囲の最小値と一致する',
    raw: fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 1, maxLength: 8 }).chain((nums) => {
      const n = nums.length;
      return mapToText(
        fc.tuple(fc.integer({ min: 0, max: n - 1 }), fc.integer({ min: 0, max: n - 1 })),
        ([a, b]) => `${nums.join(', ')} | ${Math.min(a, b)} | ${Math.max(a, b)}`,
      );
    }),
    check: ({ actual, args }) => {
      const [nums, left, right] = args as [number[], number, number];
      const expected = Math.min(...nums.slice(left, right + 1));
      assertEqual(actual, expected, `[${left}, ${right}] の最小値`);
    },
  },
  {
    id: 'ternary-search',
    property: '返す添字は単峰列の最大値の位置と一致する',
    raw: fc.integer({ min: 3, max: 8 }).chain((n) =>
      mapToText(
        fc.tuple(
          fc.integer({ min: 1, max: n - 2 }),
          fc.array(fc.integer({ min: 1, max: 2 }), { minLength: n - 1, maxLength: n - 1 }),
        ),
        ([peak, deltas]) => {
          const nums = [0];
          for (let i = 1; i < n; i += 1) {
            nums.push(i <= peak ? nums[i - 1] + deltas[i - 1] : nums[i - 1] - deltas[i - 1]);
          }
          return nums.join(', ');
        },
      ),
    ),
    check: ({ actual, args }) => {
      const [nums] = args as [number[]];
      const expected = nums.indexOf(Math.max(...nums));
      assertTrue(typeof actual === 'number' && Number.isInteger(actual), `整数の添字でない: ${String(actual)}`);
      assertEqual(actual, expected, '最大値の添字');
    },
  },
  {
    id: 'min-stack',
    property: 'top と getMin の出力列がスタックの素直な参照実装と一致する',
    raw: mapToText(
      fc.tuple(
        fc.array(fc.integer({ min: 0, max: 4 }), { minLength: 1, maxLength: 8 }),
        fc.array(fc.integer({ min: -20, max: 20 }), { minLength: 8, maxLength: 8 }),
      ),
      ([decisions, values]) => {
        let depth = 0;
        const lines: string[] = [];
        decisions.forEach((d, i) => {
          if (depth === 0 || d === 0 || d === 4) {
            lines.push(`push ${values[i]}`);
            depth += 1;
          } else if (d === 1) {
            lines.push('pop');
            depth -= 1;
          } else if (d === 2) {
            lines.push('top');
          } else {
            lines.push('getMin');
          }
        });
        return lines.join('\n');
      },
    ),
    parseArgs: (raw) => {
      const ops: StackOp[] = raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line) => {
          const [cmd, arg] = line.split(/\s+/);
          if (cmd === 'push') return { kind: 'push' as const, value: Number(arg) };
          if (cmd === 'pop') return { kind: 'pop' as const };
          if (cmd === 'top') return { kind: 'top' as const };
          return { kind: 'getMin' as const };
        });
      return [ops];
    },
    parseOutput: (output) => (output.trim() === '' ? [] : output.trim().split(',').map(Number)),
    check: ({ actual, args }) => {
      const [ops] = args as [StackOp[]];
      const stack: number[] = [];
      const mins: number[] = [];
      const expected: number[] = [];
      for (const op of ops) {
        if (op.kind === 'push') {
          stack.push(op.value);
          mins.push(mins.length === 0 ? op.value : Math.min(mins[mins.length - 1], op.value));
        } else if (op.kind === 'pop') {
          stack.pop();
          mins.pop();
        } else if (op.kind === 'top') {
          expected.push(stack[stack.length - 1]);
        } else {
          expected.push(mins[mins.length - 1]);
        }
      }
      assertEqual(actual, expected, 'top/getMin の出力列');
    },
  },
];

import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, mapToText } from '../helpers';

/** 独立参照: 重複を除いた全順列を列挙して辞書順に並べる（要素数 6 以下を想定）。 */
function sortedPermutations(nums: readonly number[]): string[] {
  const results = new Set<string>();
  const used = new Array<boolean>(nums.length).fill(false);
  const current: number[] = [];
  const walk = (): void => {
    if (current.length === nums.length) {
      results.add(current.join(','));
      return;
    }
    for (let i = 0; i < nums.length; i += 1) {
      if (used[i]) continue;
      used[i] = true;
      current.push(nums[i]);
      walk();
      current.pop();
      used[i] = false;
    }
  };
  walk();
  return [...results].sort((a, b) => {
    const x = a.split(',').map(Number);
    const y = b.split(',').map(Number);
    for (let i = 0; i < x.length; i += 1) {
      if (x[i] !== y[i]) return x[i] - y[i];
    }
    return 0;
  });
}

/** 独立参照: 次の辞書順の順列（存在しなければ最小の昇順）。 */
function nextPermutationRef(nums: readonly number[]): number[] {
  const sorted = [...nums].sort((a, b) => a - b);
  const perms = sortedPermutations(sorted);
  const key = nums.join(',');
  const index = perms.indexOf(key);
  const nextKey = perms[(index + 1) % perms.length];
  return nextKey.split(',').map(Number);
}

/** 過半数要素が存在する配列を生成する。 */
function majorityInput(): fc.Arbitrary<string> {
  return fc
    .tuple(
      fc.integer({ min: 0, max: 4 }),
      fc.integer({ min: 1, max: 12 }),
      fc.array(fc.integer({ min: 0, max: 4 }), { minLength: 8, maxLength: 8 }),
    )
    .chain(([major, length, fillers]) => {
      const majorCount = Math.floor(length / 2) + 1;
      const values: number[] = [];
      for (let i = 0; i < majorCount; i += 1) values.push(major);
      const others = length - majorCount;
      for (let i = 0; i < others; i += 1) values.push(fillers[i]);
      return fc.constant(values.join(', '));
    });
}

const BASE_SUDOKU = Array.from({ length: 9 }, (_, r) =>
  Array.from({ length: 9 }, (_, c) => String(((r * 3 + Math.floor(r / 3) + c) % 9) + 1)),
);

/** 独立参照: 9x9 盤面が数独のルールを満たすか。 */
function validSudokuRef(board: readonly string[][]): boolean {
  for (let r = 0; r < 9; r += 1) {
    const seen = new Set<string>();
    for (let c = 0; c < 9; c += 1) {
      const cell = board[r][c];
      if (cell === '.') continue;
      if (seen.has(cell)) return false;
      seen.add(cell);
    }
  }
  for (let c = 0; c < 9; c += 1) {
    const seen = new Set<string>();
    for (let r = 0; r < 9; r += 1) {
      const cell = board[r][c];
      if (cell === '.') continue;
      if (seen.has(cell)) return false;
      seen.add(cell);
    }
  }
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const seen = new Set<string>();
      for (let r = br; r < br + 3; r += 1) {
        for (let c = bc; c < bc + 3; c += 1) {
          const cell = board[r][c];
          if (cell === '.') continue;
          if (seen.has(cell)) return false;
          seen.add(cell);
        }
      }
    }
  }
  return true;
}

/** 入力から数独の盤面を作る（spec の参照用）。 */
function parseSudoku(raw: string): string[][] {
  return raw
    .trim()
    .split('\n')
    .map((line) => line.trim().split(''));
}

const validSudokuArb: fc.Arbitrary<string> = fc
  .array(fc.boolean(), { minLength: 81, maxLength: 81 })
  .map((keep) => {
    const rows: string[] = [];
    for (let r = 0; r < 9; r += 1) {
      let row = '';
      for (let c = 0; c < 9; c += 1) row += keep[r * 9 + c] ? BASE_SUDOKU[r][c] : '.';
      rows.push(row);
    }
    return rows.join('\n');
  });

const randomSudokuArb = mapToText(
  fc.array(fc.constantFrom('.', '.', '.', '1', '2', '3', '4', '5', '6', '7', '8', '9'), {
    minLength: 81,
    maxLength: 81,
  }),
  (cells) => {
    const rows: string[] = [];
    for (let r = 0; r < 9; r += 1) rows.push(cells.slice(r * 9, r * 9 + 9).join(''));
    return rows.join('\n');
  },
);

export const arrayStringD: PropertySpec[] = [
  {
    id: 'next-permutation',
    property: '辞書順で次の順列になり、最後の順列なら昇順に戻る（要素の多重集合は不変）',
    raw: mapToText(
      fc.array(fc.integer({ min: -3, max: 3 }), { minLength: 1, maxLength: 5 }),
      (nums) => nums.join(', '),
    ),
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((part) => Number(part.trim()));
      const expected = nextPermutationRef(nums);
      assertEqual(actual, expected, '次の順列');
      assertEqual(
        [...(actual as number[])].sort((a, b) => a - b),
        [...nums].sort((a, b) => a - b),
        '多重集合',
      );
    },
  },
  {
    id: 'majority-element',
    property: '過半数要素（一意）を返す',
    raw: majorityInput(),
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((part) => Number(part.trim()));
      const counts = new Map<number, number>();
      for (const value of nums) counts.set(value, (counts.get(value) ?? 0) + 1);
      const majorities = [...counts.entries()].filter(([, count]) => count > nums.length / 2);
      assertEqual(majorities.length, 1, '過半数要素の一意性');
      assertEqual(actual, majorities[0][0], '過半数要素');
    },
  },
  {
    id: 'contains-duplicate',
    property: '重複の有無は Set による一意数の比較と一致',
    raw: mapToText(
      fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 14 }),
      (nums) => nums.join(', '),
    ),
    check: ({ raw, actual }) => {
      const nums = raw.split(',').map((part) => Number(part.trim()));
      assertEqual(actual, new Set(nums).size !== nums.length, '重複の有無');
    },
  },
  {
    id: 'valid-anagram',
    property: '文字の出現回数が一致するかは文字列のソート結果と一致',
    raw: mapToText(
      fc.tuple(
        fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength: 0, maxLength: 8 }),
        fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength: 0, maxLength: 8 }),
      ),
      ([s, t]) => `${s} | ${t}`,
    ),
    check: ({ raw, actual }) => {
      const [sPart, tPart] = raw.split('|');
      const s = [...sPart.trim()].sort().join('');
      const t = [...tPart.trim()].sort().join('');
      assertEqual(actual, s === t, 'アナグラムか');
    },
  },
  {
    id: 'encode-and-decode-strings',
    property: '任意の文字列配列をエンコードしてデコードすると元に戻り、境界文字 # を含んでも壊れない',
    raw: mapToText(
      fc.array(
        fc.string({ unit: fc.constantFrom('a', 'b', '#', '1', '|', ':'), minLength: 0, maxLength: 4 }),
        { minLength: 0, maxLength: 5 },
      ),
      (strs) => JSON.stringify(strs),
    ),
    parseOutput: (output) => {
      const index = output.indexOf(' => ');
      const encoded = index >= 0 ? output.slice(0, index) : output;
      const rest = index >= 0 ? output.slice(index + 4) : '[]';
      let decoded: string[];
      if (rest === '[]') decoded = [];
      else {
        const inner = rest.slice(1, -1);
        decoded = inner.split('", "').map((part) => part.replace(/^"/, '').replace(/"$/, ''));
      }
      return { encoded, decoded };
    },
    check: ({ raw, actual }) => {
      const strs = JSON.parse(raw) as string[];
      const value = actual as { encoded: string; decoded: string[] };
      assertEqual(value.decoded, strs, 'デコード結果');
      const expectedEncoded = strs.map((s) => `${s.length}#${s}`).join('');
      assertEqual(value.encoded, expectedEncoded, 'エンコード結果');
    },
  },
  {
    id: 'valid-sudoku',
    property: '数独の妥当性は行・列・3x3 ブロックの重複検査と一致',
    raw: fc.oneof(validSudokuArb, randomSudokuArb),
    parseOutput: (output) => output.trim() === 'true',
    check: ({ raw, actual }) => {
      const board = parseSudoku(raw);
      assertEqual(actual, validSudokuRef(board), '数独の妥当性');
    },
  },
  {
    id: 'longest-consecutive-sequence',
    property: '連続する整数列の最長の長さはソート後の走査と一致',
    raw: mapToText(
      fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 1, maxLength: 14 }),
      (nums) => nums.join(', '),
    ),
    check: ({ raw, actual }) => {
      const nums =
        raw.trim() === '' ? [] : raw.split(',').map((part) => Number(part.trim()));
      const unique = [...new Set(nums)].sort((a, b) => a - b);
      let best = 0;
      let run = 0;
      for (let i = 0; i < unique.length; i += 1) {
        run = i > 0 && unique[i] === unique[i - 1] + 1 ? run + 1 : 1;
        best = Math.max(best, run);
      }
      assertTrue(Number.isInteger(actual), '整数でない');
      assertEqual(actual, best, '最長連続列の長さ');
    },
  },
];

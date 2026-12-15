import fc from 'fast-check';
import type { PropertySpec } from '../types';
import { assertEqual, assertTrue, assertUnorderedEqual, mapToText, parseNumberList } from '../helpers';

/** 独立参照: 括弧文字列が正しいか（最後まで負にならず、合計 0）。 */
function isBalanced(parens: string): boolean {
  let depth = 0;
  for (const ch of parens) {
    depth += ch === '(' ? 1 : ch === ')' ? -1 : 0;
    if (depth < 0) return false;
  }
  return depth === 0;
}

/** 独立参照: 長さ 2n のすべての括弧文字列から正しいものを列挙（総当たり）。 */
function allBalancedParens(n: number): string[] {
  const result: string[] = [];
  const length = 2 * n;
  for (let mask = 0; mask < 1 << length; mask += 1) {
    let text = '';
    for (let i = 0; i < length; i += 1) {
      text += mask & (1 << i) ? '(' : ')';
    }
    if (isBalanced(text)) result.push(text);
  }
  return result.sort();
}

/** 独立参照: 電話番号の文字割り当て（教材コードを見ずに問題設定から定義）。 */
const PHONE_LETTERS: Record<string, string[]> = {
  '2': ['a', 'b', 'c'],
  '3': ['d', 'e', 'f'],
  '4': ['g', 'h', 'i'],
  '5': ['j', 'k', 'l'],
  '6': ['m', 'n', 'o'],
  '7': ['p', 'q', 'r', 's'],
  '8': ['t', 'u', 'v'],
  '9': ['w', 'x', 'y', 'z'],
};

/** 独立参照: 数字列から作れる文字列のすべて（直積）。 */
function phoneCombinations(digits: string): string[] {
  let result = [''];
  for (const digit of digits) {
    const next: string[] = [];
    for (const prefix of result) {
      for (const letter of PHONE_LETTERS[digit]) next.push(prefix + letter);
    }
    result = next;
  }
  return result;
}

/** 独立参照: N クイーンのすべての解を全順列の検査で求める。 */
function allQueens(n: number): string[][] {
  const result: string[][] = [];
  const columns = Array.from({ length: n }, (_, i) => i);
  const permute = (start: number): void => {
    if (start === n) {
      for (let r = 0; r < n; r += 1) {
        for (let s = r + 1; s < n; s += 1) {
          if (Math.abs(columns[r] - columns[s]) === s - r) return;
        }
      }
      const board = columns.map((col) => {
        const row = new Array<string>(n).fill('.');
        row[col] = 'Q';
        return row.join('');
      });
      result.push(board);
      return;
    }
    for (let i = start; i < n; i += 1) {
      [columns[start], columns[i]] = [columns[i], columns[start]];
      permute(start + 1);
      [columns[start], columns[i]] = [columns[i], columns[start]];
    }
  };
  permute(0);
  return result;
}

/** 独立参照: 単語検索（DFS 全探索）。 */
function wordSearchExists(board: readonly string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const used: boolean[][] = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  const walk = (r: number, c: number, index: number): boolean => {
    if (board[r][c] !== word[index]) return false;
    if (index === word.length - 1) return true;
    used[r][c] = true;
    for (const [dr, dc] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || used[nr][nc]) continue;
      if (walk(nr, nc, index + 1)) {
        used[r][c] = false;
        return true;
      }
    }
    used[r][c] = false;
    return false;
  };
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (walk(r, c, 0)) return true;
    }
  }
  return false;
}

/** 独立参照: 文字列をラベルごとに分割したサイズの列。 */
function partitionLabelsRef(s: string): number[] {
  const last = new Map<string, number>();
  for (let i = 0; i < s.length; i += 1) last.set(s[i], i);
  const sizes: number[] = [];
  let start = 0;
  let end = 0;
  for (let i = 0; i < s.length; i += 1) {
    end = Math.max(end, last.get(s[i]) ?? i);
    if (i === end) {
      sizes.push(end - start + 1);
      start = i + 1;
    }
  }
  return sizes;
}

/** 独立参照: 三つ組の部分集合をすべて試し、成分ごとの最大が target と一致するか。 */
function mergeTripletsBrute(
  triplets: readonly number[][],
  target: readonly number[],
): boolean {
  for (let mask = 1; mask < 1 << triplets.length; mask += 1) {
    const merged = [0, 0, 0];
    for (let i = 0; i < triplets.length; i += 1) {
      if (mask & (1 << i)) {
        for (let j = 0; j < 3; j += 1) merged[j] = Math.max(merged[j], triplets[i][j]);
      }
    }
    if (merged.every((v, j) => v === target[j])) return true;
  }
  return false;
}

/** 独立参照: 手札を連続した groupSize 個の組に分けられるか（小さい数から貪欲）。 */
function handOfStraightsRef(hand: readonly number[], groupSize: number): boolean {
  if (hand.length % groupSize !== 0) return false;
  const counts = new Map<number, number>();
  for (const value of hand) counts.set(value, (counts.get(value) ?? 0) + 1);
  const keys = [...counts.keys()].sort((a, b) => a - b);
  for (const key of keys) {
    while ((counts.get(key) ?? 0) > 0) {
      for (let offset = 0; offset < groupSize; offset += 1) {
        const value = key + offset;
        const remaining = counts.get(value) ?? 0;
        if (remaining === 0) return false;
        counts.set(value, remaining - 1);
      }
    }
  }
  return true;
}

const gridArb: fc.Arbitrary<string[][]> = fc
  .integer({ min: 1, max: 4 })
  .chain((rows) =>
    fc
      .integer({ min: 1, max: 4 })
      .chain((cols) =>
        fc.array(
          fc.array(fc.constantFrom('A', 'B', 'C'), { minLength: cols, maxLength: cols }),
          { minLength: rows, maxLength: rows },
        ),
      ),
  );

/** グリッドと、そのグリッド上を歩いて作った単語（必ず存在する単語）の文字列を生成する。 */
function gridWithWalkWord(): fc.Arbitrary<string> {
  return gridArb.chain((grid) =>
    fc
      .tuple(
        fc.integer({ min: 0, max: grid.length - 1 }),
        fc.integer({ min: 0, max: grid[0].length - 1 }),
        fc.array(fc.constantFrom('U', 'D', 'L', 'R'), { minLength: 0, maxLength: 6 }),
      )
      .chain(([startRow, startCol, moves]) => {
        const seen = new Set<string>();
        let r = startRow;
        let c = startCol;
        seen.add(`${r},${c}`);
        let word = grid[r][c];
        for (const move of moves) {
          const nr = r + (move === 'D' ? 1 : move === 'U' ? -1 : 0);
          const nc = c + (move === 'R' ? 1 : move === 'L' ? -1 : 0);
          if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length) break;
          if (seen.has(`${nr},${nc}`)) break;
          seen.add(`${nr},${nc}`);
          r = nr;
          c = nc;
          word += grid[r][c];
        }
        const text = grid.map((row) => row.join(' ')).join('\n');
        return fc.constant(`${text}\n${word}`);
      }),
  );
}

/** グリッドと任意の短い単語（存在しないこともある）。 */
function gridWithRandomWord(): fc.Arbitrary<string> {
  return mapToText(
    fc.tuple(gridArb, fc.string({ unit: fc.constantFrom('A', 'B', 'C'), minLength: 1, maxLength: 5 })),
    ([grid, word]) => `${grid.map((row) => row.join(' ')).join('\n')}\n${word}`,
  );
}

export const dpBacktrackingF: PropertySpec[] = [
  {
    id: 'generate-parentheses',
    property: '正しい括弧列を重複なくすべて列挙し、個数はカタラン数',
    raw: mapToText(fc.integer({ min: 1, max: 4 }), (n) => String(n)),
    check: ({ raw, actual }) => {
      const n = Number(raw.trim());
      const expected = allBalancedParens(n);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const list = actual as string[];
      const unique = new Set(list);
      assertEqual(unique.size, list.length, '重複');
      for (const item of list) {
        assertEqual(item.length, 2 * n, '長さ');
        assertTrue(isBalanced(item), `正しい括弧列でない: ${item}`);
        assertEqual([...item].filter((c) => c === '(').length, n, '開き括弧の数');
      }
      assertUnorderedEqual(list, expected, '括弧列');
    },
  },
  {
    id: 'letter-combinations-of-a-phone-number',
    property: '数字列のすべての文字割り当ての直積を重複なく列挙',
    raw: mapToText(
      fc.array(fc.constantFrom('2', '3', '4', '5', '6', '7', '8', '9'), { minLength: 1, maxLength: 4 }),
      (digits) => digits.join(''),
    ),
    check: ({ raw, actual }) => {
      const digits = raw.trim();
      const expected = phoneCombinations(digits);
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const list = actual as string[];
      assertEqual(new Set(list).size, list.length, '重複');
      for (const value of list) {
        assertEqual(value.length, digits.length, '長さ');
        for (let i = 0; i < digits.length; i += 1) {
          assertTrue(PHONE_LETTERS[digits[i]].includes(value[i]), `割り当て外の文字: ${value}`);
        }
      }
      assertUnorderedEqual(list, expected, '組み合わせ');
    },
  },
  {
    id: 'n-queens',
    property: 'N クイーンの解を重複なくすべて列挙し、各盤面は縦横斜めに衝突しない',
    raw: mapToText(fc.integer({ min: 1, max: 5 }), (n) => String(n)),
    check: ({ raw, actual }) => {
      const n = Number(raw.trim());
      assertTrue(Array.isArray(actual), '出力が配列ではない');
      const boards = actual as string[][];
      const expected = allQueens(n);
      assertEqual(boards.length, expected.length, '解の個数');
      const seen = new Set<string>();
      for (const board of boards) {
        assertEqual(board.length, n, '行数');
        const queens: number[] = [];
        for (let r = 0; r < n; r += 1) {
          assertEqual(board[r].length, n, '列数');
          const col = board[r].indexOf('Q');
          assertTrue(col >= 0, `クイーンがない行: ${r}`);
          assertEqual([...board[r]].filter((c) => c === 'Q').length, 1, '1 行のクイーン数');
          queens.push(col);
        }
        for (let r = 0; r < n; r += 1) {
          for (let s = r + 1; s < n; s += 1) {
            assertTrue(queens[r] !== queens[s], '同じ列');
            assertTrue(Math.abs(queens[r] - queens[s]) !== s - r, '同じ斜め');
          }
        }
        seen.add(JSON.stringify(board));
      }
      assertEqual(seen.size, boards.length, '重複');
      assertUnorderedEqual(boards, expected, '配置');
    },
  },
  {
    id: 'word-search',
    property: '単語検索の可否は DFS 全探索と一致',
    raw: fc.oneof(gridWithWalkWord(), gridWithRandomWord()),
    check: ({ raw, actual }) => {
      const lines = raw.split('\n').map((line) => line.trim());
      const word = lines[lines.length - 1];
      const board = lines
        .slice(0, -1)
        .map((line) => line.split(/\s+/));
      assertEqual(actual, wordSearchExists(board, word), '単語の有無');
    },
  },
  {
    id: 'partition-labels',
    property: 'ラベル分割のサイズ列は独立実装と一致し、合計は文字列長',
    raw: mapToText(
      fc.string({ unit: fc.constantFrom('a', 'b', 'c'), minLength: 1, maxLength: 14 }),
      (s) => s,
    ),
    check: ({ raw, actual }) => {
      const s = raw.trim();
      const expected = partitionLabelsRef(s);
      assertEqual(actual, expected, '分割サイズ');
      assertEqual(
        (actual as number[]).reduce((sum, v) => sum + v, 0),
        s.length,
        '合計',
      );
    },
  },
  {
    id: 'merge-triplets-to-form-target-triplet',
    property: '三つ組の合成可否は部分集合の全列挙と一致',
    raw: mapToText(
      fc.tuple(
        fc.array(
          fc.tuple(fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 })),
          { minLength: 1, maxLength: 5 },
        ),
        fc.tuple(fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 })),
      ),
      ([triplets, target]) =>
        `${triplets.map((t) => t.join(',')).join(';')}\n${target.join(',')}`,
    ),
    check: ({ raw, actual }) => {
      const [tripletLine, targetLine] = raw.split('\n');
      const triplets = tripletLine.split(';').map((part) => parseNumberList(part));
      const target = parseNumberList(targetLine);
      assertEqual(actual, mergeTripletsBrute(triplets, target), '合成可否');
    },
  },
  {
    id: 'hand-of-straights',
    property: '連続した組に分けられるかは独立実装と一致',
    raw: mapToText(
      fc.tuple(
        fc.array(fc.integer({ min: 0, max: 5 }), { minLength: 1, maxLength: 8 }),
        fc.integer({ min: 1, max: 4 }),
      ),
      ([hand, size]) => `${hand.join(', ')}\n${size}`,
    ),
    check: ({ raw, actual }) => {
      const [handLine, sizeLine] = raw.split('\n');
      const hand = parseNumberList(handLine);
      const size = Number(sizeLine.trim());
      assertEqual(actual, handOfStraightsRef(hand, size), '分割可否');
    },
  },
];

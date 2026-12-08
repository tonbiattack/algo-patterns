import type { Lesson } from '../../engine/lesson';
import { arr, ptr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberMatrix } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Input {
  matrix: number[][];
  target: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|').map((s) => s.trim());
  if (parts.length !== 2) {
    throw new InputError('入力は「行列 | target」の形式です（例: 1 3 5 7; 10 11 16 20; 23 30 34 60 | 3）。');
  }
  const matrix = parseNumberMatrix(parts[0], { name: '行列', minRows: 1, minCols: 1 });
  const rows = matrix.length;
  const cols = matrix[0].length;
  if (rows * cols > 30) throw new InputError('可視化のため、要素数は30個までにしてください。');
  const target = parseInteger(parts[1], { name: 'target' });
  return { matrix, target };
}

function run(raw: string): Trace {
  const { matrix, target } = parse(raw);
  const t = new TraceBuilder();
  const rows = matrix.length;
  const cols = matrix[0].length;
  const flat = matrix.flat();
  let lo = 0;
  let hi = flat.length - 1;

  const cellLabel = (idx: number) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    return `(${r},${c})`;
  };

  const frame = (mid: number | null, note: string, found: number | null = null) => ({
    table: table(
      matrix.map((row) => row.map((v) => v)),
      { label: `matrix (${rows}x${cols})`, colLabels: matrix[0].map((_, c) => `c${c}`), rowLabels: matrix.map((_, r) => `r${r}`), cellWidth: 52 },
    ),
    arrays: [
      arr(flat, {
        label: '平坦化ビュー（row-major）',
        ranges: lo <= hi ? [{ from: lo, to: hi, label: '[lo,hi]', tone: 'compare' as const }] : [],
        pointers: [
          ...(lo <= hi ? [ptr(lo, 'lo', 'compare'), ptr(hi, 'hi', 'compare')] : []),
          ...(mid === null ? [] : [ptr(mid, 'mid', 'active')]),
        ],
        marks: [
          ...flat.map((_, i) =>
            found === i
              ? { index: i, tone: 'done' as const }
              : i < lo || i > hi
                ? { index: i, tone: 'muted' as const }
                : { index: i, tone: 'compare' as const },
          ),
        ],
      }),
    ],
    caption: note,
  });

  t.push(3, `m*n=${rows * cols} 個の要素を1本の昇順配列として二分探索する。lo=0, hi=${hi}。`, frame(null, '初期状態'), {
    vars: vars(['target', target], ['lo', lo], ['hi', hi]),
  });

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = flat[mid];
    const r = Math.floor(mid / cols);
    const c = mid % cols;
    t.push(7, `mid=${mid} → ${cellLabel(mid)} の値 ${value} を確認する。`, frame(mid, `mid=${mid}`), {
      vars: vars(['lo', lo], ['hi', hi], ['mid', mid], ['value', value]),
    });

    if (value === target) {
      t.push(9, `${value} == target。見つかったので true。`, frame(mid, '発見', mid), {
        vars: vars(['row', r], ['col', c], ['答え', 'true', 'done']),
      });
      return t.done('true');
    }

    if (value < target) {
      t.push(11, `${value} < ${target}。左側（mid以下）は小さすぎるので lo = mid + 1 = ${mid + 1}。`, frame(mid, '右へ'), {
        vars: vars(['mid', mid], ['value', value], ['比較', `${value} < ${target}`, 'warn']),
      });
      lo = mid + 1;
    } else {
      t.push(13, `${value} > ${target}。右側（mid以上）は大きすぎるので hi = mid - 1 = ${mid - 1}。`, frame(mid, '左へ'), {
        vars: vars(['mid', mid], ['value', value], ['比較', `${value} > ${target}`, 'warn']),
      });
      hi = mid - 1;
    }
  }

  t.push(16, `lo > hi になり探索範囲が空。target=${target} は存在しない。`, frame(null, '不在'), {
    vars: vars(['答え', 'false', 'warn']),
  });
  return t.done('false');
}

const codeTs = `function searchMatrix(matrix: number[][], target: number): boolean {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let lo = 0;
  let hi = rows * cols - 1;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const r = Math.floor(mid / cols);
    const c = mid % cols;
    const value = matrix[r][c];

    if (value === target) return true;
    if (value < target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return false;
}

console.log(searchMatrix([[1,3,5,7],[10,11,16,20],[23,30,34,60]], 3));`;

const codePython = `def search_matrix(matrix: list[list[int]], target: int) -> bool:
    rows = len(matrix)
    cols = len(matrix[0])
    lo, hi = 0, rows * cols - 1

    while lo <= hi:
        mid = (lo + hi) // 2
        r = mid // cols
        c = mid % cols
        value = matrix[r][c]

        if value == target:
            return True
        if value < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False

print(search_matrix([[1,3,5,7],[10,11,16,20],[23,30,34,60]], 3))`;

const codeGo = `package main

import "fmt"

func searchMatrix(matrix [][]int, target int) bool {
	rows := len(matrix)
	cols := len(matrix[0])
	lo, hi := 0, rows*cols-1

	for lo <= hi {
		mid := (lo + hi) / 2
		r := mid / cols
		c := mid % cols
		value := matrix[r][c]

		if value == target {
			return true
		}
		if value < target {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}
	return false
}

func main() {
	fmt.Println(searchMatrix([][]int{{1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60}}, 3))
}`;

export const search2dMatrix: Lesson = {
  id: 'search-a-2d-matrix',
  plate: 115,
  title: 'Search a 2D Matrix',
  pattern: 'Binary Search — 2Dを平坦化',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '各行が昇順で、次の行の先頭が前の行の末尾より大きいなら、行列全体を1本の昇順配列として二分探索できる。',
  tags: ['二分探索', '行列', '座標変換'],
  problem:
    'm x n の整数行列が与えられる。各行は左から右へ昇順で、各行の先頭は前の行の末尾より大きい。target が行列内に存在するか判定せよ。',
  inputSpec: '「行列 | target」。行列は行を ; 区切り、列を空白/カンマ区切り。例: 1 3 5 7; 10 11 16 20; 23 30 34 60 | 3',
  outputSpec: '存在すれば true、なければ false',
  constraints: [
    '1 ≤ m, n ≤ 10（教材の可視化上の制限）',
    'm * n ≤ 30',
    '-10^4 ≤ matrix[i][j], target ≤ 10^4',
    '行列全体が row-major で昇順',
  ],
  applicability: [
    '2D構造だが、row-major で見ると全体が単調増加になっている',
    'インデックスを (row, col) に変換できる（row = mid / cols, col = mid % cols）',
    '存在判定を O(log(m*n)) で行いたい',
  ],
  counterexamples: [
    '行内は昇順でも、次行先頭が前行末尾より小さい場合は1本の二分探索にできない（別の探索が必要）',
    'ソートされていない行列では単調性が崩れる',
    '要素の更新が頻繁なら、静的な二分探索だけでは足りない',
  ],
  insight:
    'この行列は「行をつなげると1本の昇順配列」になる。だから mid を1次元インデックスとして扱い、値を読むときだけ2D座標に戻せば、通常の二分探索がそのまま使える。',
  pitfalls: [
    'cols を使って row/col を計算する。rows で割ると座標が壊れる',
    'lo/hi は要素数ベース（0..m*n-1）。行インデックスの範囲と混同しない',
    '空でない行列が前提。0列の入力は弾く',
  ],
  complexity: { time: 'O(log(m*n))', space: 'O(1)', note: '探索範囲が半分ずつ減る。追加メモリは定数。' },
  bruteForce: {
    name: '全走査',
    time: 'O(m*n)',
    space: 'O(1)',
    description: '全要素を順に見ると確実だが、ソート済みという強い性質を使っていない。',
  },
  defaultInput: '1 3 5 7; 10 11 16 20; 23 30 34 60 | 3',
  presets: [
    { label: '基本（存在）', input: '1 3 5 7; 10 11 16 20; 23 30 34 60 | 3' },
    { label: '不在', input: '1 3 5 7; 10 11 16 20; 23 30 34 60 | 13' },
    { label: '1x1', input: '1 | 1' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '存在', input: '1 3 5 7; 10 11 16 20; 23 30 34 60 | 3', expect: 'true' },
    { label: '不在', input: '1 3 5 7; 10 11 16 20; 23 30 34 60 | 13', expect: 'false' },
    { label: '1x1', input: '1 | 0', expect: 'false' },
  ],
  related: ['binary-search-bound', 'search-rotated'],
};

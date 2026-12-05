import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberMatrix } from '../../engine/parse';

const CODE_TS = `function prefixSum2d(
  grid: number[][],
  r1: number,
  c1: number,
  r2: number,
  c2: number,
): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const ps: number[][] = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ps[r + 1][c + 1] = grid[r][c] + ps[r][c + 1] + ps[r + 1][c] - ps[r][c];
    }
  }
  return ps[r2 + 1][c2 + 1] - ps[r1][c2 + 1] - ps[r2 + 1][c1] + ps[r1][c1];
}`;

const CODE_PYTHON = `def prefix_sum_2d(grid, r1, c1, r2, c2):
    rows = len(grid)
    cols = len(grid[0])
    ps = [[0] * (cols + 1) for _ in range(rows + 1)]
    for r in range(rows):
        for c in range(cols):
            ps[r + 1][c + 1] = grid[r][c] + ps[r][c + 1] + ps[r + 1][c] - ps[r][c]
    return ps[r2 + 1][c2 + 1] - ps[r1][c2 + 1] - ps[r2 + 1][c1] + ps[r1][c1]`;

const CODE_GO = `func prefixSum2d(grid [][]int, r1 int, c1 int, r2 int, c2 int) int {
	rows := len(grid)
	cols := len(grid[0])
	ps := make([][]int, rows+1)
	for r := 0; r <= rows; r++ {
		ps[r] = make([]int, cols+1)
	}
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			ps[r+1][c+1] = grid[r][c] + ps[r][c+1] + ps[r+1][c] - ps[r][c]
		}
	}
	return ps[r2+1][c2+1] - ps[r1][c2+1] - ps[r2+1][c1] + ps[r1][c1]
}`;

interface Input {
  grid: number[][];
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

function parse(raw: string): Input {
  const parts = raw.split('|');
  if (parts.length !== 5) {
    throw new InputError('入力は「行列 | r1 | c1 | r2 | c2」の形式です（例: 1 2 3; 4 5 6; 7 8 9 | 0 | 0 | 1 | 1）。');
  }
  const grid = parseNumberMatrix(parts[0], { name: '行列', minRows: 1, minCols: 1 });
  if (grid.length > 6 || grid[0].length > 6) throw new InputError('図で見やすいように、行列は 6×6 までにしてください。');
  const r1 = parseInteger(parts[1], { name: 'r1' });
  const c1 = parseInteger(parts[2], { name: 'c1' });
  const r2 = parseInteger(parts[3], { name: 'r2' });
  const c2 = parseInteger(parts[4], { name: 'c2' });
  const rows = grid.length;
  const cols = grid[0].length;
  if (r1 < 0 || c1 < 0 || r2 < 0 || c2 < 0 || r1 >= rows || r2 >= rows || c1 >= cols || c2 >= cols) {
    throw new InputError('行・列の指定が範囲外です。');
  }
  if (r1 > r2 || c1 > c2) throw new InputError('左上 (r1,c1) は右下 (r2,c2) の左上側にしてください。');
  return { grid, r1, c1, r2, c2 };
}

function run(raw: string) {
  const { grid, r1, c1, r2, c2 } = parse(raw);
  const t = new TraceBuilder();
  const rows = grid.length;
  const cols = grid[0].length;
  const ps: number[][] = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0));

  t.push(4, '累積和テーブル ps を (rows+1)×(cols+1) で用意する。0 行目・0 列目は番兵。', {
    table: table(ps.map((row) => row.map((v) => String(v))), { label: 'ps（累積和）', rowLabels: Array.from({ length: rows + 1 }, (_, i) => String(i)), colLabels: Array.from({ length: cols + 1 }, (_, i) => String(i)) }),
  }, { vars: vars(['rows', rows], ['cols', cols]) });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ps[r + 1][c + 1] = grid[r][c] + ps[r][c + 1] + ps[r + 1][c] - ps[r][c];
      t.push(7, 'ps[' + String(r + 1) + '][' + String(c + 1) + '] = grid[' + String(r) + '][' + String(c) + '] + 上 + 左 - 左上 = ' + String(grid[r][c]) + ' + ' + String(ps[r][c + 1]) + ' + ' + String(ps[r + 1][c]) + ' - ' + String(ps[r][c]) + ' = ' + String(ps[r + 1][c + 1]) + '。', {
        table: table(ps.map((row) => row.map((v) => String(v))), {
          label: 'ps（累積和）',
          rowLabels: Array.from({ length: rows + 1 }, (_, i) => String(i)),
          colLabels: Array.from({ length: cols + 1 }, (_, i) => String(i)),
          marks: [
            { row: r + 1, col: c + 1, tone: 'active' as const },
            { row: r, col: c + 1, tone: 'compare' as const },
            { row: r + 1, col: c, tone: 'compare' as const },
            { row: r, col: c, tone: 'warn' as const },
          ],
        }),
      }, { vars: vars(['r', r], ['c', c], ['grid[r][c]', grid[r][c]], ['ps[r+1][c+1]', ps[r + 1][c + 1], 'active']) });
    }
  }

  const ans = ps[r2 + 1][c2 + 1] - ps[r1][c2 + 1] - ps[r2 + 1][c1] + ps[r1][c1];
  t.push(10, '長方形 (' + String(r1) + ',' + String(c1) + ')-(' + String(r2) + ',' + String(c2) + ') の和 = ps[' + String(r2 + 1) + '][' + String(c2 + 1) + '] - ps[' + String(r1) + '][' + String(c2 + 1) + '] - ps[' + String(r2 + 1) + '][' + String(c1) + '] + ps[' + String(r1) + '][' + String(c1) + '] = ' + String(ans) + '。', {
    table: table(ps.map((row) => row.map((v) => String(v))), {
      label: 'ps（累積和）',
      rowLabels: Array.from({ length: rows + 1 }, (_, i) => String(i)),
      colLabels: Array.from({ length: cols + 1 }, (_, i) => String(i)),
      marks: [
        { row: r2 + 1, col: c2 + 1, tone: 'done' as const },
        { row: r1, col: c2 + 1, tone: 'warn' as const },
        { row: r2 + 1, col: c1, tone: 'warn' as const },
        { row: r1, col: c1, tone: 'compare' as const },
      ],
    }),
  }, { vars: vars(['右下', ps[r2 + 1][c2 + 1]], ['上', ps[r1][c2 + 1]], ['左', ps[r2 + 1][c1]], ['重なり', ps[r1][c1]], ['答え', ans, 'done']) });

  return t.done(String(ans));
}

export const prefixSum2dLesson: Lesson = {
  id: 'prefix-sum-2d',
  plate: 53,
  title: '2 次元累積和で長方形の和',
  pattern: 'Prefix Sum 2D — 長方形和',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '2 次元の累積和を作り、長方形の和を足し引き 4 回で求める。',
  tags: ['Prefix Sum', '2 次元', '区間和'],
  problem:
    '整数の行列 grid と長方形の左上 (r1, c1)、右下 (r2, c2)（0 始まり、両端を含む）が与えられる。この長方形に含まれる値の合計を返せ。毎回セルを足し直さず、前計算で求める。',
  inputSpec: '行列、r1、c1、r2、c2 を「|」で区切る。行列は「;」区切りで各行を空白区切り。例: 1 2 3; 4 5 6; 7 8 9 | 0 | 0 | 1 | 1',
  outputSpec: '指定した長方形内の合計（整数）。',
  constraints: ['1 ≤ rows, cols ≤ 200（図では 6×6 まで）', '0 ≤ r1 ≤ r2 < rows', '0 ≤ c1 ≤ c2 < cols', '値は負数もありうる'],
  applicability: [
    '同じ行列に対して長方形の和を何度も聞かれる。',
    '行列が更新されない静的な問題。',
    '2 次元の範囲集計（面積・得点表など）を高速化したい。',
  ],
  counterexamples: [
    '行列の値が頻繁に更新されるなら、2D Fenwick Tree や 2D Segment Tree を考える。',
    '和ではなく最大値を聞くなら、2D Sparse Table など別の構造が必要。',
  ],
  insight:
    'ps[r+1][c+1] を左上 (0,0) から (r,c) までの長方形和とすると、上と左の累積和を足して重なった左上を 1 回引けば作れる。問い合わせも同じ包除原理で、大きい長方形から余分な 2 辺を引き、引きすぎた角を戻す。',
  pitfalls: [
    'ps は行・列とも 1 つ大きく取り、0 行目・0 列目を 0 にすると境界分岐が消える。',
    '問い合わせは r2+1/c2+1 のように +1 側を使う。off-by-one が起きやすい。',
    '「引きすぎた左上を足し戻す」のを忘れると、角の領域が二重に引かれる。',
  ],
  complexity: { time: 'O(rows*cols) 構築 / O(1) クエリ', space: 'O(rows*cols)', note: '前計算した表を保持する。' },
  bruteForce: {
    name: '長方形を毎回足し直す',
    time: 'O((r2-r1+1)*(c2-c1+1)) / クエリ',
    space: 'O(1)',
    description: '問い合わせごとに対象セルを二重ループで足す。クエリが多いと重複計算が増える。',
  },
  defaultInput: '1 2 3; 4 5 6; 7 8 9 | 0 | 0 | 1 | 1',
  presets: [
    { label: '基本', input: '1 2 3; 4 5 6; 7 8 9 | 0 | 0 | 1 | 1' },
    { label: '右下だけ', input: '1 2 3; 4 5 6; 7 8 9 | 1 | 1 | 2 | 2' },
    { label: '1 セル', input: '5 1; 2 3 | 1 | 0 | 1 | 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1 2 3; 4 5 6; 7 8 9 | 0 | 0 | 1 | 1', expect: '12' },
    { label: '右下だけ', input: '1 2 3; 4 5 6; 7 8 9 | 1 | 1 | 2 | 2', expect: '28' },
    { label: '1 セル', input: '5 1; 2 3 | 1 | 0 | 1 | 0', expect: '2' },
    { label: '全体', input: '1 2; 3 4 | 0 | 0 | 1 | 1', expect: '10' },
  ],
  related: ['range-sum-query', 'sparse-table'],
};

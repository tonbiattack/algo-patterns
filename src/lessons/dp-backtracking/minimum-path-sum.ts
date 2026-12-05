import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';

const CODE_TS = `function minPathSum(grid: number[][]): number {
  const m = grid.length;
  const n = grid[0].length;
  const dp: number[][] = grid.map((row) => row.slice());
  for (let j = 1; j < n; j++) dp[0][j] = dp[0][j - 1] + grid[0][j];
  for (let i = 1; i < m; i++) dp[i][0] = dp[i - 1][0] + grid[i][0];
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      const fromUp = dp[i - 1][j];
      const fromLeft = dp[i][j - 1];
      dp[i][j] = grid[i][j] + Math.min(fromUp, fromLeft);
    }
  }
  return dp[m - 1][n - 1];
}`;

const CODE_PYTHON = `def min_path_sum(grid: list[list[int]]) -> int:
    m = len(grid)
    n = len(grid[0])
    dp = [row[:] for row in grid]
    for j in range(1, n):
        dp[0][j] = dp[0][j - 1] + grid[0][j]
    for i in range(1, m):
        dp[i][0] = dp[i - 1][0] + grid[i][0]
    for i in range(1, m):
        for j in range(1, n):
            from_up = dp[i - 1][j]
            from_left = dp[i][j - 1]
            dp[i][j] = grid[i][j] + min(from_up, from_left)
    return dp[m - 1][n - 1]`;

const CODE_GO = `func minPathSum(grid [][]int) int {
  m := len(grid)
  n := len(grid[0])
  dp := make([][]int, m)
  for i := 0; i < m; i++ {
    dp[i] = make([]int, n)
    copy(dp[i], grid[i])
  }
  for j := 1; j < n; j++ {
    dp[0][j] = dp[0][j-1] + grid[0][j]
  }
  for i := 1; i < m; i++ {
    dp[i][0] = dp[i-1][0] + grid[i][0]
  }
  for i := 1; i < m; i++ {
    for j := 1; j < n; j++ {
      fromUp := dp[i-1][j]
      fromLeft := dp[i][j-1]
      v := fromUp
      if fromLeft < v {
        v = fromLeft
      }
      dp[i][j] = grid[i][j] + v
    }
  }
  return dp[m-1][n-1]
}`;

function parse(raw: string): number[][] {
  const rows = raw.split('/').map((s) => s.trim()).filter(Boolean);
  if (rows.length === 0) throw new InputError('グリッドを入力してください。例: 1,3,1/1,5,1/4,2,1');
  if (rows.length > 5) throw new InputError('図で追えるように、行数は 5 以下にしてください。');
  const grid = rows.map((row, i) => {
    const vals = parseNumberList(row, { name: `row${i}`, min: 1, max: 5 });
    for (const v of vals) {
      if (!Number.isInteger(v)) throw new InputError('グリッドの値は整数にしてください。');
      if (v < 0 || v > 99) throw new InputError('グリッドの値は 0〜99 にしてください。');
    }
    return vals;
  });
  const n = grid[0].length;
  if (grid.some((r) => r.length !== n)) {
    throw new InputError('各行の列数をそろえてください。');
  }
  return grid;
}

export const minimumPathSum: Lesson = {
  id: 'minimum-path-sum',
  plate: 100,
  title: '格子の最小経路和',
  pattern: '2 次元 DP — 上か左の小さい方を選ぶ',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '右か下にしか進めないとき、各マスへの最小コストは「上か左の小さい累積 + 自分の値」。',
  tags: ['動的計画法', '格子', '最短経路', '2次元DP'],
  problem:
    '非負整数の m×n グリッドが与えられる。左上から右下まで、右または下にだけ進むとき、通るマスの和が最小になる経路の和を求めよ。',
  inputSpec: 'グリッド（行を /、列をカンマで区切る。例: 1,3,1/1,5,1/4,2,1）',
  outputSpec: '最小経路和（整数）',
  constraints: ['1 ≤ m, n ≤ 5（図示のため）', '0 ≤ grid[i][j] ≤ 99', '移動は右または下のみ'],
  applicability: [
    '移動方向が限定された格子上の最小コスト経路',
    'あるマスの最適解が直前 2 マス（上・左）の最適解から決まる',
    '局所の最小選択が全体最適になる DP',
  ],
  counterexamples: [
    '4 方向移動や負辺があるとこの DP ではなくグラフ最短路が必要',
    '通ったマスを再訪できると前提が崩れる',
    '経路そのものを返したい場合は復元情報を別に持つ',
  ],
  insight:
    '最上行は右へ積み上げるしかなく、最左列は下へ積み上げるしかない。内側は上から来る累積と左から来る累積の小さい方を選べばよい。',
  pitfalls: [
    '最上行・最左列の初期化を忘れると内側が壊れる',
    'grid 自体を壊さないよう dp を別に持つ（元の値を足すため）',
    '1x1 グリッドの答えはそのマスの値',
  ],
  complexity: { time: 'O(mn)', space: 'O(mn)', note: '1 行ローリングで O(n) にできるが、図では表全体を見せる。' },
  bruteForce: {
    name: '全経路を DFS で列挙',
    time: 'O(C(m+n, m))',
    space: 'O(m+n)',
    description: '右/下の全経路を調べると組合せ爆発する。',
  },
  defaultInput: '1,3,1/1,5,1/4,2,1',
  presets: [
    { label: '基本', input: '1,3,1/1,5,1/4,2,1' },
    { label: '一本道', input: '1,2,3,4' },
    { label: '2x2', input: '1,2/1,1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const grid = parse(raw);
    const m = grid.length;
    const n = grid[0].length;
    const builder = new TraceBuilder();
    const dp: number[][] = grid.map((row) => row.slice());

    const frame = (caption: string, ai: number, aj: number) => ({
      tables: [
        table(dp, {
          label: 'dp（ここまでの最小和）',
          colLabels: Array.from({ length: n }, (_, j) => `c${j}`),
          rowLabels: Array.from({ length: m }, (_, i) => `r${i}`),
          marks: dp.flatMap((row, i) =>
            row.map((_, j) => ({
              row: i,
              col: j,
              tone: (i === ai && j === aj ? 'active' : (i < ai || (i === ai && j < aj) ? 'done' : 'muted')) as 'done' | 'muted' | 'active',
            })),
          ),
        }),
      ],
      caption,
    });

    builder.push(4, `開始点 dp[0][0] = grid[0][0] = ${grid[0][0]}`, frame('初期化', 0, 0), {
      vars: vars(['m', m], ['n', n]),
    });

    for (let j = 1; j < n; j++) {
      dp[0][j] = dp[0][j - 1] + grid[0][j];
      builder.push(5, `最上行: dp[0][${j}] = dp[0][${j - 1}] + grid[0][${j}] = ${dp[0][j]}`, frame('最上行', 0, j), {
        vars: vars(['j', j], ['dp[0][j]', dp[0][j], 'done']),
      });
    }
    for (let i = 1; i < m; i++) {
      dp[i][0] = dp[i - 1][0] + grid[i][0];
      builder.push(6, `最左列: dp[${i}][0] = dp[${i - 1}][0] + grid[${i}][0] = ${dp[i][0]}`, frame('最左列', i, 0), {
        vars: vars(['i', i], ['dp[i][0]', dp[i][0], 'done']),
      });
    }

    for (let i = 1; i < m; i++) {
      for (let j = 1; j < n; j++) {
        const fromUp = dp[i - 1][j];
        const fromLeft = dp[i][j - 1];
        dp[i][j] = grid[i][j] + Math.min(fromUp, fromLeft);
        builder.push(11, `dp[${i}][${j}] = grid[${i}][${j}](${grid[i][j]}) + min(上 ${fromUp}, 左 ${fromLeft}) = ${dp[i][j]}`, frame(`(${i},${j})`, i, j), {
          vars: vars(['i', i], ['j', j], ['上', fromUp], ['左', fromLeft], ['dp[i][j]', dp[i][j], 'done']),
        });
      }
    }

    const ans = dp[m - 1][n - 1];
    builder.push(14, `右下 dp[${m - 1}][${n - 1}] = ${ans} が答え`, frame('完了', m - 1, n - 1), {
      vars: vars(['答え', ans, 'done']),
    });
    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: '1,3,1/1,5,1/4,2,1', expect: '7' },
    { label: '一本道', input: '1,2,3,4', expect: '10' },
    { label: '2x2', input: '1,2/1,1', expect: '3' },
    { label: '1x1', input: '5', expect: '5' },
  ],
  related: ['unique-paths', 'dijkstra'],
};




import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function uniquePaths(m: number, n: number): number {
  const dp: number[][] = Array.from({ length: m }, () => Array(n).fill(1));
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
    }
  }
  return dp[m - 1][n - 1];
}`;

const CODE_PYTHON = `def unique_paths(m: int, n: int) -> int:
    dp = [[1] * n for _ in range(m)]
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[m - 1][n - 1]`;

const CODE_GO = `func uniquePaths(m int, n int) int {
  dp := make([][]int, m)
  for i := 0; i < m; i++ {
    dp[i] = make([]int, n)
    for j := 0; j < n; j++ {
      dp[i][j] = 1
    }
  }
  for i := 1; i < m; i++ {
    for j := 1; j < n; j++ {
      dp[i][j] = dp[i-1][j] + dp[i][j-1]
    }
  }
  return dp[m-1][n-1]
}`;

function parse(raw: string): { m: number; n: number } {
  const parts = raw.split(',').map((p) => p.trim());
  if (parts.length !== 2) {
    throw new InputError('「m, n」の形で入力してください。例: 3, 7');
  }
  const m = parseInteger(parts[0], { name: 'm' });
  const n = parseInteger(parts[1], { name: 'n' });
  if (m < 1 || n < 1) throw new InputError('m, n は 1 以上にしてください。');
  if (m > 8 || n > 8) throw new InputError('図で追えるように、m, n は 8 以下にしてください。');
  return { m, n };
}

export const uniquePaths: Lesson = {
  id: 'unique-paths',
  plate: 98,
  title: '格子の経路数',
  pattern: '2 次元 DP — 上と左から来る',
  category: 'dp-backtracking',
  difficulty: 'basic',
  summary: '右か下にしか進めない格子で、各マスへの経路数は上から来る数 + 左から来る数になる。',
  tags: ['動的計画法', '格子', '組合せ', '2次元DP'],
  problem:
    'm 行 n 列の格子の左上から右下へ、右または下にだけ進んで到達する経路が何通りあるかを求めよ（同じマスを 2 回通ることはできない）。',
  inputSpec: 'm, n（カンマ区切り。例: 3, 7）',
  outputSpec: '経路数（整数）',
  constraints: ['1 ≤ m, n ≤ 6（図示のため）', '移動は右または下のみ'],
  applicability: [
    '移動方向が限定された格子の数え上げ',
    'あるマスに来る直前が少数（上と左）に決まる',
    '2 次元表を埋めていく DP の基本形',
  ],
  counterexamples: [
    '障害物マスがある場合はそのマスを 0 にする必要がある（別問題）',
    '4 方向に動ける/戻れる場合は単純な DP では済まない',
    '経路数が非常に大きい場合はオーバーフローや mod を考える',
  ],
  insight:
    '最上行と最左列は一本道なので 1 通り。内側のマス (i,j) へは上 (i-1,j) か左 (i,j-1) からしか来られないので、経路数はその和になる。',
  pitfalls: [
    '最上行/最左列を 1 で初期化し忘れると内側が 0 のままになる',
    '行・列の添字を取り違えない（m 行 n 列）',
    '1x1 のとき答えは 1',
  ],
  complexity: { time: 'O(mn)', space: 'O(mn)', note: '1 行だけ持てば O(n) にできるが、図では表全体を見せる。' },
  bruteForce: {
    name: '経路を DFS で全列挙',
    time: 'O(C(m+n, m))',
    space: 'O(m+n)',
    description: '右/下の選択をすべて辿ると組合せ爆発する。',
  },
  defaultInput: '3, 7',
  presets: [
    { label: '基本', input: '3, 7' },
    { label: '1 行', input: '1, 5' },
    { label: '正方形', input: '3, 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const { m, n } = parse(raw);
    const builder = new TraceBuilder();
    const dp: number[][] = Array.from({ length: m }, () => Array(n).fill(1));

    const frame = (caption: string, ai: number, aj: number) => ({
      tables: [
        table(dp, {
          label: 'dp（経路数）',
          colLabels: Array.from({ length: n }, (_, j) => `c${j}`),
          rowLabels: Array.from({ length: m }, (_, i) => `r${i}`),
          marks: dp.flatMap((row, i) =>
            row.map((_, j) => ({
              row: i,
              col: j,
              tone: (i === ai && j === aj ? 'active' : i < ai || (i === ai && j < aj) ? 'done' : 'muted') as 'done' | 'active' | 'muted',
            })),
          ),
        }),
      ],
      caption,
    });

    builder.push(1, '最上行と最左列は一本道なので 1 で埋める', frame('初期化', -1, -1), {
      vars: vars(['m', m], ['n', n]),
    });

    for (let i = 1; i < m; i++) {
      for (let j = 1; j < n; j++) {
        dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
        builder.push(4, `dp[${i}][${j}] = 上 ${dp[i - 1][j]} + 左 ${dp[i][j - 1]} = ${dp[i][j]}`, frame(`(${i},${j})`, i, j), {
          vars: vars(['i', i], ['j', j], ['上', dp[i - 1][j]], ['左', dp[i][j - 1]], ['dp[i][j]', dp[i][j], 'done']),
        });
      }
    }

    const ans = dp[m - 1][n - 1];
    builder.push(7, `右下 dp[${m - 1}][${n - 1}] = ${ans} が答え`, frame('完了', m - 1, n - 1), {
      vars: vars(['答え', ans, 'done']),
    });
    return builder.done(String(ans));
  },
  cases: [
    { label: '基本', input: '3, 7', expect: '28' },
    { label: '1 行', input: '1, 5', expect: '1' },
    { label: '正方形', input: '3, 3', expect: '6' },
    { label: '1x1', input: '1, 1', expect: '1' },
  ],
  related: ['minimum-path-sum', 'matrix-power-fib'],
};



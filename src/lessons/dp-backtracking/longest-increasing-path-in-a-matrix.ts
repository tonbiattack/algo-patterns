import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberMatrix } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[][] {
  const matrix = parseNumberMatrix(raw, { name: '行列', minRows: 1, minCols: 1 });
  if (matrix.length > 4 || matrix[0].length > 4) {
    throw new InputError('可視化のため行列は 4x4 以内にしてください。');
  }
  for (const row of matrix) {
    for (const v of row) {
      if (v < 0 || v > 50) throw new InputError('値は 0〜50 の整数にしてください。');
    }
  }
  return matrix;
}

function run(raw: string): Trace {
  const mat = parse(raw);
  const t = new TraceBuilder();
  const m = mat.length;
  const n = mat[0].length;
  const dp: number[][] = Array.from({ length: m }, () => Array(n).fill(1));

  const dpFrame = (ar: number, ac: number, caption: string) => {
    const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
    if (ar >= 0 && ac >= 0) marks.push({ row: ar, col: ac, tone: 'active' });
    return {
      table: table(
        dp.map((row) => row.map((v) => String(v))),
        { label: 'dp（そのマスから始まる最長増加路の長さ）', rowLabels: dp.map((_, i) => i), colLabels: dp[0].map((_, j) => j), marks },
      ),
      caption,
    };
  };

  const matFrame = (ar: number, ac: number, caption: string) => {
    const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' }[] = [];
    if (ar >= 0 && ac >= 0) marks.push({ row: ar, col: ac, tone: 'active' });
    return {
      table: table(
        mat.map((row) => row.map((v) => String(v))),
        { label: 'matrix', rowLabels: mat.map((_, i) => i), colLabels: mat[0].map((_, j) => j), marks },
      ),
      caption,
    };
  };

  t.push(
    2,
    'dp[r][c] を「(r,c) から始める最長増加路の長さ」とする。初期値は 1（自分自身）。',
    dpFrame(-1, -1, '初期化'),
    { vars: vars(['rows', m], ['cols', n]) },
  );

  t.push(
    3,
    '各マスは最低でも自分自身だけの経路があるので、すべて 1 から始める。',
    dpFrame(-1, -1, '初期値'),
    { vars: vars(['初期値', 1]) },
  );

  const cells: { r: number; c: number; v: number }[] = [];
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      cells.push({ r, c, v: mat[r][c] });
    }
  }
  cells.sort((a, b) => a.v - b.v);

  t.push(
    4,
    '値の小さいマスから処理する。小さい隣接マスの dp はすでに確定している。',
    matFrame(-1, -1, '処理順の準備'),
    { vars: vars(['order', cells.map((x) => `${x.v}@(${x.r},${x.c})`).slice(0, 6).join(' ') + (cells.length > 6 ? ' ...' : '')]) },
  );

  t.push(
    8,
    '4方向（上下左右）を見て、自分より小さい隣の dp+1 で最長を更新する。',
    matFrame(-1, -1, '遷移ルール'),
    { vars: vars(['dirs', '4方向']) },
  );

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  let ans = 1;

  for (const cell of cells) {
    const { r, c, v } = cell;
    let best = 1;
    let from = '';
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
      if (mat[nr][nc] < v) {
        const cand = dp[nr][nc] + 1;
        if (cand > best) {
          best = cand;
          from = `(${nr},${nc})`;
        }
      }
    }
    dp[r][c] = best;
    if (best > ans) ans = best;

    t.push(
      15,
      from
        ? `(${r},${c}) 値${v}: 小さい隣 ${from} から伸ばせる。dp=${best}。`
        : `(${r},${c}) 値${v}: より小さい隣がない。dp=1。`,
      dpFrame(r, c, `(${r},${c})`),
      {
        vars: vars(
          ['r', r, 'active'],
          ['c', c],
          ['val', v],
          ['dp', best, best > 1 ? 'done' : 'muted'],
          ['ans', ans],
        ),
      },
    );
  }

  t.push(
    19,
    '全マスの dp が確定した。ans が全体の最大値になっている。',
    dpFrame(-1, -1, '集計完了'),
    { vars: vars(['ans', ans, 'done']) },
  );

  t.push(
    22,
    `答えは最長増加路の長さ ${ans}。`,
    dpFrame(-1, -1, '完了'),
    { vars: vars(['答え', ans, 'done']) },
  );

  return t.done(String(ans));
}

const codeTs = `function longestIncreasingPath(matrix: number[][]): number {
  const m = matrix.length;
  const n = matrix[0].length;
  const dp: number[][] = Array.from({ length: m }, () => Array(n).fill(1));
  const cells: { r: number; c: number; v: number }[] = [];
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      cells.push({ r, c, v: matrix[r][c] });
    }
  }
  cells.sort((a, b) => a.v - b.v);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let ans = 1;
  for (const cell of cells) {
    let best = 1;
    for (const [dr, dc] of dirs) {
      const nr = cell.r + dr;
      const nc = cell.c + dc;
      if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
      if (matrix[nr][nc] < cell.v) {
        const cand = dp[nr][nc] + 1;
        if (cand > best) best = cand;
      }
    }
    dp[cell.r][cell.c] = best;
    if (best > ans) ans = best;
  }
  return ans;
}`;

const codePython = `def longest_increasing_path(matrix):
    m, n = len(matrix), len(matrix[0])
    dp = [[1] * n for _ in range(m)]
    cells = [(matrix[r][c], r, c) for r in range(m) for c in range(n)]
    cells.sort()
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    ans = 1
    for v, r, c in cells:
        best = 1
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if nr < 0 or nr >= m or nc < 0 or nc >= n:
                continue
            if matrix[nr][nc] < v:
                cand = dp[nr][nc] + 1
                if cand > best:
                    best = cand
        dp[r][c] = best
        if best > ans:
            ans = best
    return ans`;

const codeGo = `func longestIncreasingPath(matrix [][]int) int {
    m, n := len(matrix), len(matrix[0])
    dp := make([][]int, m)
    type cell struct{ r, c, v int }
    cells := []cell{}
    for r := 0; r < m; r++ {
        dp[r] = make([]int, n)
        for c := 0; c < n; c++ {
            dp[r][c] = 1
            cells = append(cells, cell{r, c, matrix[r][c]})
        }
    }
    sort.Slice(cells, func(i, j int) bool { return cells[i].v < cells[j].v })
    dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
    ans := 1
    for _, cur := range cells {
        best := 1
        for _, d := range dirs {
            nr, nc := cur.r+d[0], cur.c+d[1]
            if nr < 0 || nr >= m || nc < 0 || nc >= n {
                continue
            }
            if matrix[nr][nc] < cur.v {
                cand := dp[nr][nc] + 1
                if cand > best { best = cand }
            }
        }
        dp[cur.r][cur.c] = best
        if best > ans { ans = best }
    }
    return ans
}`;

export const longestIncreasingPathInAMatrix: Lesson = {
  id: 'longest-increasing-path-in-a-matrix',
  plate: 187,
  title: 'Longest Increasing Path in a Matrix',
  pattern: 'DP（値の昇順処理 / DFS+メモ）',
  category: 'dp-backtracking',
  difficulty: 'advanced',
  summary:
    '行列上を上下左右に動き、値が厳密に増える最長経路を求める。値の小さいマスから dp を確定すると、隣接する小さいマスの結果を再利用できる。',
  tags: ['動的計画法', 'グラフ', 'DFS', 'メモ化'],
  problem:
    '整数の行列 matrix が与えられる。上下左右に隣接するマスへ移動できるとき、値が厳密に増加する経路のうち最長の長さを返せ。経路の長さは通ったマスの個数とする。\n\n入力は m 行の行列（各行は空白またはカンマ区切り）。',
  inputSpec: 'm 行の整数行列。例:\n9 9 4\n6 6 8\n2 1 1',
  outputSpec: '最長増加路の長さ（整数）。',
  constraints: ['1 <= m, n <= 4（可視化用）', '0 <= 値 <= 50'],
  applicability: [
    '遷移が「より大きい隣」だけに限定され、DAG的に処理できるとき。',
    '各セルからの答えをメモ化して再利用したいとき。',
  ],
  counterexamples: [
    '同じ値への移動も許すと循環が起き得て、この単純なDP順では壊れる。',
    '4方向ではなく任意の辺を持つ一般グラフでは SCC など別処理が必要。',
  ],
  insight:
    '値が厳密に増えるので、より小さいマスから大きいマスへは戻れない。値の昇順に処理すれば、あるマスを計算するとき「より小さい隣」の dp は確定済み。dp[r][c] = 1 + max(dp[小さい隣])。',
  pitfalls: [
    '「同じ値」は増加ではないので遷移してはいけない（厳密に >）。',
    'DFS+メモで実装する場合、訪問中フラグと確定済みメモを混同しない。',
    '1x1 行列の答えは 1。',
  ],
  complexity: { time: 'O(mn log(mn))', space: 'O(mn)', note: 'ソート分が log、各マスで隣接4方向だけ確認。' },
  bruteForce: {
    name: '各マスからDFS全探索（メモなし）',
    time: 'O(2^(m*n))',
    space: 'O(m*n)',
    description: '同じマスからの最長路を何度も再計算して爆発する。メモ化で各マス1回にする。',
  },
  defaultInput: '9 9 4\n6 6 8\n2 1 1',
  presets: [
    { label: '基本', input: '9 9 4\n6 6 8\n2 1 1' },
    { label: '一直線', input: '1 2 3 4' },
    { label: '同値あり', input: '1 1\n1 1' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: '9 9 4\n6 6 8\n2 1 1', expect: '4' },
    { label: '一直線', input: '1 2 3 4', expect: '4' },
    { label: '同値あり', input: '1 1\n1 1', expect: '1' },
    { label: '1マス', input: '7', expect: '1' },
  ],
  related: ['max-area-of-island', 'minimum-path-sum', 'word-search'],
};

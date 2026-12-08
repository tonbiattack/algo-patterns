import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberMatrix } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const codeTs = `function swimInWater(grid: number[][]): number {
  const n = grid.length;
  const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(Infinity));
  const visited: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  dist[0][0] = grid[0][0];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let k = 0; k < n * n; k++) {
    let r = -1;
    let c = -1;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!visited[i][j] && dist[i][j] < best) {
          best = dist[i][j];
          r = i;
          c = j;
        }
      }
    }
    if (r === -1) break;
    visited[r][c] = true;
    if (r === n - 1 && c === n - 1) return dist[r][c];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || visited[nr][nc]) continue;
      const next = Math.max(dist[r][c], grid[nr][nc]);
      if (next < dist[nr][nc]) dist[nr][nc] = next;
    }
  }
  return dist[n - 1][n - 1];
}`;

const codePython = `def swim_in_water(grid: list[list[int]]) -> int:
    n = len(grid)
    dist = [[float("inf")] * n for _ in range(n)]
    visited = [[False] * n for _ in range(n)]
    dist[0][0] = grid[0][0]
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    for _ in range(n * n):
        r = c = -1
        best = float("inf")
        for i in range(n):
            for j in range(n):
                if not visited[i][j] and dist[i][j] < best:
                    best = dist[i][j]
                    r, c = i, j
        if r == -1:
            break
        visited[r][c] = True
        if r == n - 1 and c == n - 1:
            return dist[r][c]
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if nr < 0 or nr >= n or nc < 0 or nc >= n or visited[nr][nc]:
                continue
            nxt = max(dist[r][c], grid[nr][nc])
            if nxt < dist[nr][nc]:
                dist[nr][nc] = nxt
    return dist[n - 1][n - 1]`;

const codeGo = `func swimInWater(grid [][]int) int {
	n := len(grid)
	dist := make([][]int, n)
	visited := make([][]bool, n)
	for i := 0; i < n; i++ {
		dist[i] = make([]int, n)
		visited[i] = make([]bool, n)
		for j := 0; j < n; j++ {
			dist[i][j] = 1<<30
		}
	}
	dist[0][0] = grid[0][0]
	dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
	for k := 0; k < n*n; k++ {
		r, c, best := -1, -1, 1<<30
		for i := 0; i < n; i++ {
			for j := 0; j < n; j++ {
				if !visited[i][j] && dist[i][j] < best {
					best = dist[i][j]
					r, c = i, j
				}
			}
		}
		if r == -1 { break }
		visited[r][c] = true
		if r == n-1 && c == n-1 { return dist[r][c] }
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= n || nc < 0 || nc >= n || visited[nr][nc] { continue }
			next := dist[r][c]
			if grid[nr][nc] > next { next = grid[nr][nc] }
			if next < dist[nr][nc] { dist[nr][nc] = next }
		}
	}
	return dist[n-1][n-1]
}`;

function parse(raw: string): number[][] {
  const grid = parseNumberMatrix(raw.trim(), { name: 'grid', minRows: 1, minCols: 1 });
  const n = grid.length;
  if (grid.some((row) => row.length !== n)) {
    throw new InputError('n×n の正方行列を入力してください（行数と列数を同じにする）。');
  }
  if (n > 6) {
    throw new InputError('可視化のためグリッドは 6×6 以下にしてください。');
  }
  for (const row of grid) {
    for (const v of row) {
      if (v < 0 || v > 50) throw new InputError('各マスの高さは 0〜50 の整数にしてください。');
    }
  }
  // basic validity check for n*n unique-ish not required; NeetCode states values are unique but not necessary
  return grid;
}

function run(raw: string): Trace {
  const grid = parse(raw);
  const n = grid.length;
  const t = new TraceBuilder();
  const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(Infinity));
  const visited: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const frame = (active?: [number, number], settled?: [number, number]) => {
    const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (visited[i][j]) marks.push({ row: i, col: j, tone: 'done' });
      }
    }
    if (settled) marks.push({ row: settled[0], col: settled[1], tone: 'done' });
    if (active) marks.push({ row: active[0], col: active[1], tone: 'active' });
    return {
      table: table(
        grid.map((row, i) => row.map((v, j) => (visited[i][j] || (active && active[0] === i && active[1] === j) || dist[i][j] !== Infinity ? `${v}(${dist[i][j] === Infinity ? '∞' : dist[i][j]})` : `${v}`))),
        { label: 'grid (高さ / 到達コスト)', rowLabels: grid.map((_, i) => String(i)), colLabels: grid[0].map((_, j) => String(j)), marks }
      ),
    };
  };

  t.push(2, `n=${n} のグリッドを受け取る。各マスの高さが水位の壁になる。`, frame(), {
    vars: vars(['n', n], ['start', `(${0},${0})=${grid[0][0]}`], ['goal', `(${n - 1},${n - 1})=${grid[n - 1][n - 1]}`]),
  });

  dist[0][0] = grid[0][0];
  t.push(5, `出発点 (0,0) の到達コストは grid[0][0]=${grid[0][0]}。`, frame([0, 0]), {
    vars: vars(['dist[0][0]', dist[0][0], 'active']),
  });

  let steps = 0;
  for (let k = 0; k < n * n; k++) {
    let r = -1;
    let c = -1;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (!visited[i][j] && dist[i][j] < best) {
          best = dist[i][j];
          r = i;
          c = j;
        }
      }
    }
    if (r === -1) break;
    visited[r][c] = true;
    if (steps < 40) {
      t.push(16, `未確定の中で dist が最小の (${r},${c}) (コスト ${best}) を確定する。`, frame([r, c]), {
        vars: vars(['確定', `(${r},${c})`, 'active'], ['cost', best]),
      });
      steps++;
    }

    if (r === n - 1 && c === n - 1) {
      t.push(18, `ゴール (${n - 1},${n - 1}) を確定した。最小到達時間は ${dist[r][c]}。`, frame([r, c], [r, c]), {
        vars: vars(['答え', dist[r][c], 'done']),
      });
      return t.done(String(dist[r][c]));
    }

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n || visited[nr][nc]) continue;
      const next = Math.max(dist[r][c], grid[nr][nc]);
      const before = dist[nr][nc];
      if (next < dist[nr][nc]) dist[nr][nc] = next;
      if (steps < 40) {
        t.push(24, `(${r},${c}) から (${nr},${nc}) を緩和: max(${dist[r][c]}, ${grid[nr][nc]})=${next} ${next < before ? `< ${before === Infinity ? '∞' : before} なので更新` : `>= ${before === Infinity ? '∞' : before} なので据え置き`}。`, frame([nr, nc]), {
          vars: vars(['from', `(${r},${c})`], ['to', `(${nr},${nc})`, next < before ? 'done' : 'muted'], ['next', next, next < before ? 'done' : 'muted']),
        });
        steps++;
      }
    }
  }

  t.push(27, `全マスを処理した。ゴールの最小到達時間は ${dist[n - 1][n - 1]}。`, frame([n - 1, n - 1]), {
    vars: vars(['答え', dist[n - 1][n - 1], 'done']),
  });
  return t.done(String(dist[n - 1][n - 1]));
}

export const swimInRisingWater: Lesson = {
  id: 'swim-in-rising-water',
  plate: 175,
  title: 'Swim in Rising Water',
  pattern: 'Dijkstra（グリッド最小最大パス）',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '水位 t で高さ t 以下のマスだけ通れるとき、(0,0) から (n-1,n-1) へ到達できる最小時刻を Dijkstra で求める。',
  tags: ['グラフ', 'Dijkstra', '最短経路', 'ヒープ', 'グリッド'],
  problem:
    'n x n のグリッド grid が与えられる。grid[i][j] はそのマスの高さ（標高）を表す。\n\n時刻 t では、水位が t まで上がっており、高さが t 以下のマスだけを上下左右に泳いで移動できる。スタートは (0,0)、ゴールは (n-1,n-1)。\n\nゴールに到達できるようになる最小の時刻 t を返せ。',
  inputSpec:
    'n 行のグリッド。各行は空白区切りの整数（例: 0 2 / 1 3）。',
  outputSpec: 'ゴールに到達できる最小時刻を整数で返す。',
  constraints: ['n == grid.length == grid[i].length', '1 <= n <= 6（可視化のため）', '0 <= grid[i][j] <= 50'],
  applicability: [
    '経路コストが「辺の和」ではなく「通ったマスの最大値」で決まる最小化問題。',
    '重み（ここでは高さ）が非負で、確定した最小コストが後から良くならない。',
    'グリッドをグラフとみなし、Dijkstra（または Union-Find）で解ける。',
  ],
  counterexamples: [
    'コストが通過マスの合計なら通常の最短路（Dijkstra の距離和）になるが、定義が違う。',
    '水位が単調に上がる二値到達判定としても解けるが、本教材では Dijkstra で直接最小化する。',
    '負の重みがある一般グラフでは Dijkstra の前提が崩れる。',
  ],
  insight:
    'ある経路の「必要な時刻」は、その経路上で最も高いマスの高さ（ボトルネック）で決まる。Dijkstra で dist を「ここまで来るのに必要な最小の最大高さ」として持ち、未確定の中で dist が最小のマスを確定して隣接へ next = max(dist[r][c], grid[nr][nc]) で緩和すると、ゴール確定時の dist が答えになる。',
  pitfalls: [
    '距離の和ではなく max で緩和する点が通常の Dijkstra と違う。',
    'スタート時刻は 0 ではなく grid[0][0]（最初のマスに立つ時点でその高さが必要）。',
    '訪問済みマスを再緩和しないようにする（確定済みは最小が確定している）。',
  ],
  complexity: { time: 'O(n^2 log n)', space: 'O(n^2)', note: '優先度付きキューを使う場合。ここでは理解のため線形探索版（O(n^4)）に相当する実装でも n<=6 なら十分。' },
  bruteForce: {
    name: '時刻 t を二分探索 + BFS/DFS 到達判定',
    time: 'O(n^2 log M)',
    space: 'O(n^2)',
    description: 't を固定して「高さ<=t だけ通れるか」を判定する二分探索も有効。Dijkstra は1回の探索で直接求める。',
  },
  defaultInput: '0 2\n1 3',
  presets: [
    { label: '基本 2x2', input: '0 2\n1 3' },
    { label: '3x3', input: '0 1 2\n2 3 4\n8 7 5' },
    { label: '待ちが必要', input: '0 1 2 3 4\n24 23 22 21 5\n12 13 14 15 16\n11 17 18 19 20\n10 9 8 7 6' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本 2x2', input: '0 2\n1 3', expect: '3' },
    { label: '3x3', input: '0 1 2\n2 3 4\n8 7 5', expect: '5' },
    { label: '1x1', input: '0', expect: '0' },
  ],
  related: ['dijkstra', 'grid-islands'],
};

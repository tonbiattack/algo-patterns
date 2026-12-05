import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface GridInput {
  grid: number[][];
  rows: number;
  cols: number;
}

function parse(raw: string): GridInput {
  const lines = raw
    .trim()
    .split(/\n|\\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (lines.length === 0) throw new InputError('グリッドを入力してください（例: 0 0 1 / 0 # 0 / 1 0 0）。');
  if (lines.length > 8) throw new InputError('行数は 8 以下にしてください。');
  const rows: number[][] = [];
  let cols = -1;
  for (const line of lines) {
    const tokens = line.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
    if (tokens.length === 0) continue;
    if (cols === -1) cols = tokens.length;
    if (tokens.length !== cols) throw new InputError('各行の列数をそろえてください。');
    if (cols > 8) throw new InputError('列数は 8 以下にしてください。');
    const row: number[] = [];
    for (const tok of tokens) {
      if (tok === '#') row.push(-2); // wall
      else if (tok === '0') row.push(-1); // empty unknown
      else if (tok === '1') row.push(0);  // source
      else throw new InputError(`「${tok}」は使えません。0=空き, 1=水源, #=壁 で入力してください。`);
    }
    rows.push(row);
  }
  if (cols === null || cols <= 0) throw new InputError('グリッドが空です。');
  return { grid: rows, rows: rows.length, cols: cols as number };
}

function run(raw: string): Trace {
  const { grid, rows, cols } = parse(raw);
  const t = new TraceBuilder();
  const dist = grid.map((r) => r.slice());
  const q: [number, number][] = [];
  let sourceCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dist[r][c] === 0) {
        q.push([r, c]);
        sourceCount++;
      }
    }
  }

  const frame = (cr: number, cc: number, nr: number, nc: number) => {
    const marks: { row: number; col: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[] = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i === cr && j === cc) marks.push({ row: i, col: j, tone: 'active' });
        else if (i === nr && j === nc) marks.push({ row: i, col: j, tone: 'compare' });
        else if (dist[i][j] === -2) marks.push({ row: i, col: j, tone: 'muted' });
        else if (dist[i][j] >= 0) marks.push({ row: i, col: j, tone: 'done' });
      }
    }
    return {
      table: table(dist.map((row) => row.map((v) => (v === -2 ? '#' : v === -1 ? '?' : v))), {
        label: '各マスの最短距離（#=壁, ?=未到達）',
        rowLabels: Array.from({ length: rows }, (_, i) => i),
        colLabels: Array.from({ length: cols }, (_, i) => i),
        marks,
      }),
      arrays: [arr([q.length], { label: 'キュー長' })],
    };
  };

  t.push(3, `水源（1）を距離 0 として全てキューに入れる。空き（0）は未到達。`, frame(-1, -1, -1, -1), {
    vars: vars(['水源数', sourceCount], ['rows', rows], ['cols', cols]),
  });

  if (sourceCount === 0) {
    t.push(8, '水源が無いので、どの空きマスにも到達できない。', frame(-1, -1, -1, -1), {
      vars: vars(['答え', 'no-source', 'warn']),
    });
    // return grid as-is string
    const out = dist.map((row) => row.map((v) => (v === -2 ? '#' : '-1')).join(' ')).join('\n');
    return t.done(out);
  }

  let head = 0;
  while (head < q.length) {
    const [cr, cc] = q[head++] as [number, number];
    t.push(12, `(${cr},${cc})（距離 ${dist[cr][cc]}）から 4 方向へ広げる。`, frame(cr, cc, -1, -1), {
      vars: vars(['cur', `${cr},${cc}`, 'active'], ['dist', dist[cr][cc]]),
    });
    const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (dist[nr][nc] === -1) {
        dist[nr][nc] = dist[cr][cc] + 1;
        q.push([nr, nc]);
        t.push(18, `(${nr},${nc}) は未到達の空きマス。距離 ${dist[nr][nc]} を確定してキューへ。`, frame(cr, cc, nr, nc), {
          vars: vars(['next', `${nr},${nc}`, 'done'], ['dist', dist[nr][nc], 'done']),
        });
      }
    }
  }

  t.push(29, 'キューが空になった。全マスへの最短距離が確定した。', frame(-1, -1, -1, -1), {
    vars: vars(['確定数', q.length]),
  });

  const out = dist.map((row) => row.map((v) => (v === -2 ? '#' : String(v))).join(' ')).join('\n');
  return t.done(out);
}

const CODE_TS = `function nearestSource(grid: number[][]): number[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  // -1: empty, 0: source, -2: wall
  const dist = grid.map((r) => r.slice());
  const q: [number, number][] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dist[r][c] === 0) q.push([r, c]); // 全水源を最初に入れる
    }
  }

  let head = 0;
  while (head < q.length) {
    const [cr, cc] = q[head++];
    const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (dist[nr][nc] === -1) {
        dist[nr][nc] = dist[cr][cc] + 1; // 最初に届いた距離が最短
        q.push([nr, nc]);
      }
    }
  }
  return dist;
}`;

const CODE_PY = `from collections import deque

def nearest_source(grid):
    rows = len(grid)
    cols = len(grid[0])
    # -1: empty, 0: source, -2: wall
    dist = [row[:] for row in grid]
    q = deque()

    for r in range(rows):
        for c in range(cols):
            if dist[r][c] == 0:
                q.append((r, c))  # 全水源を最初に入れる

    while q:
        cr, cc = q.popleft()
        for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            nr, nc = cr + dr, cc + dc
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if dist[nr][nc] == -1:
                dist[nr][nc] = dist[cr][cc] + 1  # 最初に届いた距離が最短
                q.append((nr, nc))
    return dist`;

const CODE_GO = `func nearestSource(grid [][]int) [][]int {
	rows := len(grid)
	cols := len(grid[0])
	// -1: empty, 0: source, -2: wall
	dist := make([][]int, rows)
	for r := 0; r < rows; r++ {
		dist[r] = make([]int, cols)
		copy(dist[r], grid[r])
	}
	q := [][2]int{}

	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if dist[r][c] == 0 {
				q = append(q, [2]int{r, c}) // 全水源を最初に入れる
			}
		}
	}

	for head := 0; head < len(q); head++ {
		cr, cc := q[head][0], q[head][1]
		dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
		for _, d := range dirs {
			nr, nc := cr+d[0], cc+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			if dist[nr][nc] == -1 {
				dist[nr][nc] = dist[cr][cc] + 1 // 最初に届いた距離が最短
				q = append(q, [2]int{nr, nc})
			}
		}
	}
	return dist
}`;

export const multiSourceBfs: Lesson = {
  id: 'multi-source-bfs',
  plate: 79,
  title: '多始点 BFS（最も近い水源）',
  pattern: '多始点 BFS — 距離場',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '複数の始点を同時に距離 0 でキューへ入れて BFS すると、各マスの最も近い始点までの距離が一度に求まる。',
  tags: ['BFS', 'グリッド', '最短距離', '多始点'],
  problem:
    'グリッド上に水源（1）、空きマス（0）、壁（#）がある。各マスについて、最も近い水源までの上下左右の移動回数を求めたい。\n\nグリッドが与えられる。各マスの距離を書いたグリッドを返せ。水源は 0、壁は #、到達不能な空きマスは -1 とする。',
  inputSpec:
    '行を改行または「/」で区切る。各行は 0（水源候補ではなく空き）, 1（水源）, #（壁）を空白区切りで並べる。例: 0 0 1 / 0 # 0 / 1 0 0',
  outputSpec: '距離グリッド（空白区切り、行は改行）。壁は #、到達不能は -1。',
  constraints: ['1 ≤ 行数・列数 ≤ 8', 'セルは 0 / 1 / # のみ', '水源が複数あってもよい', '移動は上下左右'],
  applicability: [
    '「最も近い◯◯までの距離」を全マスについて求めたい。',
    '始点が複数あり、どの始点からでも同じコストで広がる。',
    '辺コストが等しいグリッド最短距離なので BFS が使える。',
  ],
  counterexamples: [
    '始点を 1 つずつ BFS して min を取ると無駄が多い（多始点 BFS なら 1 回）。',
    '移動コストがマスごとに異なるなら 0-1 BFS や Dijkstra を検討する。',
    '斜め移動を許すなら隣接方向の定義が変わる。',
  ],
  insight:
    '複数の水源を最初に全部キューへ入れ、距離 0 として同時に広げる。BFS は距離の小さい順に確定するので、ある空きマスに最初に届いた水源が最も近い水源になる。始点が複数でも BFS は 1 回で済む。',
  pitfalls: [
    '水源を 1 つずつ別々に BFS すると O(始点数 * マス数) になりがち。多始点なら O(マス数)。',
    '壁を通らないようにする。壁は距離を上書きしない。',
    '到達不能マスを 0 のままにせず -1 で残す（入力の 0=空き と区別するため内部表現に注意）。',
  ],
  complexity: { time: 'O(R*C)', space: 'O(R*C)', note: '各セルは高々 1 回だけキューに入る。' },
  bruteForce: {
    name: '各空きマスから最近の水源を個別に BFS',
    time: 'O(R*C * R*C)',
    space: 'O(R*C)',
    description: '空きマスごとに BFS をやり直すと二乗になる。始点側を全部入れる多始点 BFS で一回で済む。',
  },
  defaultInput: '0 0 1\n0 # 0\n1 0 0',
  presets: [
    { label: '基本', input: '0 0 1\n0 # 0\n1 0 0' },
    { label: '壁で分断', input: '1 # 0\n# # 0\n0 0 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '0 0 1\n0 # 0\n1 0 0', expect: '2 1 0\n1 # 1\n0 1 2' },
    { label: '壁で分断', input: '1 # 0\n# # 0\n0 0 0', expect: '0 # -1\n# # -1\n-1 -1 -1' },
    { label: '水源なし', input: '0 0\n0 0', expect: '-1 -1\n-1 -1' },
    { label: '全部水源', input: '1 1\n1 1', expect: '0 0\n0 0' },
  ],
  related: ['grid-islands', 'shortest-path-bfs'],
};





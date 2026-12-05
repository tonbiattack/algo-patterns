import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface GridInput {
  grid: string[][];
  rows: number;
  cols: number;
}

function parse(raw: string): GridInput {
  const lines = raw
    .trim()
    .split(/\n|\\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (lines.length === 0) throw new InputError('グリッドを入力してください（例: 110 / 110 / 001）。');
  if (lines.length > 8) throw new InputError('行数は 8 以下にしてください。');
  const cols = lines[0].length;
  if (cols === 0 || cols > 8) throw new InputError('列数は 1 以上 8 以下にしてください。');
  const grid: string[][] = [];
  for (const line of lines) {
    if (line.length !== cols) throw new InputError('各行の長さをそろえてください。');
    if (!/^[01]+$/.test(line)) throw new InputError('グリッドは 0 と 1 だけで入力してください（1=陸, 0=水）。');
    grid.push(line.split(''));
  }
  return { grid, rows: grid.length, cols };
}

function run(raw: string): Trace {
  const { grid, rows, cols } = parse(raw);
  const t = new TraceBuilder();
  const g = grid.map((r) => r.slice());
  let count = 0;

  const frame = (r: number, c: number, note?: string) => {
    const marks: { row: number; col: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[] = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i === r && j === c) marks.push({ row: i, col: j, tone: 'active' });
        else if (g[i][j] === '2') marks.push({ row: i, col: j, tone: 'done' });
        else if (g[i][j] === '0') marks.push({ row: i, col: j, tone: 'muted' });
      }
    }
    return {
      table: table(g.map((row) => row.map((v) => (v === '2' ? '✓' : v))), {
        label: note ?? 'グリッド（1=陸, 0=水, ✓=訪問済み）',
        rowLabels: Array.from({ length: rows }, (_, i) => i),
        colLabels: Array.from({ length: cols }, (_, i) => i),
        marks,
      }),
      arrays: [arr([count], { label: '島の数' })],
    };
  };

  t.push(2, 'グリッドを上から順に走査する。1 を見つけたら新しい島として BFS で塗りつぶす。', frame(-1, -1), {
    vars: vars(['rows', rows], ['cols', cols]),
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      t.push(4, `セル (${r},${c}) を確認する。値は '${g[r][c]}'。`, frame(r, c), {
        vars: vars(['r', r], ['c', c], ['cell', g[r][c]]),
      });
      if (g[r][c] === '1') {
        count++;
        t.push(7, `(${r},${c}) は未訪問の陸。島の数を ${count} に増やして BFS を始める。`, frame(r, c), {
          vars: vars(['count', count, 'active']),
        });
        const q: [number, number][] = [[r, c]];
        g[r][c] = '2';
        t.push(10, `(${r},${c}) を訪問済み（2）にしてキューに入れる。`, frame(r, c), {
          vars: vars(['start', `${r},${c}`]),
        });
        while (q.length > 0) {
          const [cr, cc] = q.shift() as [number, number];
          t.push(12, `キューから (${cr},${cc}) を取り出し、4 方向を調べる。`, frame(cr, cc), {
            vars: vars(['cur', `${cr},${cc}`, 'active']),
          });
          const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === '1') {
              g[nr][nc] = '2';
              q.push([nr, nc]);
              t.push(17, `(${nr},${nc}) は陸なので訪問済みにしてキューへ追加。`, frame(nr, nc), {
                vars: vars(['next', `${nr},${nc}`, 'done']),
              });
            }
          }
        }
        t.push(20, `この島の BFS が終わった。`, frame(-1, -1), {
          vars: vars(['count', count, 'done']),
        });
      }
    }
  }

  t.push(23, `走査が終わった。島の数は ${count}。`, frame(-1, -1), {
    vars: vars(['答え', count, 'done']),
  });
  return t.done(String(count));
}

const CODE_TS = `function numIslands(grid: string[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  let count = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        count++;
        const q: [number, number][] = [[r, c]];
        grid[r][c] = '2'; // visited
        while (q.length > 0) {
          const [cr, cc] = q.shift() as [number, number];
          const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === '1') {
              grid[nr][nc] = '2';
              q.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return count;
}`;

const CODE_PY = `from collections import deque

def num_islands(grid):
    rows = len(grid)
    cols = len(grid[0])
    count = 0

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                count += 1
                q = deque([(r, c)])
                grid[r][c] = "2"  # visited
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                            grid[nr][nc] = "2"
                            q.append((nr, nc))
    return count`;

const CODE_GO = `func numIslands(grid [][]byte) int {
	rows := len(grid)
	cols := len(grid[0])
	count := 0

	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if grid[r][c] == '1' {
				count++
				q := [][2]int{{r, c}}
				grid[r][c] = '2' // visited
				for len(q) > 0 {
					cur := q[0]
					q = q[1:]
					cr, cc := cur[0], cur[1]
					dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
					for _, d := range dirs {
						nr, nc := cr+d[0], cc+d[1]
						if nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1' {
							grid[nr][nc] = '2'
							q = append(q, [2]int{nr, nc})
						}
					}
				}
			}
		}
	}
	return count
}`;

export const gridIslands: Lesson = {
  id: 'grid-islands',
  plate: 77,
  title: 'グリッドの島の数',
  pattern: 'グリッド BFS — 連結成分',
  category: 'graph-tree',
  difficulty: 'basic',
  summary: 'グリッド上の陸マスを上下左右でつなげて島とみなし、未訪問の陸から BFS して島の数を数える。',
  tags: ['グリッド', 'BFS', 'DFS', '連結成分'],
  problem:
    '海図が 0（海）と 1（陸）のマス目で与えられる。上下左右につながっている陸のまとまりを 1 つの島と数えるとき、島はいくつあるか。\n\n0/1 の行列を表す文字列が与えられる。島の数を返せ。',
  inputSpec:
    '行を改行または「/」で区切り、各行は 0 と 1 の並びで書く。例: 11000/11000/00100/00011',
  outputSpec: '島の数を整数で返す。',
  constraints: ['1 ≤ 行数・列数 ≤ 8', '各セルは 0 または 1', 'つながりは上下左右（斜めは含まない）'],
  applicability: [
    'グリッド上の連結領域の個数を数えたい。',
    '隣接が上下左右の 4 方向で定義される。',
    '訪問済みをマークして二重カウントを防げる。',
  ],
  counterexamples: [
    '斜めも同じ島とみなす定義なら 8 方向に変える必要がある。',
    '島の面積や周囲長を求める問題はカウントの中身が変わる。',
    'グリッドが巨大で再帰深さが足りない言語では BFS か明示スタックが安全。',
  ],
  insight:
    '未訪問の陸マスを見つけた瞬間に島を 1 つ発見したことになる。そこから到達できる陸をすべて訪問済みにしてしまえば、同じ島を二度数えない。これはグラフの連結成分数え上げをグリッドに落としたもの。',
  pitfalls: [
    '訪問済みマークを付け忘れると同じ島を何度も数える（または無限ループ）。',
    '斜めを見てしまう/見落とすなど、隣接方向の定義を取り違える。',
    'グリッドを破壊的に書き換える実装では、元データが必要ならコピーする。',
  ],
  complexity: { time: 'O(R*C)', space: 'O(R*C)', note: '各セルを高々定数回だけ訪れる。キューは最悪で島全体を持つ。' },
  bruteForce: {
    name: '毎回全体を再走査して同じ島を探す',
    time: 'O((R*C)^2) になりうる',
    space: 'O(R*C)',
    description: '未訪問判定を毎回全探索すると無駄が大きい。訪問フラグで一度だけ塗れば線形で済む。',
  },
  defaultInput: '11000\n11000\n00100\n00011',
  presets: [
    { label: '基本', input: '11000\n11000\n00100\n00011' },
    { label: '島なし', input: '000\n000' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '11000\n11000\n00100\n00011', expect: '3' },
    { label: '島なし', input: '000\n000', expect: '0' },
    { label: '全部つながる', input: '111\n101\n111', expect: '1' },
    { label: '1 マス', input: '1', expect: '1' },
  ],
  related: ['connected-components', 'multi-source-bfs'],
};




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
  if (lines.length === 0) throw new InputError('グリッドを入力してください（例: 110 / 010 / 000）。');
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
  let best = 0;

  const frame = (r: number, c: number, area: number, note?: string) => {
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
      arrays: [arr([best], { label: '最大面積' }), arr([area], { label: '現在の面積' })],
    };
  };

  t.push(2, 'グリッドを走査し、未訪問の陸を見つけたら BFS で面積を数える。', frame(-1, -1, 0), {
    vars: vars(['rows', rows], ['cols', cols]),
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      t.push(6, `セル (${r},${c}) を確認。値='${g[r][c]}'。`, frame(r, c, 0), {
        vars: vars(['r', r], ['c', c], ['cell', g[r][c]]),
      });
      if (g[r][c] === '1') {
        let area = 0;
        const q: [number, number][] = [[r, c]];
        g[r][c] = '2';
        area++;
        t.push(8, `(${r},${c}) は未訪問の陸。面積カウント開始（area=1）。`, frame(r, c, area), {
          vars: vars(['start', `${r},${c}`], ['area', area, 'active']),
        });
        while (q.length > 0) {
          const [cr, cc] = q.shift() as [number, number];
          t.push(12, `(${cr},${cc}) から 4 方向を調べる。`, frame(cr, cc, area), {
            vars: vars(['cur', `${cr},${cc}`, 'active'], ['area', area]),
          });
          const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === '1') {
              g[nr][nc] = '2';
              area++;
              q.push([nr, nc]);
              t.push(17, `(${nr},${nc}) は陸。訪問済みにして area=${area}。`, frame(nr, nc, area), {
                vars: vars(['next', `${nr},${nc}`, 'done'], ['area', area, 'active']),
              });
            }
          }
        }
        if (area > best) {
          best = area;
          t.push(21, `この島の面積 ${area} が最大を更新。best=${best}。`, frame(-1, -1, area), {
            vars: vars(['best', best, 'done'], ['area', area]),
          });
        } else {
          t.push(21, `この島の面積 ${area}。最大 ${best} は更新せず。`, frame(-1, -1, area), {
            vars: vars(['best', best], ['area', area]),
          });
        }
      }
    }
  }

  t.push(25, `走査完了。最大の島の面積は ${best}。`, frame(-1, -1, 0), {
    vars: vars(['答え', best, 'done']),
  });
  return t.done(String(best));
}

const CODE_TS = `function maxAreaOfIsland(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  let best = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) {
        let area = 0;
        const q: [number, number][] = [[r, c]];
        grid[r][c] = 2; // visited
        area++;
        while (q.length > 0) {
          const [cr, cc] = q.shift() as [number, number];
          const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1) {
              grid[nr][nc] = 2;
              area++;
              q.push([nr, nc]);
            }
          }
        }
        if (area > best) best = area;
      }
    }
  }
  return best;
}`;

const CODE_PY = `from collections import deque

def max_area_of_island(grid):
    rows = len(grid)
    cols = len(grid[0])
    best = 0

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                area = 0
                q = deque([(r, c)])
                grid[r][c] = 2  # visited
                area += 1
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                            grid[nr][nc] = 2
                            area += 1
                            q.append((nr, nc))
                if area > best:
                    best = area
    return best`;

const CODE_GO = `func maxAreaOfIsland(grid [][]int) int {
	rows := len(grid)
	cols := len(grid[0])
	best := 0

	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if grid[r][c] == 1 {
				area := 0
				q := [][2]int{{r, c}}
				grid[r][c] = 2 // visited
				area++
				for len(q) > 0 {
					cur := q[0]
					q = q[1:]
					cr, cc := cur[0], cur[1]
					dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
					for _, d := range dirs {
						nr, nc := cr+d[0], cc+d[1]
						if nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == 1 {
							grid[nr][nc] = 2
							area++
							q = append(q, [2]int{nr, nc})
						}
					}
				}
				if area > best {
					best = area
				}
			}
		}
	}
	return best
}`;

export const maxAreaOfIsland: Lesson = {
  id: 'max-area-of-island',
  plate: 155,
  title: 'Max Area of Island',
  pattern: '連結成分の面積',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: 'グリッド上で上下左右につながる陸の連結成分を BFS で塗りつぶし、最大面積を求める。',
  tags: ['グリッド', 'BFS', 'DFS', '連結成分'],
  problem:
    '0（海）と 1（陸）のグリッドが与えられる。上下左右につながる陸のまとまりを島とし、最も大きい島の面積（マス数）を返せ。島がなければ 0。',
  inputSpec: '行を改行または "/" で区切り、各行は 0 と 1 の並び（例: 110/010/000）。',
  outputSpec: '最大の島の面積を整数で返す。',
  constraints: ['1 ≤ 行数・列数 ≤ 8', '各セルは 0 または 1', 'つながりは上下左右（斜めは含まない）'],
  applicability: [
    'グリッド上の連結領域の大きさを測りたい',
    '未訪問の陸から到達可能なマスをすべて数えたい',
  ],
  counterexamples: [
    '斜めも同じ島とみなすなら 8 方向に変える必要がある',
    '島の個数だけなら面積カウントは不要',
  ],
  insight:
    '島の数え上げ（Number of Islands）と同じく、未訪問の陸を起点に BFS で連結成分全体を塗る。違いは「個数を +1」ではなく「到達マス数を数えて最大を更新」するだけ。',
  pitfalls: [
    '訪問済みマークを付けないと同じマスを二重に数え、無限ループにもなりうる',
    '起点マス自身も面積に含める（キューに入れた時点で +1）',
    'グリッドを破壊的に書き換えるので元が必要ならコピーする',
  ],
  complexity: { time: 'O(R*C)', space: 'O(R*C)', note: '各セルを高々一度だけ訪れる' },
  bruteForce: {
    name: '毎回全体を再走査',
    time: 'O((R*C)^2) になりうる',
    space: 'O(R*C)',
    description: '訪問済みを持たずに同じ島を何度も探索すると無駄が大きい。',
  },
  defaultInput: '1100\n0100\n0011\n0011',
  presets: [
    { label: '基本', input: '1100\n0100\n0011\n0011' },
    { label: '島なし', input: '000\n000' },
    { label: '全部陸', input: '11\n11' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1100\n0100\n0011\n0011', expect: '4' },
    { label: '島なし', input: '000\n000', expect: '0' },
    { label: '全部陸', input: '11\n11', expect: '4' },
    { label: '細長い', input: '10101\n10101\n10101', expect: '3' },
  ],
  related: ['grid-islands', 'connected-components'],
};

import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberMatrix } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface GridInput {
  h: number[][];
  rows: number;
  cols: number;
}

function parse(raw: string): GridInput {
  const h = parseNumberMatrix(raw, { name: '高さグリッド', minRows: 1, minCols: 1 });
  if (h.length > 6 || h[0].length > 6) throw new InputError('グリッドは 6x6 以下にしてください。');
  for (const row of h) for (const v of row) if (v < 0 || v > 9) throw new InputError('高さは 0〜9 の整数にしてください。');
  return { h, rows: h.length, cols: h[0].length };
}

export function solve(h: number[][]): [number, number][] {
  const rows = h.length;
  const cols = h[0].length;
  const pac = Array.from({ length: rows }, () => Array(cols).fill(false));
  const atl = Array.from({ length: rows }, () => Array(cols).fill(false));
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function dfs(r: number, c: number, vis: boolean[][]) {
    vis[r][c] = true;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (vis[nr][nc]) continue;
      if (h[nr][nc] < h[r][c]) continue; // 逆流: 高さが同じか高い方向へだけ登る
      dfs(nr, nc, vis);
    }
  }

  for (let c = 0; c < cols; c++) { dfs(0, c, pac); dfs(rows - 1, c, atl); }
  for (let r = 0; r < rows; r++) { dfs(r, 0, pac); dfs(r, cols - 1, atl); }

  const res: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (pac[r][c] && atl[r][c]) res.push([r, c]);
  return res;
}

function formatRes(res: [number, number][]): string {
  if (res.length === 0) return '[]';
  return res.map(([r, c]) => `(${r},${c})`).join(' ');
}

function run(raw: string): Trace {
  const { h, rows, cols } = parse(raw);
  const t = new TraceBuilder();
  const pac = Array.from({ length: rows }, () => Array(cols).fill(false));
  const atl = Array.from({ length: rows }, () => Array(cols).fill(false));
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  const frame = (r: number, c: number, ocean: 'pac' | 'atl' | 'both' | 'none', note: string) => {
    const marks: { row: number; col: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[] = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i === r && j === c) marks.push({ row: i, col: j, tone: 'active' });
        else if (pac[i][j] && atl[i][j]) marks.push({ row: i, col: j, tone: 'done' });
        else if (pac[i][j] || atl[i][j]) marks.push({ row: i, col: j, tone: 'compare' });
        else marks.push({ row: i, col: j, tone: 'muted' });
      }
    }
    return {
      table: table(h, {
        label: note,
        rowLabels: Array.from({ length: rows }, (_, i) => i),
        colLabels: Array.from({ length: cols }, (_, i) => i),
        marks,
      }),
      arrays: [arr([ocean === 'pac' ? 'Pacific' : ocean === 'atl' ? 'Atlantic' : ocean === 'both' ? 'Both' : '-'], { label: '現在の海' })],
    };
  };

  t.push(2, '海から逆向きに DFS する。海に隣接する辺から「高い/同じ高さ」へ登れるマスを辿る。', frame(-1, -1, 'none', '高さグリッド'), {
    vars: vars(['rows', rows], ['cols', cols]),
  });

  function dfs(r: number, c: number, vis: boolean[][], ocean: 'pac' | 'atl') {
    vis[r][c] = true;
    t.push(6, `${ocean === 'pac' ? '太平洋' : '大西洋'}から (${r},${c}) 高さ ${h[r][c]} に到達。`, frame(r, c, ocean, `${ocean === 'pac' ? '太平洋' : '大西洋'} 到達マップ`), {
      vars: vars(['r', r], ['c', c], ['h', h[r][c]]),
    });
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (vis[nr][nc]) continue;
      if (h[nr][nc] < h[r][c]) {
        t.push(10, `(${nr},${nc}) 高さ ${h[nr][nc]} < ${h[r][c]} なので海から逆流できない。`, frame(r, c, ocean, `${ocean === 'pac' ? '太平洋' : '大西洋'} 到達マップ`), {
          vars: vars(['from', `${r},${c}`], ['to', `${nr},${nc}`], ['判定', '低いのでNG']),
        });
        continue;
      }
      dfs(nr, nc, vis, ocean);
    }
  }

  t.push(14, '太平洋側（上辺と左辺）から DFS を始める。', frame(-1, -1, 'pac', '太平洋 到達マップ'), {
    vars: vars(['phase', 'Pacific']),
  });
  for (let c = 0; c < cols; c++) if (!pac[0][c]) dfs(0, c, pac, 'pac');
  for (let r = 0; r < rows; r++) if (!pac[r][0]) dfs(r, 0, pac, 'pac');

  t.push(16, '大西洋側（下辺と右辺）から DFS を始める。', frame(-1, -1, 'atl', '大西洋 到達マップ'), {
    vars: vars(['phase', 'Atlantic']),
  });
  for (let c = 0; c < cols; c++) if (!atl[rows - 1][c]) dfs(rows - 1, c, atl, 'atl');
  for (let r = 0; r < rows; r++) if (!atl[r][cols - 1]) dfs(r, cols - 1, atl, 'atl');

  const res: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (pac[r][c] && atl[r][c]) res.push([r, c]);

  // final frame highlighting both
  const marks: { row: number; col: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[] = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) marks.push({ row: i, col: j, tone: pac[i][j] && atl[i][j] ? 'done' : 'muted' });

  t.push(20, `両方の海に到達できるセルは ${res.length} 個。`, {
    table: table(h, { label: '両海到達セル（✓=両方）', rowLabels: Array.from({ length: rows }, (_, i) => i), colLabels: Array.from({ length: cols }, (_, i) => i), marks }),
    arrays: [arr([formatRes(res) || '[]'], { label: '答え' })],
  }, { vars: vars(['count', res.length, 'done'], ['cells', formatRes(res)]) });

  return t.done(formatRes(res));
}

const CODE_TS = `function pacificAtlantic(heights: number[][]): number[][] {
  const rows = heights.length;
  const cols = heights[0].length;
  const pac = Array.from({ length: rows }, () => Array(cols).fill(false));
  const atl = Array.from({ length: rows }, () => Array(cols).fill(false));
  const dirs: [number, number][] = [[1,0],[-1,0],[0,1],[0,-1]];

  function dfs(r: number, c: number, vis: boolean[][]) {
    vis[r][c] = true;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (vis[nr][nc]) continue;
      if (heights[nr][nc] < heights[r][c]) continue; // climb up
      dfs(nr, nc, vis);
    }
  }

  for (let c = 0; c < cols; c++) { dfs(0, c, pac); dfs(rows - 1, c, atl); }
  for (let r = 0; r < rows; r++) { dfs(r, 0, pac); dfs(r, cols - 1, atl); }

  const res: number[][] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (pac[r][c] && atl[r][c]) res.push([r, c]);
  return res;
}`;

const CODE_PY = `def pacific_atlantic(heights):
    rows, cols = len(heights), len(heights[0])
    pac = [[False] * cols for _ in range(rows)]
    atl = [[False] * cols for _ in range(rows)]
    dirs = [(1,0), (-1,0), (0,1), (0,-1)]

    def dfs(r, c, vis):
        vis[r][c] = True
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if vis[nr][nc]:
                continue
            if heights[nr][nc] < heights[r][c]:
                continue  # climb up (reverse flow)
            dfs(nr, nc, vis)

    for c in range(cols):
        dfs(0, c, pac)
        dfs(rows - 1, c, atl)
    for r in range(rows):
        dfs(r, 0, pac)
        dfs(r, cols - 1, atl)

    res = []
    for r in range(rows):
        for c in range(cols):
            if pac[r][c] and atl[r][c]:
                res.append([r, c])
    return res`;

const CODE_GO = `func pacificAtlantic(heights [][]int) [][]int {
	rows, cols := len(heights), len(heights[0])
	pac := make([][]bool, rows)
	atl := make([][]bool, rows)
	for i := 0; i < rows; i++ {
		pac[i] = make([]bool, cols)
		atl[i] = make([]bool, cols)
	}
	dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}

	var dfs func(int, int, [][]bool)
	dfs = func(r, c int, vis [][]bool) {
		vis[r][c] = true
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			if vis[nr][nc] {
				continue
			}
			if heights[nr][nc] < heights[r][c] {
				continue // climb up
			}
			dfs(nr, nc, vis)
		}
	}

	for c := 0; c < cols; c++ { dfs(0, c, pac); dfs(rows-1, c, atl) }
	for r := 0; r < rows; r++ { dfs(r, 0, pac); dfs(r, cols-1, atl) }

	res := [][]int{}
	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if pac[r][c] && atl[r][c] {
				res = append(res, []int{r, c})
			}
		}
	}
	return res
}`;

export const pacificAtlantic: Lesson = {
  id: 'pacific-atlantic-water-flow',
  plate: 157,
  title: 'Pacific Atlantic Water Flow',
  pattern: '海から逆 DFS',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '各海の岸から「高さが同じか高い」方向へ逆に登って到達集合を作り、両方に含まれるセルを返す。',
  tags: ['グラフ', 'DFS', 'BFS', 'グリッド'],
  problem:
    '各セルに高さが書かれたグリッドがある。上辺・左辺は太平洋、下辺・右辺は大西洋に接する。水は同じ高さか低い隣へ流れられる。\n\n太平洋にも大西洋にも水を流せるセルの座標をすべて求めよ。',
  inputSpec: '高さの数値行列を改行区切りで入力（各行は空白区切り、例: "1 2\\n4 3"）。値は 0〜9。',
  outputSpec: '該当セルを (r,c) 形式で空白区切り（行優先）。なければ []。',
  constraints: ['1 ≤ 行数・列数 ≤ 6', '0 ≤ height ≤ 9'],
  applicability: [
    '「流れ下る」条件をそのまま全セルから試すと重複が多いとき',
    'ゴール（海）側から逆向きに辿ると到達集合が一度で求まる',
  ],
  counterexamples: [
    '流下ルールが非単調・方向依存で逆向きが定義しにくい場合はそのまま使えない',
    '到達経路そのものが必要なら別途経路復元が要る',
  ],
  insight:
    '各セルから海へ流す代わりに、海から内陸へ「同じか高い」マスへ登る逆 DFS をする。太平洋到達集合と大西洋到達集合の積集合が答えになる。',
  pitfalls: [
    '順方向に「低い方へ流す」と同じセルを何度も探索しがち',
    '逆方向の条件は「次の高さ >= 現在の高さ」（同じ高さも可）',
    '四辺それぞれ（上・左・下・右）を開始点に含め忘れない',
  ],
  complexity: { time: 'O(R*C)', space: 'O(R*C)', note: '各海について各セルを高々一度だけ訪れる' },
  defaultInput: '1 2 2 3 5\n3 2 3 4 4\n2 4 5 3 1\n6 7 1 4 5\n5 1 1 2 4',
  presets: [
    { label: '基本', input: '1 2 2 3 5\n3 2 3 4 4\n2 4 5 3 1\n6 7 1 4 5\n5 1 1 2 4' },
    { label: '小さい', input: '1 2\n4 3' },
    { label: '平坦', input: '2 2\n2 2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '小さい', input: '1 2\n4 3', expect: '(0,1) (1,0) (1,1)' },
    { label: '平坦', input: '2 2\n2 2', expect: '(0,0) (0,1) (1,0) (1,1)' },
    { label: '単調増加', input: '1 2 3\n4 5 6', expect: '(0,2) (1,0) (1,1) (1,2)' },
  ],
  related: ['grid-islands', 'multi-source-bfs'],
};

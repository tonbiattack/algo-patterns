import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface GridInput {
  grid: string[][];
  rows: number;
  cols: number;
}

function parse(raw: string): GridInput {
  const text = parseText(raw, { name: '盤面', max: 200, allowSpace: true });
  const lines = text
    .split(/\n|\\n|;/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (lines.length === 0) throw new InputError('盤面を入力してください（例: XXXX / XOOX / XXOX / XOXX）。');
  if (lines.length > 8) throw new InputError('行数は 8 以下にしてください。');
  const cols = lines[0].length;
  if (cols === 0 || cols > 8) throw new InputError('列数は 1 以上 8 以下にしてください。');
  const grid: string[][] = [];
  for (const line of lines) {
    if (line.length !== cols) throw new InputError('各行の長さをそろえてください。');
    if (!/^[XO]+$/.test(line)) throw new InputError('盤面は X と O だけで入力してください。');
    grid.push(line.split(''));
  }
  return { grid, rows: grid.length, cols };
}

function run(raw: string): Trace {
  const { grid, rows, cols } = parse(raw);
  const t = new TraceBuilder();
  const g = grid.map((r) => r.slice());

  const frame = (r: number, c: number, note?: string) => {
    const marks: { row: number; col: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[] = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i === r && j === c) marks.push({ row: i, col: j, tone: 'active' });
        else if (g[i][j] === '#') marks.push({ row: i, col: j, tone: 'done' });
        else if (g[i][j] === 'X') marks.push({ row: i, col: j, tone: 'muted' });
      }
    }
    return {
      table: table(g.map((row) => row.map((v) => (v === '#' ? 'S' : v))), {
        label: note ?? '盤面（X=壁, O=空, S=境界とつながる安全な O）',
        rowLabels: Array.from({ length: rows }, (_, i) => i),
        colLabels: Array.from({ length: cols }, (_, i) => i),
        marks,
      }),
    };
  };

  const dirs: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  t.push(2, '囲まれた O だけを X にしたい。境界から到達できる O は安全なので先に印を付ける。', frame(-1, -1), {
    vars: vars(['rows', rows], ['cols', cols]),
  });

  const markSafe = (sr: number, sc: number) => {
    if (g[sr][sc] !== 'O') return;
    const q: [number, number][] = [[sr, sc]];
    g[sr][sc] = '#';
    t.push(8, `境界の (${sr},${sc}) から DFS/BFS で安全な O を S に印付けする。`, frame(sr, sc), {
      vars: vars(['start', `${sr},${sc}`]),
    });
    while (q.length > 0) {
      const [cr, cc] = q.shift() as [number, number];
      t.push(10, `(${cr},${cc}) を起点に 4 方向を調べる。`, frame(cr, cc), {
        vars: vars(['cur', `${cr},${cc}`, 'active']),
      });
      for (const [dr, dc] of dirs) {
        const nr = cr + dr;
        const nc = cc + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 'O') {
          g[nr][nc] = '#';
          q.push([nr, nc]);
          t.push(15, `(${nr},${nc}) は境界とつながる O。S にしてキューへ追加。`, frame(nr, nc), {
            vars: vars(['next', `${nr},${nc}`, 'done']),
          });
        }
      }
    }
  };

  for (let c = 0; c < cols; c++) {
    if (g[0][c] === 'O') markSafe(0, c);
    if (g[rows - 1][c] === 'O') markSafe(rows - 1, c);
  }
  for (let r = 0; r < rows; r++) {
    if (g[r][0] === 'O') markSafe(r, 0);
    if (g[r][cols - 1] === 'O') markSafe(r, cols - 1);
  }

  t.push(20, '境界から到達できる O はすべて S になった。残る O は囲まれている。', frame(-1, -1), {
    vars: vars(['phase', 'marked']),
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 'O') {
        g[r][c] = 'X';
        t.push(24, `(${r},${c}) は囲まれた O なので X に反転する。`, frame(r, c), {
          vars: vars(['r', r], ['c', c], ['set', 'X', 'warn']),
        });
      } else if (g[r][c] === '#') {
        g[r][c] = 'O';
        t.push(26, `(${r},${c}) は安全な S なので O に戻す。`, frame(r, c), {
          vars: vars(['r', r], ['c', c], ['set', 'O', 'done']),
        });
      }
    }
  }

  t.push(30, '反転が終わった。境界につながらない O だけが X になっている。', frame(-1, -1), {
    vars: vars(['done', 1, 'done']),
  });

  const output = g.map((row) => row.join('')).join('/');
  return t.done(output);
}

const CODE_TS = `function solve(board: string[][]): void {
  const rows = board.length;
  const cols = board[0].length;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  const markSafe = (sr: number, sc: number): void => {
    if (board[sr][sc] !== 'O') return;
    const q: [number, number][] = [[sr, sc]];
    board[sr][sc] = '#';
    while (q.length > 0) {
      const [r, c] = q.shift() as [number, number];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] === 'O') {
          board[nr][nc] = '#';
          q.push([nr, nc]);
        }
      }
    }
  };

  for (let c = 0; c < cols; c++) {
    markSafe(0, c);
    markSafe(rows - 1, c);
  }
  for (let r = 0; r < rows; r++) {
    markSafe(r, 0);
    markSafe(r, cols - 1);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c] === 'O') board[r][c] = 'X';
      else if (board[r][c] === '#') board[r][c] = 'O';
    }
  }
}`;

const CODE_PY = `from collections import deque

def solve(board):
    rows = len(board)
    cols = len(board[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]

    def mark_safe(sr, sc):
        if board[sr][sc] != "O":
            return
        q = deque([(sr, sc)])
        board[sr][sc] = "#"
        while q:
            r, c = q.popleft()
            for dr, dc in dirs:
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] == "O":
                    board[nr][nc] = "#"
                    q.append((nr, nc))

    for c in range(cols):
        mark_safe(0, c)
        mark_safe(rows - 1, c)
    for r in range(rows):
        mark_safe(r, 0)
        mark_safe(r, cols - 1)

    for r in range(rows):
        for c in range(cols):
            if board[r][c] == "O":
                board[r][c] = "X"
            elif board[r][c] == "#":
                board[r][c] = "O"`;

const CODE_GO = `func solve(board [][]byte) {
    rows := len(board)
    cols := len(board[0])
    dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}

    markSafe := func(sr, sc int) {
        if board[sr][sc] != 'O' {
            return
        }
        q := [][2]int{{sr, sc}}
        board[sr][sc] = '#'
        for len(q) > 0 {
            cur := q[0]
            q = q[1:]
            r, c := cur[0], cur[1]
            for _, d := range dirs {
                nr, nc := r+d[0], c+d[1]
                if nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc] == 'O' {
                    board[nr][nc] = '#'
                    q = append(q, [2]int{nr, nc})
                }
            }
        }
    }

    for c := 0; c < cols; c++ {
        markSafe(0, c)
        markSafe(rows-1, c)
    }
    for r := 0; r < rows; r++ {
        markSafe(r, 0)
        markSafe(r, cols-1)
    }

    for r := 0; r < rows; r++ {
        for c := 0; c < cols; c++ {
            if board[r][c] == 'O' {
                board[r][c] = 'X'
            } else if board[r][c] == '#' {
                board[r][c] = 'O'
            }
        }
    }
}`;

export const surroundedRegions: Lesson = {
  id: 'surrounded-regions',
  plate: 158,
  title: '囲まれた領域',
  pattern: '境界 DFS — 逆向きに残す',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '囲まれた O を X にする問題。内側を探す代わりに、境界からつながる O を安全として印付け、残りだけを反転する。',
  tags: ['グリッド', 'DFS', 'BFS', '境界条件'],
  problem:
    'X と O からなる盤面がある。上下左右で X に完全に囲まれている O の領域を X に塗りつぶせ。境界に触れている O（および境界 O とつながる O）は塗りつぶしてはいけない。',
  inputSpec:
    '行を改行または「/」「;」で区切り、各行は X と O の並びで書く。例: XXXX / XOOX / XXOX / XOXX',
  outputSpec: '反転後の盤面を行ごとに "/" でつないだ文字列で返す。',
  constraints: ['1 ≤ 行数・列数 ≤ 8', '各セルは X または O', 'つながりは上下左右（斜めは含まない）'],
  applicability: [
    '「囲まれている」ものだけを変えたいが、内側判定が難しいとき',
    '境界から到達できる要素を先に除外できるとき',
    'グリッド上の連結領域を 2 色（安全/囲まれ）に分けたいとき',
  ],
  counterexamples: [
    '斜めも同じ領域とみなす定義なら、隣接方向を 8 方向に変える必要がある',
    '囲み判定が X/O 以外の複数条件に依存する場合は、印付け条件の設計が変わる',
    '盤面を変更せず判定だけしたいなら、反転フェーズは不要',
  ],
  insight:
    '囲まれている O を直接探すと「本当に外へ抜けられないか」の判定が面倒。逆に、境界にある O から到達できる O は絶対に安全。安全なものを先にマーキングし、残った O だけを X にすればよい。',
  pitfalls: [
    '境界の 4 辺すべてを起点にするのを忘れると、安全な O を誤って塗りつぶす',
    'マーキングに使った記号（S/#）を最後に O に戻し忘れる',
    '内側から DFS を始めると、境界到達チェックが複雑になりやすい',
  ],
  complexity: { time: 'O(R*C)', space: 'O(R*C)', note: '各セルは高々定数回しか訪れない。キュー/スタックが最悪で盤面全体になる。' },
  bruteForce: {
    name: '各 O から外周到達を毎回探索',
    time: 'O((R*C)^2) になりうる',
    space: 'O(R*C)',
    description: 'O ごとに「境界へ出られるか」を別探索すると同じ領域を何度も調べる。境界から 1 回塗る方が簡単で速い。',
  },
  defaultInput: 'XXXX\nXOOX\nXXOX\nXOXX',
  presets: [
    { label: '基本', input: 'XXXX\nXOOX\nXXOX\nXOXX' },
    { label: '囲まれなし', input: 'OOX\nOXX\nXXX' },
    { label: '中央が囲まれる', input: 'XXX\nXOX\nXXX' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'XXXX\nXOOX\nXXOX\nXOXX', expect: 'XXXX/XXXX/XXXX/XOXX' },
    { label: '囲まれなし', input: 'OOX\nOXX\nXXX', expect: 'OOX/OXX/XXX' },
    { label: '中央が囲まれる', input: 'XXX\nXOX\nXXX', expect: 'XXX/XXX/XXX' },
    { label: '全部 O', input: 'OO\nOO', expect: 'OO/OO' },
  ],
  related: ['grid-islands', 'multi-source-bfs'],
};

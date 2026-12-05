import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger } from '../../engine/parse';

const CODE_TS = `function solveNQueens(n: number): string[][] {
  const cols = new Set<number>();
  const diag1 = new Set<number>();
  const diag2 = new Set<number>();
  const board = Array.from({ length: n }, () => Array(n).fill('.'));
  const res: string[][] = [];

  function backtrack(row: number): void {
    if (row === n) {
      res.push(board.map((r) => r.join('')));
      return;
    }
    for (let col = 0; col < n; col++) {
      const d1 = row - col;
      const d2 = row + col;
      if (cols.has(col) || diag1.has(d1) || diag2.has(d2)) continue;
      cols.add(col); diag1.add(d1); diag2.add(d2);
      board[row][col] = 'Q';
      backtrack(row + 1);
      board[row][col] = '.';
      cols.delete(col); diag1.delete(d1); diag2.delete(d2);
    }
  }

  backtrack(0);
  return res;
}

solveNQueens(4);`;

const CODE_PYTHON = `def solve_n_queens(n):
    cols = set()
    diag1 = set()
    diag2 = set()
    board = [['.'] * n for _ in range(n)]
    res = []

    def backtrack(row):
        if row == n:
            res.append([''.join(r) for r in board])
            return
        for col in range(n):
            d1 = row - col
            d2 = row + col
            if col in cols or d1 in diag1 or d2 in diag2:
                continue
            cols.add(col)
            diag1.add(d1)
            diag2.add(d2)
            board[row][col] = 'Q'
            backtrack(row + 1)
            board[row][col] = '.'
            cols.remove(col)
            diag1.remove(d1)
            diag2.remove(d2)

    backtrack(0)
    return res


solve_n_queens(4)`;

const CODE_GO = `func solveNQueens(n int) [][]string {
  cols := map[int]bool{}
  diag1 := map[int]bool{}
  diag2 := map[int]bool{}
  board := make([][]byte, n)
  for i := 0; i < n; i++ {
    board[i] = make([]byte, n)
    for j := 0; j < n; j++ {
      board[i][j] = '.'
    }
  }
  res := [][]string{}

  var backtrack func(row int)
  backtrack = func(row int) {
    if row == n {
      snapshot := make([]string, n)
      for i := 0; i < n; i++ {
        snapshot[i] = string(board[i])
      }
      res = append(res, snapshot)
      return
    }
    for col := 0; col < n; col++ {
      d1 := row - col
      d2 := row + col
      if cols[col] || diag1[d1] || diag2[d2] {
        continue
      }
      cols[col] = true
      diag1[d1] = true
      diag2[d2] = true
      board[row][col] = 'Q'
      backtrack(row + 1)
      board[row][col] = '.'
      delete(cols, col)
      delete(diag1, d1)
      delete(diag2, d2)
    }
  }

  backtrack(0)
  return res
}

// 使用例: solveNQueens(4) は 2 通りの配置を返す`;

function parse(raw: string): number {
  const n = parseInteger(raw, { name: 'n' });
  if (n < 1) throw new InputError('n は 1 以上にしてください。');
  if (n > 6) throw new InputError('図で追えるように、n は 6 以下にしてください。');
  return n;
}

function formatSolutions(solutions: string[][]): string {
  if (solutions.length === 0) return '0件';
  const sorted = solutions
    .map((board) => board.join('/'))
    .sort()
    .map((s) => `[${s.split('/').join(', ')}]`);
  return `${solutions.length}件: ${sorted.join(' ')}`;
}

export const nQueens: Lesson = {
  id: 'n-queens',
  plate: 86,
  title: 'N クイーン',
  pattern: 'バックトラック',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: 'クイーン同士が利かないように 1 行ずつ置き、矛盾したら戻って探索する。',
  tags: ['バックトラック', '制約充足', '再帰'],
  problem:
    'n×n の盤に n 個のクイーンを置き、どの 2 個も同じ列・同じ斜めに来ないようにする。条件を満たす盤面の配置をすべて求め、個数と配置一覧を返せ。配置は行文字列の配列として表す。',
  inputSpec: '盤のサイズ n（1〜6 の整数）',
  outputSpec: '解の個数と配置一覧（例: 2件: [...], [...]）。配置は辞書順で比較可能な形式',
  constraints: ['n は 1〜6', '同じ列・同じ斜め（row-col, row+col）に置けない'],
  applicability: [
    '1 行に 1 個ずつ置く決め方ができる',
    '部分配置の時点で制約違反を検出して枝刈りできる',
  ],
  counterexamples: [
    'n が大きいと解の数・探索量が急増する（可視化は小さい n 向け）',
    '制約が局所で判定できない問題は同じ形では枝刈りしにくい',
  ],
  insight:
    '行ごとに 1 個ずつ置くと列の衝突だけ考えればよい。列・2 種類の斜線を集合で管理すると、置けるかを O(1) で判定できる。',
  pitfalls: [
    '置いたら必ず戻す（列・斜線・盤面の3つを元に戻す）',
    '斜線は row-col と row+col の 2 種類で識別する',
  ],
  complexity: { time: 'O(n!)（枝刈りあり）', space: 'O(n)', note: '最悪は階乗的だが、制約違反を早期に捨てる。' },
  bruteForce: {
    name: '全配置を置いて検査',
    time: 'O(n^n * n)',
    space: 'O(n)',
    description: '各行の列を全通り試してから衝突を調べる。無駄な配置が多い。',
  },
  defaultInput: '4',
  presets: [
    { label: '基本 4', input: '4' },
    { label: '1', input: '1' },
    { label: '5', input: '5' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const n = parse(raw);
    const cols = new Set<number>();
    const diag1 = new Set<number>();
    const diag2 = new Set<number>();
    const board: string[][] = Array.from({ length: n }, () => Array(n).fill('.'));
    const solutions: string[][] = [];
    const t = new TraceBuilder();

    const frame = (row: number, col: number, caption: string) => {
      const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' | 'warn' }[] = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (board[r][c] === 'Q') marks.push({ row: r, col: c, tone: 'done' });
        }
      }
      if (row >= 0 && row < n && col >= 0 && col < n && board[row][col] !== 'Q') {
        marks.push({ row, col, tone: 'active' });
      }
      return {
        table: table(
          board.map((r) => r.slice()),
          {
            label: '盤面',
            rowLabels: Array.from({ length: n }, (_, i) => `r${i}`),
            colLabels: Array.from({ length: n }, (_, i) => `c${i}`),
            marks,
          },
        ),
        caption,
      };
    };

    t.push(1, `${n}×${n} の盤で行 0 から順にクイーンを置く。`, frame(-1, -1, '開始'), {
      vars: vars(['n', n]),
    });

    function backtrack(row: number): void {
      if (row === n) {
        solutions.push(board.map((r) => r.join('')));
        t.push(11, `${solutions.length} 件目の解を見つけた。`, frame(-1, -1, `解 ${solutions.length} 件目`), {
          vars: vars(['solutions', solutions.length, 'done']),
        });
        return;
      }
      for (let col = 0; col < n; col++) {
        const d1 = row - col;
        const d2 = row + col;
        t.push(15, `row=${row}, col=${col} に置けるか確認する。`, frame(row, col, `row ${row} の col ${col} を試す`), {
          vars: vars(['row', row], ['col', col]),
        });
        if (cols.has(col) || diag1.has(d1) || diag2.has(d2)) {
          t.push(18, `列または斜線が衝突するのでスキップする。`, frame(row, col, '衝突'), {
            vars: vars(['row', row], ['col', col], ['衝突', 1, 'warn']),
          });
          continue;
        }
        cols.add(col);
        diag1.add(d1);
        diag2.add(d2);
        board[row][col] = 'Q';
        t.push(22, `(${row}, ${col}) にクイーンを置く。`, frame(row, col, '配置'), {
          vars: vars(['row', row], ['col', col, 'active']),
        });
        backtrack(row + 1);
        board[row][col] = '.';
        cols.delete(col);
        diag1.delete(d1);
        diag2.delete(d2);
        t.push(25, `(${row}, ${col}) を外して次の列を試す。`, frame(row, col, '戻す'), {
          vars: vars(['row', row], ['col', col, 'muted']),
        });
      }
    }

    backtrack(0);
    const out = formatSolutions(solutions);
    t.push(29, `探索完了。解は ${solutions.length} 件。`, frame(-1, -1, '完了'), {
      vars: vars(['答え', solutions.length, 'done']),
    });
    return t.done(out);
  },
  cases: [
    { label: '1x1', input: '1', expect: '1件: [Q]' },
    { label: '2x2 不可能', input: '2', expect: '0件' },
    { label: '基本 4x4', input: '4', expect: '2件: [..Q., Q..., ...Q, .Q..] [.Q.., ...Q, Q..., ..Q.]' },
  ],
  related: ['permutations', 'combinations'],
};

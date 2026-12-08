import type { Lesson } from '../../engine/lesson';
import { TraceBuilder, table, vars } from '../../engine/kit';
import { InputError, parseText } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { board: string[][]; word: string } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) throw new InputError('グリッド行のあとに、最終行へ単語を入力してください。');
  const word = parseText(lines[lines.length - 1], { name: 'word', max: 10 }).toUpperCase();
  if (!/^[A-Z]+$/.test(word)) throw new InputError('word は英字 A-Z のみで入力してください。');
  const gridLines = lines.slice(0, -1).join('\n');
  // parse as matrix of tokens; accept letters separated by spaces/commas
  const rows = gridLines.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  const board: string[][] = rows.map((row) =>
    row
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((s) => {
        const up = s.toUpperCase();
        if (!/^[A-Z]$/.test(up)) throw new InputError(`グリッドは英字1文字ずつで入力してください: "${s}"`);
        return up;
      }),
  );
  if (board.length === 0) throw new InputError('グリッドが空です。');
  const cols = board[0].length;
  if (cols === 0 || cols > 6 || board.length > 6) throw new InputError('グリッドは 1〜6 行・1〜6 列にしてください。');
  for (const r of board) {
    if (r.length !== cols) throw new InputError('グリッドの各行の列数をそろえてください。');
  }
  return { board, word };
}

function exist(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));

  const dfs = (r: number, c: number, k: number): boolean => {
    if (k === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    if (visited[r][c]) return false;
    if (board[r][c] !== word[k]) return false;
    visited[r][c] = true;
    const ok = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) || dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);
    visited[r][c] = false;
    return ok;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}

function run(raw: string): Trace {
  const { board, word } = parse(raw);
  const t = new TraceBuilder();
  const rows = board.length;
  const cols = board[0].length;
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  let steps = 0;
  let found = false;

  const boardFrame = (active?: [number, number], tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' = 'active') => {
    const marks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (visited[r][c]) marks.push({ row: r, col: c, tone: 'compare' as const });
      }
    }
    if (active) marks.push({ row: active[0], col: active[1], tone });
    return {
      table: table(
        board.map((row) => row.map((ch) => ch)),
        { rowLabels: board.map((_, i) => String(i)), label: 'board', marks }
      ),
    };
  };

  t.push(
    1,
    `グリッドと単語 "${word}" を読む。各マスから DFS で隣接4方向へ探索する。`,
    boardFrame(),
    { vars: vars(['word', `"${word}"`], ['size', `${rows}x${cols}`]) },
  );

  const dfs = (r: number, c: number, k: number): boolean => {
    if (found) return true;
    if (k === word.length) {
      found = true;
      t.push(
        6,
        `単語の全文字を一致できた。"${word}" は存在する。`,
        boardFrame(),
        { vars: vars(['result', 'true', 'done'], ['matched', word, 'done']) },
      );
      return true;
    }
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    if (visited[r][c]) return false;
    if (board[r][c] !== word[k]) {
      if (steps < 60) {
        steps++;
        t.push(
          9,
          `(${r},${c})='${board[r][c]}' は期待 '${word[k]}' と不一致。戻る。`,
          boardFrame([r, c], 'warn'),
          { vars: vars(['pos', `(${r},${c})`], ['expect', word[k]], ['got', board[r][c], 'warn'], ['k', k]) },
        );
      }
      return false;
    }

    visited[r][c] = true;
    if (steps < 60) {
      steps++;
      t.push(
        12,
        `(${r},${c})='${board[r][c]}' が一致。訪問済みにして次の文字 '${word[k + 1] ?? '(end)'}' を探す。`,
        boardFrame([r, c], 'active'),
        {
          vars: vars(
            ['pos', `(${r},${c})`, 'active'],
            ['match', `${k + 1}/${word.length}`],
            ['path', `"${word.slice(0, k + 1)}"`],
          ),
        },
      );
    }

    const ok =
      dfs(r + 1, c, k + 1) ||
      dfs(r - 1, c, k + 1) ||
      dfs(r, c + 1, k + 1) ||
      dfs(r, c - 1, k + 1);

    visited[r][c] = false;
    if (!ok && !found && steps < 60) {
      steps++;
      t.push(
        15,
        `(${r},${c}) からは "${word}" を完成できない。訪問を外してバックトラック。`,
        boardFrame([r, c], 'muted'),
        { vars: vars(['backtrack', `(${r},${c})`, 'muted'], ['k', k]) },
      );
    }
    return ok;
  };

  for (let r = 0; r < rows && !found; r++) {
    for (let c = 0; c < cols && !found; c++) {
      if (board[r][c] === word[0]) {
        if (steps < 60) {
          t.push(
            3,
            `開始候補 (${r},${c})='${board[r][c]}' から探索を試す。`,
            boardFrame([r, c], 'compare'),
            { vars: vars(['start', `(${r},${c})`], ['char', board[r][c], 'compare']) },
          );
        }
        dfs(r, c, 0);
      }
    }
  }

  const ok = found || exist(board, word);
  if (!found) {
    t.push(
      20,
      `全ての開始点を試しても "${word}" は見つからなかった。`,
      boardFrame(undefined, 'muted'),
      { vars: vars(['result', 'false', 'warn']) },
    );
  }
  return t.done(ok ? 'true' : 'false');
}

const codeTs = `function exist(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));

  function dfs(r: number, c: number, k: number): boolean {
    if (k === word.length) return true;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    if (visited[r][c] || board[r][c] !== word[k]) return false;
    visited[r][c] = true;
    const ok =
      dfs(r + 1, c, k + 1) ||
      dfs(r - 1, c, k + 1) ||
      dfs(r, c + 1, k + 1) ||
      dfs(r, c - 1, k + 1);
    visited[r][c] = false;
    return ok;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}`;

const codePython = `def exist(board, word):
    rows, cols = len(board), len(board[0])
    visited = [[False] * cols for _ in range(rows)]

    def dfs(r, c, k):
        if k == len(word):
            return True
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return False
        if visited[r][c] or board[r][c] != word[k]:
            return False
        visited[r][c] = True
        ok = (dfs(r+1, c, k+1) or dfs(r-1, c, k+1) or
              dfs(r, c+1, k+1) or dfs(r, c-1, k+1))
        visited[r][c] = False
        return ok

    for r in range(rows):
        for c in range(cols):
            if dfs(r, c, 0):
                return True
    return False`;

const codeGo = `func exist(board [][]byte, word string) bool {
  rows, cols := len(board), len(board[0])
  visited := make([][]bool, rows)
  for i := range visited { visited[i] = make([]bool, cols) }

  var dfs func(r, c, k int) bool
  dfs = func(r, c, k int) bool {
    if k == len(word) { return true }
    if r < 0 || r >= rows || c < 0 || c >= cols { return false }
    if visited[r][c] || board[r][c] != word[k] { return false }
    visited[r][c] = true
    ok := dfs(r+1,c,k+1) || dfs(r-1,c,k+1) || dfs(r,c+1,k+1) || dfs(r,c-1,k+1)
    visited[r][c] = false
    return ok
  }

  for r := 0; r < rows; r++ {
    for c := 0; c < cols; c++ {
      if dfs(r, c, 0) { return true }
    }
  }
  return false
}`;

export const wordSearch: Lesson = {
  id: 'word-search',
  plate: 152,
  title: 'Word Search',
  pattern: 'グリッド DFS＋訪問管理',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '各マスを始点に4方向DFSし、訪問フラグで同じマスの再利用を防ぎながら単語の存在を判定する。',
  tags: ['backtracking', 'grid', 'dfs'],
  problem:
    'm x n の文字グリッドと単語 word が与えられる。隣接する上下左右のマスをたどって word を作れるか判定せよ。同じマスは1回しか使えない。',
  inputSpec: '先頭行からグリッド（各行は空白/カンマ区切りの英字1文字）、最終行に word。',
  outputSpec: '存在すれば "true"、なければ "false"。',
  constraints: ['1 <= rows, cols <= 6 (可視化用)', '1 <= word.length <= 10', '英大文字'],
  applicability: [
    'グリッド上で経路を作り、同一セル再利用を禁止したい探索問題。',
    '部分一致の時点で打ち切れるバックトラックが有効なとき。',
  ],
  counterexamples: [
    '同じマスを何度でも使ってよいなら visited 管理が変わる。',
    '単語が多数ある場合は Trie + DFS（Word Search II）の方が適切。',
  ],
  insight:
    'DFS は「今のマスが次の文字と一致するか」だけを見る。一致したら訪問済みにして4方向へ進み、失敗したら訪問を外して戻す。訪問の付け外しがバックトラックの核心。',
  pitfalls: [
    'visited を戻し忘れると別経路の正解を潰す。',
    '境界チェックと visited チェックを一致判定より後にするとバグる。',
    '開始点は先頭文字に一致するマスだけ試すと無駄が減る。',
  ],
  complexity: { time: 'O(R*C*4^L)', space: 'O(L)', note: 'R,C=グリッドサイズ, L=単語長。再帰深さは L。' },
  bruteForce: {
    name: '全経路の全探索',
    time: 'O(R*C*4^L)',
    space: 'O(L)',
    description: '各マスから長さLの全経路を試す。枝刈りなしだがこの問題の基本形そのもの。',
  },
  defaultInput: 'A B C E\nS F C S\nA D E E\nABCCED',
  presets: [
    { label: '存在する', input: 'A B C E\nS F C S\nA D E E\nABCCED' },
    { label: '存在しない', input: 'A B C E\nS F C S\nA D E E\nABCB' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '存在する', input: 'A B C E\nS F C S\nA D E E\nABCCED', expect: 'true' },
    { label: '存在しない', input: 'A B C E\nS F C S\nA D E E\nABCB', expect: 'false' },
    { label: '短い単語', input: 'A B\nC D\nAD', expect: 'false' },
  ],
  related: ['max-area-of-island', 'subsets'],
};

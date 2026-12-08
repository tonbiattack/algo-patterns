import type { Lesson } from '../../engine/lesson';
import { arr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface Input {
  board: string[][];
  words: string[];
}

function parse(raw: string): Input {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) throw new InputError('入力が空です。グリッドと単語リストを入れてください。');
  let gridPart = '';
  let wordsPart = '';
  if (normalized.includes('|')) {
    const parts = normalized.split('|');
    if (parts.length !== 2) throw new InputError('「|」は 1 つだけ使ってください（グリッド | 単語）。');
    [gridPart, wordsPart] = parts;
  } else {
    const lines = normalized.split('\n').map((s) => s.trim()).filter(Boolean);
    if (lines.length < 2) throw new InputError('グリッド行と単語行を改行で区切ってください。');
    const wordLineIdx = lines.findIndex((line) => /[,\s]/.test(line) && line.split(/[\s,]+/).filter(Boolean).some((w) => w.length > 1));
    const splitAt = wordLineIdx === -1 ? lines.length - 1 : wordLineIdx;
    gridPart = lines.slice(0, splitAt).join('\n');
    wordsPart = lines.slice(splitAt).join(' ');
  }
  const gridLines = gridPart.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  if (gridLines.length === 0) throw new InputError('グリッドがありません。');
  const board = gridLines.map((line) => {
    const cells = line.includes(' ') ? line.split(/\s+/).filter(Boolean) : line.split('');
    if (cells.length === 0) throw new InputError('空の行があります。');
    for (const c of cells) {
      if (!/^[a-zA-Z]$/.test(c)) throw new InputError(`グリッドの文字は英字1文字にしてください: "${c}"`);
    }
    return cells.map((c) => c.toLowerCase());
  });
  const cols = board[0].length;
  if (cols < 1 || cols > 6) throw new InputError('列数は 1〜6 にしてください。');
  if (board.length > 6) throw new InputError('行数は 6 以下にしてください。');
  for (const row of board) {
    if (row.length !== cols) throw new InputError('各行の列数をそろえてください。');
  }
  const words = wordsPart.split(/[\s,]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (words.length === 0) throw new InputError('単語リストが空です。');
  if (words.length > 10) throw new InputError('単語は 10 個以下にしてください。');
  for (const w of words) {
    if (!/^[a-z]+$/.test(w)) throw new InputError(`単語は英字のみ: "${w}"`);
    if (w.length > 10) throw new InputError(`単語が長すぎます: "${w}"`);
  }
  const uniq = Array.from(new Set(words));
  return { board, words: uniq };
}

interface TrieNode {
  children: Map<string, TrieNode>;
  word: string | null;
}

function buildTrie(words: string[]): TrieNode {
  const root: TrieNode = { children: new Map(), word: null };
  for (const w of words) {
    let node = root;
    for (const ch of w) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), word: null });
      node = node.children.get(ch)!;
    }
    node.word = w;
  }
  return root;
}

function run(raw: string): Trace {
  const { board, words } = parse(raw);
  const t = new TraceBuilder();
  const rows = board.length;
  const cols = board[0].length;
  const found: string[] = [];
  const foundSet = new Set<string>();
  const root = buildTrie(words);

  const boardFrame = (active: [number, number] | null, path: [number, number][], markDone: boolean) => {
    const pathKey = new Set(path.map(([r, c]) => `${r},${c}`));
    const marks: { row: number; col: number; tone: Tone }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (active && active[0] === r && active[1] === c) {
          marks.push({ row: r, col: c, tone: 'active' });
        } else if (pathKey.has(`${r},${c}`)) {
          marks.push({ row: r, col: c, tone: markDone ? 'done' : 'compare' });
        }
      }
    }
    return table(board, { label: 'board', marks });
  };

  t.push(2, `Trie を構築する。単語: ${words.join(', ')}。各ノードは次の文字への枝を持つ。`, {
    table: boardFrame(null, [], false),
    arrays: [arr(words, { label: 'words' }), arr(found, { label: '見つかった単語' })],
  }, { vars: vars(['単語数', words.length], ['盤面', `${rows}x${cols}`]) });

  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false) as boolean[]);

  const dfs = (r: number, c: number, node: TrieNode, path: [number, number][], pathStr: string): void => {
    const ch = board[r][c];
    const next = node.children.get(ch);
    if (!next) return;
    visited[r][c] = true;
    path.push([r, c]);
    const nextStr = pathStr + ch;

    if (next.word && !foundSet.has(next.word)) {
      foundSet.add(next.word);
      found.push(next.word);
      t.push(14, `「${nextStr}」は辞書の単語。見つかったリストに追加する。`, {
        table: boardFrame([r, c], [...path], true),
        arrays: [arr(words, { label: 'words' }), arr([...found], { label: '見つかった単語' })],
      }, { vars: vars(['現在', nextStr, 'done'], ['見つかった数', found.length, 'done']) });
      next.word = null;
    } else {
      t.push(10, `(${r},${c})='${ch}' をたどる。現在の文字列「${nextStr}」。Trie に枝があるので続行。`, {
        table: boardFrame([r, c], [...path], false),
        arrays: [arr(words, { label: 'words' }), arr([...found], { label: '見つかった単語' })],
      }, { vars: vars(['位置', `(${r},${c})`], ['文字列', nextStr, 'active']) });
    }

    if (found.length < words.length && next.children.size > 0) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (visited[nr][nc]) continue;
        if (!next.children.has(board[nr][nc])) continue;
        dfs(nr, nc, next, path, nextStr);
        if (found.length === words.length) break;
      }
    }

    visited[r][c] = false;
    path.pop();
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (found.length === words.length) break;
      if (!root.children.has(board[r][c])) continue;
      t.push(9, `開始マス (${r},${c})='${board[r][c]}' から DFS。Trie の根に '${board[r][c]}' の枝がある。`, {
        table: boardFrame([r, c], [[r, c]], false),
        arrays: [arr(words, { label: 'words' }), arr([...found], { label: '見つかった単語' })],
      }, { vars: vars(['開始', `(${r},${c})`], ['文字', board[r][c], 'active']) });
      dfs(r, c, root, [], '');
    }
    if (found.length === words.length) break;
  }

  const out = found.length === 0 ? '(none)' : found.join(', ');
  t.push(22, `探索終了。見つかった単語: ${out}。`, {
    table: boardFrame(null, [], false),
    arrays: [arr(words, { label: 'words' }), arr([...found], { label: '見つかった単語' })],
  }, { vars: vars(['結果', out, found.length > 0 ? 'done' : 'warn']) });
  return t.done(out);
}

const CODE_TS = `function findWords(board: string[][], words: string[]): string[] {
  const root: any = {};
  for (const w of words) {
    let node = root;
    for (const ch of w) node = (node[ch] ??= {});
    node.word = w; // 単語の終端
  }

  const rows = board.length, cols = board[0].length;
  const found: string[] = [];
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];

  function dfs(r: number, c: number, node: any): void {
    const ch = board[r][c];
    const next = node[ch];
    if (!next) return;
    if (next.word) { found.push(next.word); next.word = null; } // 重複防止
    board[r][c] = '#'; // 訪問中マーク
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (board[nr][nc] === '#') continue;
      if (!next[board[nr][nc]]) continue; // Trie で枝刈り
      dfs(nr, nc, next);
    }
    board[r][c] = ch; // 戻す
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (root[board[r][c]]) dfs(r, c, root);
    }
  }
  return found;
}`;

const CODE_PY = `def find_words(board, words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["word"] = w  # 単語の終端

    rows, cols = len(board), len(board[0])
    found = []
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]

    def dfs(r, c, node):
        ch = board[r][c]
        nxt = node.get(ch)
        if not nxt:
            return
        if "word" in nxt:
            found.append(nxt.pop("word"))  # 重複防止
        board[r][c] = "#"  # 訪問中マーク
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if nr < 0 or nr >= rows or nc < 0 or nc >= cols:
                continue
            if board[nr][nc] == "#":
                continue
            if board[nr][nc] not in nxt:
                continue  # Trie で枝刈り
            dfs(nr, nc, nxt)
        board[r][c] = ch  # 戻す

    for r in range(rows):
        for c in range(cols):
            if board[r][c] in root:
                dfs(r, c, root)
    return found`;

const CODE_GO = `func findWords(board [][]byte, words []string) []string {
	type Node struct {
		children map[byte]*Node
		word     string
	}
	root := &Node{children: map[byte]*Node{}}
	for _, w := range words {
		node := root
		for i := 0; i < len(w); i++ {
			ch := w[i]
			if node.children[ch] == nil {
				node.children[ch] = &Node{children: map[byte]*Node{}}
			}
			node = node.children[ch]
		}
		node.word = w // 単語の終端
	}

	rows, cols := len(board), len(board[0])
	found := []string{}
	dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}

	var dfs func(r, c int, node *Node)
	dfs = func(r, c int, node *Node) {
		ch := board[r][c]
		next := node.children[ch]
		if next == nil {
			return
		}
		if next.word != "" {
			found = append(found, next.word)
			next.word = "" // 重複防止
		}
		board[r][c] = '#'
		for _, d := range dirs {
			nr, nc := r+d[0], c+d[1]
			if nr < 0 || nr >= rows || nc < 0 || nc >= cols {
				continue
			}
			if board[nr][nc] == '#' || next.children[board[nr][nc]] == nil {
				continue
			}
			dfs(nr, nc, next)
		}
		board[r][c] = ch
	}

	for r := 0; r < rows; r++ {
		for c := 0; c < cols; c++ {
			if root.children[board[r][c]] != nil {
				dfs(r, c, root)
			}
		}
	}
	return found
}`;

export const wordSearchII: Lesson = {
  id: 'word-search-ii',
  plate: 143,
  title: 'Word Search II',
  pattern: 'Trie＋グリッド DFS',
  category: 'graph-tree',
  difficulty: 'advanced',
  summary: '単語リストを Trie に入れ、グリッドを DFS しながら Trie の枝がある方向だけ進む。見つけた単語は重複しないよう消す。',
  tags: ['Trie', 'DFS', 'グリッド', 'バックトラック'],
  problem:
    '文字グリッド board と単語リスト words が与えられる。上下左右に隣接するマスをたどって作れる単語のうち、words に含まれるものをすべて返せ。同じマスは 1 回の探索で 2 回使えない。',
  inputSpec:
    '最初の数行にグリッドの文字行（空白区切りまたは連続）を書き、続く行に単語を空白/カンマ区切りで書く。例:\na b\nc d\nabd cb da',
  outputSpec: '見つかった単語をカンマ区切りで返す。見つからなければ (none)。',
  constraints: ['1 ≤ 行・列 ≤ 6（教材例）', '1 ≤ words.length ≤ 10', '単語は英小文字', '同じマスは同一パスで再利用不可'],
  applicability: [
    '複数の単語を同じグリッドから同時に探したい。',
    '共通接頭辞をまとめて枝刈りしたい（Trie が有効）。',
    '1 文字ずつ隣接移動する経路探索。',
  ],
  counterexamples: [
    '単語が 1 つだけなら通常の Word Search（DFS）で十分。',
    'マスを再利用してよい問題では訪問管理が変わる。',
    '盤面や辞書が非常に大きい場合は Trie の枝刈りや削除を丁寧に行う必要がある。',
  ],
  insight:
    '各単語を個別に DFS すると同じ接頭辞を何度も探索する。Trie にまとめると、「今の文字列が Trie に存在しない」時点で即座に打ち切れる。単語を見つけたら Trie から印を消すと重複出力も防げる。',
  pitfalls: [
    '見つけた単語をすぐ消さないと同じ単語を複数回返す。',
    '訪問中マークを戻し忘れると別経路が壊れる。',
    'Trie に枝がない方向へ進むと無駄が大きい（枝刈りが本質）。',
  ],
  complexity: { time: 'O(R*C * 4^L)', space: 'O(Σ|word|)', note: 'L は最長単語長。Trie 枝刈りにより実際は大きく減る。' },
  bruteForce: {
    name: '単語ごとに全探索',
    time: 'O(W * R*C * 4^L)',
    space: 'O(L)',
    description: '各単語についてグリッド DFS を繰り返す。共通接頭辞の探索が重複する。',
  },
  defaultInput: 'a b\nc d\nabd cb da',
  presets: [
    { label: '基本', input: 'a b\nc d\nabd cb da' },
    { label: '複数発見', input: 'o a\nt h\noat oath hat ta' },
    { label: '見つからない', input: 'a b\nc d\nxyz' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'a b\nc d\nabd dc', expect: 'abd, dc' },
    { label: '複数発見', input: 'c a t\nx x x\ncat at ta', expect: 'cat, at, ta' },
    { label: '見つからない', input: 'a b\nc d\nxyz', expect: '(none)' },
    { label: '1語', input: 'a b\nc d\nabd', expect: 'abd' },
  ],
  related: ['trie-prefix', 'grid-islands'],
};

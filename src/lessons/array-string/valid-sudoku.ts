import type { Lesson } from '../../engine/lesson';
import { table, vars, TraceBuilder } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): string[][] {
  const rows = raw
    .trim()
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (rows.length !== 9) {
    throw new InputError('9 行の盤面を入力してください（各行は9文字、空マスは .）。');
  }
  const board = rows.map((line) => {
    const cells = line.replace(/[\s,]/g, '').split('');
    if (cells.length !== 9) {
      throw new InputError('各行は 9 文字にしてください（例: 53..7....）。');
    }
    for (const ch of cells) {
      if (!/^[1-9.]$/.test(ch)) {
        throw new InputError(`「${ch}」は使えません。1-9 または . を使ってください。`);
      }
    }
    return cells;
  });
  return board;
}

function run(raw: string): Trace {
  const board = parse(raw);
  const b = new TraceBuilder();
  const rows = Array.from({ length: 9 }, () => new Set<string>());
  const cols = Array.from({ length: 9 }, () => new Set<string>());
  const boxes = Array.from({ length: 9 }, () => new Set<string>());

  const frame = (r: number, c: number, tone: 'active' | 'compare' | 'done' | 'warn' | 'muted') => ({
    table: table(board, { label: 'board', marks: [{ row: r, col: c, tone }] }),
  });

  b.push(2, '9x9 の盤面。行・列・3x3 箱ごとに Set を用意して重複を調べる。', {
    table: table(board, { label: 'board' }),
  });

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === '.') {
        b.push(6, `(${r},${c}) は空マス。スキップする。`, frame(r, c, 'muted'), {
          vars: vars(['r', r], ['c', c], ['val', '.']),
        });
        continue;
      }

      const bId = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      b.push(8, `(${r},${c})='${v}'。行${r}・列${c}・箱${bId} を確認する。`, frame(r, c, 'active'), {
        vars: vars(['r', r], ['c', c], ['val', v], ['box', bId]),
      });

      if (rows[r].has(v) || cols[c].has(v) || boxes[bId].has(v)) {
        const where = rows[r].has(v) ? `行${r}` : cols[c].has(v) ? `列${c}` : `箱${bId}`;
        b.push(10, `'${v}' はすでに${where}にある。重複なので false。`, frame(r, c, 'warn'), {
          vars: vars(['r', r], ['c', c], ['val', v, 'warn'], ['答え', 'false', 'done']),
        });
        return b.done('false');
      }

      rows[r].add(v);
      cols[c].add(v);
      boxes[bId].add(v);
      b.push(14, `'${v}' を行${r}・列${c}・箱${bId} に記録した。`, frame(r, c, 'compare'), {
        vars: vars(['r', r], ['c', c], ['val', v, 'compare'], ['box', bId]),
      });
    }
  }

  b.push(18, '全マスを確認した。重複は無いので true。', {
    table: table(board, { label: 'board' }),
  }, { vars: vars(['答え', 'true', 'done']) });
  return b.done('true');
}

export const validSudoku: Lesson = {
  id: 'valid-sudoku',
  plate: 104,
  title: 'Valid Sudoku',
  pattern: '行・列・箱の Set',
  category: 'array-string',
  difficulty: 'intermediate',
  summary: '行・列・3x3 箱ごとの Set で数字の重複を検出し、数独盤面が有効かを判定する。',
  tags: ['hash-set', 'matrix', 'sudoku'],
  problem:
    '9x9 の数独盤面が与えられる。埋まっているマス（1-9）だけについて、各行・各列・各 3x3 箱に同じ数字が重複していなければ true を返せ。空マスは "." で表す。',
  inputSpec: '9 行の盤面を改行区切りで与える。各行は 9 文字（1-9 または .）。例: 53..7....',
  outputSpec: '有効なら true、重複があれば false。',
  constraints: [
    'board は 9x9',
    '各マスは "1"-"9" または "."',
  ],
  applicability: [
    '2 次元グリッドで、行・列・ブロックなど複数のグループ制約を同時に確認したいとき。',
    '出現済みかどうかの判定を O(1) で行いたいとき。',
  ],
  counterexamples: [
    '数独を「解く」問題ではバックトラッキングが必要で、妥当性チェックだけでは足りない。',
    '盤面サイズが可変でブロック形状が不規則な場合は箱 ID の計算を一般化する必要がある。',
  ],
  insight:
    '1 マスの数字は「所属する行」「所属する列」「所属する 3x3 箱」の 3 つの集合に同時に入る。どれかに既にあれば衝突。箱 ID は (r/3)*3 + (c/3) で一意に決まる。',
  pitfalls: [
    '箱 ID の計算で行と列を取り違えると別の箱に振り分けてしまう。',
    '空マス "." を数字として Set に入れないようにする。',
  ],
  complexity: {
    time: 'O(1)',
    space: 'O(1)',
    note: '盤面は 9x9 固定で 81 マスの定数時間。一般化すると O(n^2)。',
  },
  defaultInput: '53..7....\n6..195...\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79',
  presets: [
    { label: '有効', input: '53..7....\n6..195...\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79' },
    { label: '無効(先頭行)', input: '53..7..5.\n6..195...\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79' },
  ],
  code: {
    ts: `function isValidSudoku(board: string[][]): boolean {
  const rows = Array.from({ length: 9 }, () => new Set<string>());
  const cols = Array.from({ length: 9 }, () => new Set<string>());
  const boxes = Array.from({ length: 9 }, () => new Set<string>());

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === '.') {
        continue;
      }
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if (rows[r].has(v) || cols[c].has(v) || boxes[b].has(v)) {
        return false;
      }
      rows[r].add(v);
      cols[c].add(v);
      boxes[b].add(v);
    }
  }

  return true;
}`,
    python: `def is_valid_sudoku(board):
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]

    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == '.':
                continue
            b = (r // 3) * 3 + (c // 3)
            if v in rows[r] or v in cols[c] or v in boxes[b]:
                return False
            rows[r].add(v)
            cols[c].add(v)
            boxes[b].add(v)

    return True`,
    go: `func isValidSudoku(board [][]byte) bool {
	var rows [9][9]bool
	var cols [9][9]bool
	var boxes [9][9]bool

	for r := 0; r < 9; r++ {
		for c := 0; c < 9; c++ {
			v := board[r][c]
			if v == '.' {
				continue
			}
			d := int(v - '1')
			b := (r/3)*3 + (c / 3)
			if rows[r][d] || cols[c][d] || boxes[b][d] {
				return false
			}
			rows[r][d] = true
			cols[c][d] = true
			boxes[b][d] = true
		}
	}

	return true
}`,
  },
  run,
  cases: [
    { label: '有効', input: '53..7....\n6..195...\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79', expect: 'true' },
    { label: '無効（行の重複）', input: '53..7..5.\n6..195...\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79', expect: 'false' },
    { label: '無効（列の重複）', input: '53..7....\n6..195..5\n.98....6.\n8...6...3\n4..8.3..1\n7...2...6\n.6....28.\n...419..5\n....8..79', expect: 'false' },
  ],
};

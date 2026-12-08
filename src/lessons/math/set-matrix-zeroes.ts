import type { Lesson } from '../../engine/lesson';
import { table, vars, TraceBuilder } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[][] {
  const text = raw.trim();
  if (text === '') throw new InputError('行列が空です。');
  const rows = text
    .split(/\s*\/\s*|\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line.split(/\s+/).map((part) => {
        if (!/^-?\d+$/.test(part)) throw new InputError(`「${part}」は整数ではありません。`);
        return Number(part);
      }),
    );
  if (rows.length < 1 || rows[0].length < 1) throw new InputError('行列が空です。');
  const cols = rows[0].length;
  if (rows.some((row) => row.length !== cols)) {
    throw new InputError('各行の列数はそろえてください。');
  }
  if (rows.length > 6 || cols > 6) {
    throw new InputError('可視化のため行列は 6x6 までにしてください。');
  }
  return rows;
}

function formatMatrix(matrix: number[][]): string {
  return matrix.map((row) => row.join(' ')).join(' / ');
}

function frameMatrix(
  matrix: number[][],
  marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = [],
  label = 'matrix',
) {
  return {
    table: table(matrix, {
      label,
      rowLabels: matrix.map((_, i) => `r${i}`),
      colLabels: matrix[0].map((_, j) => `c${j}`),
      marks,
    }),
  };
}

function run(raw: string): Trace {
  const matrix = parse(raw);
  const b = new TraceBuilder();
  const m = matrix.length;
  const n = matrix[0].length;
  let firstRowZero = false;
  let firstColZero = false;

  b.push(2, '入力行列を確認する。0 の位置を後で行・列に広げる。', frameMatrix(matrix), {
    vars: vars(['m', m], ['n', n]),
    detail: '元の 0 を見失わないよう、最初の行・列をマーカーとして使う。',
  });

  b.push(7, '最初の行に 0 があるか調べる。', frameMatrix(matrix, matrix[0].map((_, j) => ({ row: 0, col: j, tone: 'compare' as const }))), {
    vars: vars(['firstRowZero', String(firstRowZero)]),
  });
  for (let j = 0; j < n; j++) {
    if (matrix[0][j] === 0) {
      firstRowZero = true;
      b.push(9, `matrix[0][${j}] が 0。最初の行は後で全て 0 にする。`, frameMatrix(matrix, [{ row: 0, col: j, tone: 'warn' }]), {
        vars: vars(['j', j], ['firstRowZero', String(firstRowZero), 'warn']),
      });
      break;
    }
  }
  if (!firstRowZero) {
    b.push(8, '最初の行に 0 は無かった。', frameMatrix(matrix), {
      vars: vars(['firstRowZero', String(firstRowZero)]),
    });
  }

  b.push(14, '最初の列に 0 があるか調べる。', frameMatrix(matrix, matrix.map((_, i) => ({ row: i, col: 0, tone: 'compare' as const }))), {
    vars: vars(['firstColZero', String(firstColZero)]),
  });
  for (let i = 0; i < m; i++) {
    if (matrix[i][0] === 0) {
      firstColZero = true;
      b.push(16, `matrix[${i}][0] が 0。最初の列は後で全て 0 にする。`, frameMatrix(matrix, [{ row: i, col: 0, tone: 'warn' }]), {
        vars: vars(['i', i], ['firstColZero', String(firstColZero), 'warn']),
      });
      break;
    }
  }
  if (!firstColZero) {
    b.push(15, '最初の列に 0 は無かった。', frameMatrix(matrix), {
      vars: vars(['firstColZero', String(firstColZero)]),
    });
  }

  b.push(21, '1 行目・1 列目以降を走査し、0 を見つけたら先頭行/列に印を付ける。', frameMatrix(matrix), {
    vars: vars(['phase', 'mark']),
  });
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      const isZero = matrix[i][j] === 0;
      b.push(23, `matrix[${i}][${j}] = ${matrix[i][j]} を確認する。`, frameMatrix(matrix, [{ row: i, col: j, tone: isZero ? 'warn' : 'active' }]), {
        vars: vars(['i', i], ['j', j], ['value', matrix[i][j]]),
      });
      if (isZero) {
        matrix[i][0] = 0;
        matrix[0][j] = 0;
        b.push(24, `0 を発見。先頭の matrix[${i}][0] と matrix[0][${j}] を 0 にして印にする。`, frameMatrix(matrix, [
          { row: i, col: j, tone: 'warn' },
          { row: i, col: 0, tone: 'done' },
          { row: 0, col: j, tone: 'done' },
        ]), {
          vars: vars(['markRow', i, 'done'], ['markCol', j, 'done']),
        });
      }
    }
  }

  b.push(30, '印を元に、内部セルを 0 で埋める。', frameMatrix(matrix), {
    vars: vars(['phase', 'fill']),
  });
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      if (matrix[i][0] === 0 || matrix[0][j] === 0) {
        matrix[i][j] = 0;
        b.push(33, `matrix[${i}][0] または matrix[0][${j}] が 0 なので matrix[${i}][${j}] を 0 にする。`, frameMatrix(matrix, [
          { row: i, col: j, tone: 'done' },
          { row: i, col: 0, tone: matrix[i][0] === 0 ? 'compare' : 'muted' },
          { row: 0, col: j, tone: matrix[0][j] === 0 ? 'compare' : 'muted' },
        ]), {
          vars: vars(['i', i], ['j', j], ['set', '0', 'done']),
        });
      }
    }
  }

  if (firstRowZero) {
    b.push(38, '最初の行を全て 0 にする。', frameMatrix(matrix, matrix[0].map((_, j) => ({ row: 0, col: j, tone: 'active' as const }))), {
      vars: vars(['firstRowZero', 'true', 'warn']),
    });
    for (let j = 0; j < n; j++) matrix[0][j] = 0;
    b.push(40, '最初の行の処理が完了した。', frameMatrix(matrix, matrix[0].map((_, j) => ({ row: 0, col: j, tone: 'done' as const }))));
  }

  if (firstColZero) {
    b.push(44, '最初の列を全て 0 にする。', frameMatrix(matrix, matrix.map((_, i) => ({ row: i, col: 0, tone: 'active' as const }))), {
      vars: vars(['firstColZero', 'true', 'warn']),
    });
    for (let i = 0; i < m; i++) matrix[i][0] = 0;
    b.push(46, '最初の列の処理が完了した。', frameMatrix(matrix, matrix.map((_, i) => ({ row: i, col: 0, tone: 'done' as const }))));
  }

  const output = formatMatrix(matrix);
  b.push(49, `完成。結果は ${output}`, frameMatrix(matrix, matrix.flatMap((row, i) => row.map((_, j) => ({ row: i, col: j, tone: 'done' as const })))), {
    vars: vars(['output', output, 'done']),
  });
  return b.done(output);
}

export const setMatrixZeroes: Lesson = {
  id: 'set-matrix-zeroes',
  plate: 179,
  title: 'Set Matrix Zeroes',
  pattern: 'In-place マーキング',
  category: 'math',
  difficulty: 'intermediate',
  summary: '行列内の 0 を見つけたら、その行と列を 0 にする。先頭行・先頭列をマーカーにして追加メモリを O(1) にする。',
  tags: ['matrix', 'in-place', 'marking'],
  problem:
    'm x n の行列が与えられる。ある要素が 0 なら、その要素が属する行と列をすべて 0 にせよ。元の 0 の位置だけが影響し、後から 0 になったセルを新たな 0 として扱ってはいけない。',
  inputSpec: '行を " / " または改行で区切り、各行の整数を空白区切りで書く。例: 1 1 1 / 1 0 1 / 1 1 1',
  outputSpec: '変換後の行列を同じ形式で返す。各行は空白区切り、行同士は " / " で区切る。',
  constraints: [
    '1 ≤ m, n ≤ 200（可視化入力は 6x6 まで）',
    '-2^31 <= matrix[i][j] <= 2^31 - 1',
    '追加メモリ O(1) を目指す（出力行列を除く）',
  ],
  applicability: [
    '2次元グリッドで「見つけた印を行・列に伝播」させたいとき。',
    '元の印と、後から書き換えた値を区別する必要があるとき。',
    '追加の行列コピーを避けたいとき（先頭行/列をメモに再利用できる）。',
  ],
  counterexamples: [
    '0 を見つけた瞬間に即座に行列全体を書き換えると、書き換えた 0 が新しい印として伝播してしまう。',
    '行列とは別に O(mn) のコピーを持てるなら、より単純な実装でよい。',
  ],
  insight:
    '0 がある行/列を記録するだけなら別配列でもよいが、先頭行と先頭列をその記録場所として使えば追加メモリを O(1) にできる。ただし先頭行・先頭列自体が 0 だったかは、上書き前にフラグで退避する必要がある。',
  pitfalls: [
    '先頭行/列をマーカーに使う前に、先頭行/列自身が 0 かを保存しないと情報が壊れる。',
    'マーカー付けフェーズと塗りつぶしフェーズを分けないと、後から作った 0 を元の 0 と誤認する。',
    '先頭行/列の反映は最後に行う。先に塗ると内部セルのマーカーが消える。',
  ],
  complexity: {
    time: 'O(mn)',
    space: 'O(1)',
    note: '行列を数回走査するだけで、追加配列は定数個のフラグのみ。',
  },
  defaultInput: '1 1 1 / 1 0 1 / 1 1 1',
  presets: [
    { label: '基本', input: '1 1 1 / 1 0 1 / 1 1 1' },
    { label: '先頭行・列に0', input: '0 1 2 0 / 3 4 5 2 / 1 3 1 5' },
    { label: '0なし', input: '1 2 / 3 4' },
  ],
  code: {
    ts: `function setZeroes(matrix: number[][]): void {
  const m = matrix.length;
  const n = matrix[0].length;
  let firstRowZero = false;
  let firstColZero = false;

  for (let j = 0; j < n; j++) {
    if (matrix[0][j] === 0) {
      firstRowZero = true;
      break;
    }
  }

  for (let i = 0; i < m; i++) {
    if (matrix[i][0] === 0) {
      firstColZero = true;
      break;
    }
  }

  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      if (matrix[i][j] === 0) {
        matrix[i][0] = 0;
        matrix[0][j] = 0;
      }
    }
  }

  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      if (matrix[i][0] === 0 || matrix[0][j] === 0) {
        matrix[i][j] = 0;
      }
    }
  }

  if (firstRowZero) {
    for (let j = 0; j < n; j++) {
      matrix[0][j] = 0;
    }
  }

  if (firstColZero) {
    for (let i = 0; i < m; i++) {
      matrix[i][0] = 0;
    }
  }
}`,
    python: `def set_zeroes(matrix):
    m = len(matrix)
    n = len(matrix[0])
    first_row_zero = any(matrix[0][j] == 0 for j in range(n))
    first_col_zero = any(matrix[i][0] == 0 for i in range(m))

    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0
                matrix[0][j] = 0

    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0

    if first_row_zero:
        for j in range(n):
            matrix[0][j] = 0

    if first_col_zero:
        for i in range(m):
            matrix[i][0] = 0`,
    go: `func setZeroes(matrix [][]int) {
	m := len(matrix)
	n := len(matrix[0])
	firstRowZero := false
	firstColZero := false

	for j := 0; j < n; j++ {
		if matrix[0][j] == 0 {
			firstRowZero = true
			break
		}
	}

	for i := 0; i < m; i++ {
		if matrix[i][0] == 0 {
			firstColZero = true
			break
		}
	}

	for i := 1; i < m; i++ {
		for j := 1; j < n; j++ {
			if matrix[i][j] == 0 {
				matrix[i][0] = 0
				matrix[0][j] = 0
			}
		}
	}

	for i := 1; i < m; i++ {
		for j := 1; j < n; j++ {
			if matrix[i][0] == 0 || matrix[0][j] == 0 {
				matrix[i][j] = 0
			}
		}
	}

	if firstRowZero {
		for j := 0; j < n; j++ {
			matrix[0][j] = 0
		}
	}

	if firstColZero {
		for i := 0; i < m; i++ {
			matrix[i][0] = 0
		}
	}
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1 1 1 / 1 0 1 / 1 1 1', expect: '1 0 1 / 0 0 0 / 1 0 1' },
    { label: '先頭行列に0', input: '0 1 2 0 / 3 4 5 2 / 1 3 1 5', expect: '0 0 0 0 / 0 4 5 0 / 0 3 1 0' },
    { label: '0なし', input: '1 2 / 3 4', expect: '1 2 / 3 4' },
  ],
};

import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberMatrix } from '../../engine/parse';

const CODE_TS = `function rotate(matrix: number[][]): number[][] {
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const tmp = matrix[i][j];
      matrix[i][j] = matrix[j][i];
      matrix[j][i] = tmp;
    }
  }
  for (let i = 0; i < n; i++) {
    matrix[i].reverse();
  }
  return matrix;
}`;

const CODE_PYTHON = `def rotate(matrix: list[list[int]]) -> list[list[int]]:
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            tmp = matrix[i][j]
            matrix[i][j] = matrix[j][i]
            matrix[j][i] = tmp
    for i in range(n):
        matrix[i].reverse()
    return matrix`;

const CODE_GO = `func rotate(matrix [][]int) [][]int {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			tmp := matrix[i][j]
			matrix[i][j] = matrix[j][i]
			matrix[j][i] = tmp
		}
	}
	for i := 0; i < n; i++ {
		left, right := 0, n-1
		for left < right {
			matrix[i][left], matrix[i][right] = matrix[i][right], matrix[i][left]
			left++
			right--
		}
	}
	return matrix
}`;

function parse(raw: string): number[][] {
  const normalized = raw.replace(/\//g, ';');
  const matrix = parseNumberMatrix(normalized, { name: '行列', minRows: 1, minCols: 1 });
  const n = matrix.length;
  if (matrix.some((row) => row.length !== n)) {
    throw new InputError('n×n の正方行列を入力してください（行数と列数を同じにする）。');
  }
  if (n > 5) {
    throw new InputError('図で追えるように、行列は 5×5 以下にしてください。');
  }
  return matrix;
}

function formatMatrix(matrix: number[][]): string {
  return matrix.map((row) => row.join(' ')).join(' / ');
}

function cloneMatrix(matrix: number[][]): number[][] {
  return matrix.map((row) => row.slice());
}

export const rotateImage: Lesson = {
  id: 'rotate-image',
  plate: 177,
  title: 'Rotate Image',
  pattern: 'In-place Matrix Rotation — 転置して反転',
  category: 'math',
  difficulty: 'intermediate',
  summary: 'n×n 行列を時計回りに 90 度回転する。転置してから各行を左右反転すると、その場で回せる。',
  tags: ['行列', '配列', 'in-place'],
  problem:
    'n×n の整数行列が与えられる。行列を時計回りに 90 度回転させよ。新しい行列を作らず、その場（in-place）で回転させること。ここでは転置してから各行を反転する手順で実現する。',
  inputSpec:
    'n×n の整数行列。1 行を空白区切り、行同士を改行または「/」で区切る（例: 1 2 3 / 4 5 6 / 7 8 9）。',
  outputSpec: '時計回りに 90 度回転した後の行列（各行を空白区切り、行同士を " / " で連結）。',
  constraints: [
    'n == matrix.length == matrix[i].length',
    '1 ≤ n ≤ 5（図示のため）',
    '要素は整数',
    '追加の行列を確保せず、その場で回転する',
  ],
  applicability: [
    '正方行列を 90 度単位で回転したいとき',
    'メモリを O(1) に抑えて配列を並べ替えたいとき',
    '転置と反転のような単純な変換の合成で目的の並べ替えが作れるとき',
  ],
  counterexamples: [
    '行列が正方でない（m×n, m != n）場合、この in-place 手順はそのまま使えない',
    '回転角が 90 度の倍数でない場合は別の座標変換が必要',
    '元の行列を保持したい場合はコピーが必要で、in-place の前提と衝突する',
  ],
  insight:
    '時計回り 90 度回転は、座標 (i, j) を (j, n-1-i) に送る変換。これは「転置 (i,j)→(j,i)」のあとに「各行の左右反転 (j,i)→(j,n-1-i)」を行うのと同じ。2 つの単純な in-place 操作に分解できるのが要点。',
  pitfalls: [
    '転置で全要素を二重に入れ替えないよう、j は i+1 から始める（対角線より上だけ見る）',
    '転置と行反転の順序を逆にすると結果が変わる（逆順だと反時計回り 90 度になる）',
    '行反転は各行を独立に行う。列方向の反転と混同しない',
  ],
  complexity: { time: 'O(n^2)', space: 'O(1)', note: '全要素を定数回ずつ触る。追加メモリは一時変数だけ。' },
  bruteForce: {
    name: '別行列に書き写す',
    time: 'O(n^2)',
    space: 'O(n^2)',
    description: 'result[j][n-1-i] = matrix[i][j] で新しい行列を作ると分かりやすいが、追加メモリが n^2 必要。',
  },
  defaultInput: '1 2 3 / 4 5 6 / 7 8 9',
  presets: [
    { label: '3x3 基本', input: '1 2 3 / 4 5 6 / 7 8 9' },
    { label: '2x2', input: '1 2 / 3 4' },
    { label: '4x4', input: '1 2 3 4 / 5 6 7 8 / 9 10 11 12 / 13 14 15 16' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run: (raw) => {
    const matrix = parse(raw);
    const n = matrix.length;
    const builder = new TraceBuilder();

    const snapshot = (caption: string, marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = []) => ({
      table: table(
        cloneMatrix(matrix),
        {
          label: 'matrix',
          rowLabels: Array.from({ length: n }, (_, i) => i),
          colLabels: Array.from({ length: n }, (_, i) => i),
          marks,
        },
      ),
      caption,
    });

    builder.push(1, 'rotate 関数を呼び出し、行列を受け取る', snapshot('入力行列'), {
      vars: vars(['n', n]),
    });

    builder.push(2, `n=${n}。行数（=列数）を確認する`, snapshot(`n=${n} の正方行列`), {
      vars: vars(['n', n]),
    });

    builder.push(3, '転置フェーズを開始する（対角線の上側だけ交換）', snapshot('転置フェーズ開始'), {
      vars: vars(['i', 0], ['n', n]),
      detail: '対角線 (i==j) はそのまま。j を i+1 から始めて上三角だけを交換する。',
    });

    for (let i = 0; i < n; i++) {
      builder.push(3, `i=${i} 行目を処理する`, snapshot(`転置: i=${i}`), {
        vars: vars(['i', i], ['n', n]),
      });
      let swapped = false;
      for (let j = i + 1; j < n; j++) {
        swapped = true;
        const beforeA = matrix[i][j];
        const beforeB = matrix[j][i];
        const tmp = matrix[i][j];
        matrix[i][j] = matrix[j][i];
        matrix[j][i] = tmp;
        builder.push(
          6,
          `(${i},${j}) の ${beforeA} と (${j},${i}) の ${beforeB} を交換する`,
          snapshot(`転置: (${i},${j}) ↔ (${j},${i})`, [
            { row: i, col: j, tone: 'active' },
            { row: j, col: i, tone: 'active' },
          ]),
          {
            vars: vars(['i', i], ['j', j], ['tmp', beforeA]),
            detail: '対角線を軸に折り返す。同じ組を2回入れ替えないよう j>i だけ見る。',
          },
        );
      }
      if (!swapped) {
        builder.push(4, `i=${i} では交換対象がない（この行の右に残りがない）`, snapshot(`転置: i=${i} は交換なし`), {
          vars: vars(['i', i]),
          detail: '対角線上だけ、または右側に未処理の列がないので何もしない。',
        });
      }
    }

    builder.push(10, '転置が完了した。次に各行を左右反転する', snapshot('転置完了。反転フェーズへ'), {
      vars: vars(['n', n]),
      detail: '転置だけだと対角線折り返し。各行を反転すると時計回り 90 度になる。',
    });

    for (let i = 0; i < n; i++) {
      matrix[i].reverse();
      const marks = Array.from({ length: n }, (_, col) => ({ row: i, col, tone: 'done' as const }));
      builder.push(11, `${i} 行目を左右反転する`, snapshot(`${i} 行目を反転した`, marks), {
        vars: vars(['i', i]),
        detail: '転置後の各行を反転すると、要素が (j, n-1-i) の位置に移り時計回り 90 度になる。',
      });
    }

    builder.push(13, '全行の反転が完了した', snapshot('全行の反転完了', []), {
      vars: vars(['n', n]),
    });

    builder.push(13, '回転後の行列を返す', snapshot('回転完了', []), {
      vars: vars(['結果', formatMatrix(matrix), 'done']),
    });

    return builder.done(formatMatrix(matrix));
  },
  cases: [
    { label: '3x3', input: '1 2 3 / 4 5 6 / 7 8 9', expect: '7 4 1 / 8 5 2 / 9 6 3' },
    { label: '2x2', input: '1 2 / 3 4', expect: '3 1 / 4 2' },
    { label: '1x1', input: '5', expect: '5' },
  ],
  related: ['rotate-array'],
};

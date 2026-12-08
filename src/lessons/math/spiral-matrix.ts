import type { Lesson } from '../../engine/lesson';
import { table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberMatrix } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const codeTs = `function spiralOrder(matrix: number[][]): number[] {
  const res: number[] = [];
  if (matrix.length === 0) return res;
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let j = left; j <= right; j++) res.push(matrix[top][j]);
    top++;
    for (let i = top; i <= bottom; i++) res.push(matrix[i][right]);
    right--;
    if (top <= bottom) {
      for (let j = right; j >= left; j--) res.push(matrix[bottom][j]);
      bottom--;
    }
    if (left <= right) {
      for (let i = bottom; i >= top; i--) res.push(matrix[i][left]);
      left++;
    }
  }
  return res;
}`;

const codePython = `def spiral_order(matrix: list[list[int]]) -> list[int]:
    res: list[int] = []
    if not matrix:
        return res
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            res.append(matrix[top][j])
        top += 1
        for i in range(top, bottom + 1):
            res.append(matrix[i][right])
        right -= 1
        if top <= bottom:
            for j in range(right, left - 1, -1):
                res.append(matrix[bottom][j])
            bottom -= 1
        if left <= right:
            for i in range(bottom, top - 1, -1):
                res.append(matrix[i][left])
            left += 1
    return res`;

const codeGo = `func spiralOrder(matrix [][]int) []int {
	res := []int{}
	if len(matrix) == 0 { return res }
	top, bottom := 0, len(matrix)-1
	left, right := 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for j := left; j <= right; j++ { res = append(res, matrix[top][j]) }
		top++
		for i := top; i <= bottom; i++ { res = append(res, matrix[i][right]) }
		right--
		if top <= bottom {
			for j := right; j >= left; j-- { res = append(res, matrix[bottom][j]) }
			bottom--
		}
		if left <= right {
			for i := bottom; i >= top; i-- { res = append(res, matrix[i][left]) }
			left++
		}
	}
	return res
}`;

function parse(raw: string): number[][] {
  const matrix = parseNumberMatrix(raw.trim(), { name: '行列', minRows: 1, minCols: 1 });
  const cols = matrix[0].length;
  if (matrix.some((row) => row.length !== cols)) {
    throw new InputError('各行の列数をそろえてください（m×n 行列）。');
  }
  if (matrix.length > 6 || cols > 6) {
    throw new InputError('可視化のため行列は 6×6 以下にしてください。');
  }
  return matrix;
}

function formatResult(values: number[]): string {
  return values.join(' ');
}

function run(raw: string): Trace {
  const matrix = parse(raw);
  const t = new TraceBuilder();
  const rows = matrix.length;
  const cols = matrix[0].length;

  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const res: number[] = [];

  const frame = (active?: [number, number], boundary?: { top: number; bottom: number; left: number; right: number }) => {
    const marks: { row: number; col: number; tone: 'active' | 'compare' | 'done' | 'warn' | 'muted' }[] = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (visited[i][j]) marks.push({ row: i, col: j, tone: 'done' });
      }
    }
    if (active) marks.push({ row: active[0], col: active[1], tone: 'active' });
    return {
      table: table(
        matrix.map((row) => row.map((v) => v)),
        { label: '行列', rowLabels: matrix.map((_, i) => String(i)), colLabels: matrix[0].map((_, j) => String(j)), marks }
      ),
      arrays: [{ kind: 'array' as const, label: '結果 res', values: res.slice() }],
      caption: boundary ? `境界 top=${boundary.top} bottom=${boundary.bottom} left=${boundary.left} right=${boundary.right}` : undefined,
    };
  };

  let top = 0;
  let bottom = rows - 1;
  let left = 0;
  let right = cols - 1;

  t.push(2, '結果配列 res を空で用意する。', frame(undefined, { top, bottom, left, right }), {
    vars: vars(['res', '[]']),
  });
  t.push(4, `外側の境界を設定する: top=${top}, bottom=${bottom}, left=${left}, right=${right}。`, frame(undefined, { top, bottom, left, right }), {
    vars: vars(['rows', rows], ['cols', cols], ['top', top], ['bottom', bottom], ['left', left], ['right', right]),
  });

  let stepCount = 2;
  const maxPush = 18;

  const pushStep = (line: number, note: string, active?: [number, number], v?: ReturnType<typeof vars>) => {
    if (stepCount >= maxPush) return;
    t.push(line, note, frame(active, { top, bottom, left, right }), v ? { vars: v } : undefined);
    stepCount++;
  };

  while (top <= bottom && left <= right) {
    pushStep(8, `境界が有効 (top=${top} <= bottom=${bottom}, left=${left} <= right=${right})。この周回を読む。`, undefined, vars(['top', top], ['bottom', bottom], ['left', left], ['right', right]));

    for (let j = left; j <= right; j++) {
      res.push(matrix[top][j]);
      visited[top][j] = true;
    }
    pushStep(9, `上辺の行 ${top} を左→右に読む: [${matrix[top].slice(left, right + 1).join(', ')}]。`, [top, right], vars(['向き', '右へ', 'active'], ['top', top], ['追加', matrix[top].slice(left, right + 1).join(' ')]));
    top++;
    pushStep(10, `上辺を読み終えたので top を ${top} に進める。`, undefined, vars(['top', top, 'active']));

    const down: number[] = [];
    for (let i = top; i <= bottom; i++) {
      down.push(matrix[i][right]);
      res.push(matrix[i][right]);
      visited[i][right] = true;
    }
    if (down.length > 0) {
      pushStep(11, `右辺の列 ${right} を上→下に読む: [${down.join(', ')}]。`, [bottom, right], vars(['向き', '下へ', 'active'], ['right', right], ['追加', down.join(' ')]));
    } else {
      pushStep(11, `右辺の列 ${right} は残り行がなく読む要素なし。`, undefined, vars(['right', right, 'muted']));
    }
    right--;
    pushStep(12, `右辺を処理したので right を ${right} に進める。`, undefined, vars(['right', right, 'active']));

    if (top <= bottom) {
      const leftward: number[] = [];
      for (let j = right; j >= left; j--) {
        leftward.push(matrix[bottom][j]);
        res.push(matrix[bottom][j]);
        visited[bottom][j] = true;
      }
      pushStep(14, `下辺の行 ${bottom} を右→左に読む: [${leftward.join(', ')}]。`, [bottom, left], vars(['向き', '左へ', 'active'], ['bottom', bottom], ['追加', leftward.join(' ')]));
      bottom--;
      pushStep(15, `下辺を読み終えたので bottom を ${bottom} に進める。`, undefined, vars(['bottom', bottom, 'active']));
    } else {
      pushStep(13, `top > bottom なので下辺は読まない（残り行なし）。`, undefined, vars(['top', top], ['bottom', bottom, 'muted']));
    }

    if (left <= right) {
      const upward: number[] = [];
      for (let i = bottom; i >= top; i--) {
        upward.push(matrix[i][left]);
        res.push(matrix[i][left]);
        visited[i][left] = true;
      }
      if (upward.length > 0) {
        pushStep(18, `左辺の列 ${left} を下→上に読む: [${upward.join(', ')}]。`, [top, left], vars(['向き', '上へ', 'active'], ['left', left], ['追加', upward.join(' ')]));
      } else {
        pushStep(18, `左辺の列 ${left} は残り行がなく読む要素なし。`, undefined, vars(['left', left, 'muted']));
      }
      left++;
      pushStep(19, `左辺を処理したので left を ${left} に進める。`, undefined, vars(['left', left, 'active']));
    } else {
      pushStep(17, `left > right なので左辺は読まない（残り列なし）。`, undefined, vars(['left', left], ['right', right, 'muted']));
    }
  }

  t.push(22, `すべての要素を読んだ。螺旋順は [${res.join(', ')}]。`, frame(undefined, { top, bottom, left, right }), {
    vars: vars(['答え', formatResult(res), 'done']),
  });
  return t.done(formatResult(res));
}

export const spiralMatrix: Lesson = {
  id: 'spiral-matrix',
  plate: 178,
  title: 'Spiral Matrix',
  pattern: '境界を縮めるシミュレーション',
  category: 'math',
  difficulty: 'intermediate',
  summary: 'm×n 行列を外周から内側へ、上下左右の境界を縮めながら螺旋順に読み取る。',
  tags: ['行列', 'シミュレーション', '配列'],
  problem:
    'm x n の行列 matrix が与えられる。行列のすべての要素を螺旋順（時計回りの渦巻き）に並べて返せ。螺旋順とは外周から内側へ時計回りに進む順序を指す。',
  inputSpec:
    'm 行の行列。各行は空白区切りの整数（例: 1 2 3 / 4 5 6 / 7 8 9）。',
  outputSpec: '螺旋順に並べた要素を空白区切りで返す。',
  constraints: ['m == matrix.length', 'n == matrix[i].length', '1 <= m, n <= 6（可視化のため）', '-100 <= matrix[i][j] <= 100'],
  applicability: [
    '2次元グリッドを渦巻き順に走査したい。',
    '外側から内側へ層を剥がすように処理できる。',
    '上下左右の境界を管理するシミュレーションで素直に書ける。',
  ],
  counterexamples: [
    '螺旋の向きや開始位置が異なる場合は境界の更新順を変える必要がある。',
    '行列を回転させる問題（Rotate Image）とは別物で、要素の配置を変えるのではなく読み取り順を決める。',
  ],
  insight:
    'top/bottom/left/right の4つの境界を持ち、上辺を右へ→右辺を下へ→下辺を左へ→左辺を上へと読むたびに対応する境界を1つ内側へ縮める。1周ごとに未訪問の内側の層が残り、境界が交差したら終了する。',
  pitfalls: [
    '下辺・左辺を読む前に top <= bottom / left <= right を確認しないと、1行や1列だけの行列で重複して読む。',
    '境界の更新タイミング（読んだ直後に縮める）を揃えないと要素の抜け・重複が起きる。',
    '空行列は空配列を返す。',
  ],
  complexity: { time: 'O(m*n)', space: 'O(1)（出力を除く）', note: '各要素をちょうど1回ずつ訪れる。' },
  bruteForce: {
    name: '訪問済みフラグで方向転換',
    time: 'O(m*n)',
    space: 'O(m*n)',
    description: 'visited 配列を持ち、壁か訪問済みにぶつかったら右折する方法もある。境界法は visited が不要。',
  },
  defaultInput: '1 2 3\n4 5 6\n7 8 9',
  presets: [
    { label: '3x3', input: '1 2 3\n4 5 6\n7 8 9' },
    { label: '3x4', input: '1 2 3 4\n5 6 7 8\n9 10 11 12' },
    { label: '1行', input: '1 2 3 4' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '3x3', input: '1 2 3\n4 5 6\n7 8 9', expect: '1 2 3 6 9 8 7 4 5' },
    { label: '3x4', input: '1 2 3 4\n5 6 7 8\n9 10 11 12', expect: '1 2 3 4 8 12 11 10 9 5 6 7' },
    { label: '1行', input: '1 2 3 4', expect: '1 2 3 4' },
    { label: '1列', input: '1\n2\n3', expect: '1 2 3' },
  ],
  related: ['rotate-image', 'set-matrix-zeroes'],
};

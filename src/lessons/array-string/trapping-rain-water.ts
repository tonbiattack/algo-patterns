import type { Lesson } from '../../engine/lesson';
import { arr, ptr, table, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 1, max: 14, name: '高さ' });
}

function run(raw: string): Trace {
  const height = parse(raw);
  const n = height.length;
  const t = new TraceBuilder();
  const leftMax = Array(n).fill(0);
  const rightMax = Array(n).fill(0);
  leftMax[0] = height[0];
  for (let i = 1; i < n; i++) {
    leftMax[i] = Math.max(leftMax[i - 1], height[i]);
  }
  rightMax[n - 1] = height[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    rightMax[i] = Math.max(rightMax[i + 1], height[i]);
  }
  let water = 0;

  const frame = (i: number | null, _waterSoFar: number, marks: { index: number; tone: 'active' | 'done' | 'compare' | 'muted' | 'warn' }[]) => ({
    arrays: [
      arr(height, {
        label: 'height',
        pointers: i === null ? [] : [ptr(i, 'i')],
        marks,
      }),
    ],
    table: table([leftMax, rightMax], {
      label: 'leftMax / rightMax',
      rowLabels: ['leftMax', 'rightMax'],
      colLabels: height.map((_, idx) => String(idx)),
      cellWidth: 40,
    }),
  });

  t.push(
    5,
    `leftMax[0] = height[0] = ${height[0]}。左から見た最大高の初期値を置く。`,
    frame(0, 0, [{ index: 0, tone: 'active' }]),
    { vars: vars(['i', 0], ['leftMax[0]', leftMax[0]]) },
  );

  t.push(
    8,
    `左から右へ走査して leftMax を埋めた。各位置で「そこまでの最大高」が分かる。`,
    frame(null, 0, leftMax.map((_, idx) => ({ index: idx, tone: 'compare' as const }))),
    { vars: vars(['leftMax', `[${leftMax.join(', ')}]`]) },
  );

  t.push(
    12,
    `右から左へ走査して rightMax を埋めた。各位置で「そこから右側の最大高」が分かる。`,
    frame(null, 0, rightMax.map((_, idx) => ({ index: idx, tone: 'compare' as const }))),
    { vars: vars(['rightMax', `[${rightMax.join(', ')}]`]) },
  );

  t.push(
    13,
    'water = 0。各位置で min(leftMax[i], rightMax[i]) - height[i] を足していく。',
    frame(null, 0, []),
    { vars: vars(['water', 0]) },
  );

  for (let i = 0; i < n; i++) {
    const level = Math.min(leftMax[i], rightMax[i]);
    const add = level - height[i];
    water += add;
    t.push(
      17,
      `i=${i}: level=min(${leftMax[i]}, ${rightMax[i]})=${level}、add=${level}-${height[i]}=${add}、water=${water}。`,
      frame(i, water, [
        { index: i, tone: add > 0 ? 'done' : 'muted' },
      ]),
      { vars: vars(['i', i], ['level', level], ['add', add, add > 0 ? 'done' : 'muted'], ['water', water, 'compare']) },
    );
  }

  t.push(
    19,
    `全位置を処理した。たまる水の合計は ${water}。`,
    frame(null, water, height.map((_, idx) => ({ index: idx, tone: 'done' as const }))),
    { vars: vars(['答え', water, 'done']) },
  );

  return t.done(String(water));
}

const codeTs = `function trap(height: number[]): number {
  const n = height.length;
  const leftMax = Array(n).fill(0);
  const rightMax = Array(n).fill(0);
  leftMax[0] = height[0];
  for (let i = 1; i < n; i++) {
    leftMax[i] = Math.max(leftMax[i - 1], height[i]);
  }
  rightMax[n - 1] = height[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    rightMax[i] = Math.max(rightMax[i + 1], height[i]);
  }
  let water = 0;
  for (let i = 0; i < n; i++) {
    const level = Math.min(leftMax[i], rightMax[i]);
    const add = level - height[i];
    water += add;
  }
  return water;
}`;

const codePython = `def trap(height):
    n = len(height)
    left_max = [0] * n
    right_max = [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[n - 1] = height[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    water = 0
    for i in range(n):
        level = min(left_max[i], right_max[i])
        add = level - height[i]
        water += add
    return water`;

const codeGo = `func trap(height []int) int {
	n := len(height)
	leftMax := make([]int, n)
	rightMax := make([]int, n)
	leftMax[0] = height[0]
	for i := 1; i < n; i++ {
		if leftMax[i-1] > height[i] {
			leftMax[i] = leftMax[i-1]
		} else {
			leftMax[i] = height[i]
		}
	}
	rightMax[n-1] = height[n-1]
	for i := n - 2; i >= 0; i-- {
		if rightMax[i+1] > height[i] {
			rightMax[i] = rightMax[i+1]
		} else {
			rightMax[i] = height[i]
		}
	}
	water := 0
	for i := 0; i < n; i++ {
		level := leftMax[i]
		if rightMax[i] < level {
			level = rightMax[i]
		}
		add := level - height[i]
		water += add
	}
	return water
}`;

export const trappingRainWater: Lesson = {
  id: 'trapping-rain-water',
  plate: 108,
  title: 'Trapping Rain Water',
  pattern: '左右の最大高',
  category: 'array-string',
  difficulty: 'advanced',
  summary: '各位置の左最大・右最大を前計算し、min(leftMax,rightMax)-height を積み上げて水量を求める。',
  tags: ['array', 'prefix', 'two-pass'],
  problem:
    '高さの配列 height が与えられる。各位置に雨水がたまる量は、左側の最大高と右側の最大高の小さい方から自分の高さを引いた値で決まる。全体でたまる水の総量を返せ。',
  inputSpec: 'カンマ区切りの整数列（各要素は高さ）。例: 0,1,0,2,1,0,1,3,2,1,2,1',
  outputSpec: 'たまる水の総量を整数で返す。',
  constraints: ['1 ≤ height.length ≤ 10^4', '0 ≤ height[i] ≤ 10^5'],
  applicability: [
    '各位置の値が左右の境界（最大・最小）に依存する。',
    '左右からの走査で境界情報を前計算できる。',
    '各位置の寄与を独立に O(1) で計算したい。',
  ],
  counterexamples: [
    '2次元の地形（高さマップ）では1次元の左右最大だけでは足りず、優先度付きキュー等が必要。',
    '境界が左右ではなく円環になる場合は切り開くなど別処理が必要。',
  ],
  insight:
    '位置 i にたまる水は min(max(height[0..i]), max(height[i..n-1])) - height[i]。左右の最大高を配列に持てば、各位置は O(1) で判定でき、全体は O(n)。',
  pitfalls: [
    'leftMax/rightMax の初期値を端の高さで初期化し忘れると境界がずれる。',
    'add が負にならないことは max が自分自身を含むため保証されるが、式を誤ると負の水を足しうる。',
    '空配列や長さ1では答えは0になる。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: 'leftMax と rightMax の2配列を使う。' },
  bruteForce: {
    name: '各位置で左右を毎回走査',
    time: 'O(n²)',
    space: 'O(1)',
    description: '各 i について左側最大と右側最大を毎回線形探索する。正しいが二重ループになる。',
  },
  defaultInput: '0,1,0,2,1,0,1,3,2,1,2,1',
  presets: [
    { label: '基本', input: '0,1,0,2,1,0,1,3,2,1,2,1' },
    { label: '谷', input: '3,0,2,0,4' },
    { label: '単調', input: '1,2,3,4' },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    { label: '基本', input: '0,1,0,2,1,0,1,3,2,1,2,1', expect: '6' },
    { label: '谷', input: '3,0,2,0,4', expect: '7' },
    { label: '単調増加', input: '1,2,3,4', expect: '0' },
    { label: '空に近い', input: '2', expect: '0' },
  ],
};

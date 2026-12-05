import type { Lesson } from '../../engine/lesson';
import { arr, range, TraceBuilder, vars, ptr } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Op {
  kind: 'add' | 'sum';
  a: number;
  b: number;
}

interface FenwickInput {
  nums: number[];
  ops: Op[];
}

function parse(raw: string): FenwickInput {
  const [numsPart, opsPart] = raw.split('|');
  if (opsPart === undefined) {
    throw new InputError('入力は「配列 | 操作の列」の形式です（例: 3, 2, -1, 6 | add(1;3), sum(0;2)）。');
  }
  const nums = parseNumberList(numsPart, { name: '配列', min: 1, max: 8 });
  if (nums.some((value) => value < -9 || value > 9)) {
    throw new InputError('配列の値は -9 〜 9 にしてください。');
  }
  const ops: Op[] = [];
  for (const token of opsPart.split(',').map((s) => s.trim()).filter(Boolean)) {
    const add = token.match(/^add\(\s*(-?\d+)\s*;\s*(-?\d+)\s*\)$/i);
    if (add) {
      const a = Number(add[1]);
      const b = Number(add[2]);
      if (a < 0 || a >= nums.length) throw new InputError(`add の添字 ${a} は 0 〜 ${nums.length - 1} にしてください。`);
      if (b < -9 || b > 9) throw new InputError('add する値は -9 〜 9 にしてください。');
      ops.push({ kind: 'add', a, b });
      continue;
    }
    const sum = token.match(/^sum\(\s*(\d+)\s*;\s*(\d+)\s*\)$/i);
    if (!sum) throw new InputError(`「${token}」を操作として読めません（例: add(1;3), sum(0;2)）。`);
    const left = Number(sum[1]);
    const right = Number(sum[2]);
    if (left > right) throw new InputError(`sum の範囲は左 (${left}) を右 (${right}) 以下にしてください。`);
    if (right >= nums.length) throw new InputError(`sum の右端 ${right} は 0 〜 ${nums.length - 1} にしてください。`);
    ops.push({ kind: 'sum', a: left, b: right });
  }
  if (ops.length === 0) throw new InputError('操作を 1 つ以上入れてください。');
  if (ops.length > 8) throw new InputError('操作は 8 個までにしてください。');
  return { nums, ops };
}

function run(raw: string): Trace {
  const { nums, ops } = parse(raw);
  const n = nums.length;
  const bit = Array.from({ length: n + 1 }, () => 0);
  const t = new TraceBuilder();

  const update = (index: number, delta: number) => {
    for (let x = index + 1; x <= n; x += x & -x) bit[x] += delta;
  };
  const prefix = (index: number): number => {
    let sum = 0;
    for (let x = index + 1; x > 0; x -= x & -x) sum += bit[x];
    return sum;
  };

  t.push(2, `長さ ${n} の bit を作り、0 で初期化する。bit は 1 始まりで持つ。`, {
    arrays: [arr(nums, { label: 'nums' }), arr(bit, { label: 'bit（index 1 〜 n を使う）' })],
  }, { vars: vars(['n', n]) });

  for (let i = 0; i < n; i += 1) {
    update(i, nums[i]);
    t.push(3, `nums[${i}] = ${nums[i]} を add で反映する。`, {
      arrays: [
        arr(nums, { label: 'nums', pointers: [ptr(i, 'i', 'active')] }),
        arr(bit, { label: 'bit' }),
      ],
    }, { vars: vars(['i', i], ['nums[i]', nums[i]]) });
  }

  const answers: number[] = [];
  for (let qi = 0; qi < ops.length; qi += 1) {
    const op = ops[qi];
    if (op.kind === 'add') {
      update(op.a, op.b);
      t.push(4, `add(${op.a}, ${op.b})。nums[${op.a}] を ${op.b} だけ増やし、担当する bit を更新する。`, {
        arrays: [
          arr(nums, { label: 'nums', pointers: [ptr(op.a, 'i', 'active')] }),
          arr(bit, { label: 'bit', marks: [{ index: op.a + 1, tone: 'active' }] }),
        ],
      }, { vars: vars(['操作', `add(${op.a};${op.b})`, 'active'], ['i', op.a], ['delta', op.b]) });
      continue;
    }

    const rightSum = prefix(op.b);
    t.push(9, `sum(${op.a};${op.b}) の右端。prefix(${op.b}) = ${rightSum} を求める。`, {
      arrays: [
        arr(nums, { label: 'nums', ranges: [range(op.a, op.b, undefined, 'compare')] }),
        arr(bit, { label: 'bit', marks: [{ index: op.b + 1, tone: 'compare' }] }),
      ],
    }, { vars: vars(['prefix(' + op.b + ')', rightSum, 'compare']) });

    const leftSum = op.a > 0 ? prefix(op.a - 1) : 0;
    const answer = rightSum - leftSum;
    answers.push(answer);
    t.push(11, `左端の手前までを引く。${rightSum} - ${leftSum} = ${answer}。`, {
      arrays: [
        arr(nums, { label: 'nums', ranges: [range(op.a, op.b, undefined, 'done')] }),
        arr(bit, { label: 'bit' }),
      ],
    }, { vars: vars(['答え', answer, 'done']) });
  }

  t.push(11, `すべての sum の答えは [${answers.join(', ')}]。`, {
    arrays: [arr(nums, { label: 'nums' }), arr(bit, { label: '最後の bit' })],
    caption: 'bit の各マスは、その 2 進の区切りが担当する範囲の和を持つ。',
  }, { vars: vars(['出力', `[${answers.join(', ')}]`, 'done']) });
  return t.done(`[${answers.join(', ')}]`);
}

const CODE_TS = `function add(bit: number[], index: number, delta: number): void {
  for (let x = index + 1; x < bit.length; x += x & -x) {
    bit[x] += delta;
  }
}

function prefix(bit: number[], index: number): number {
  let sum = 0;
  for (let x = index + 1; x > 0; x -= x & -x) {
    sum += bit[x];
  }
  return sum;
}

function rangeSum(bit: number[], left: number, right: number): number {
  return prefix(bit, right) - (left > 0 ? prefix(bit, left - 1) : 0);
}`;

const CODE_PY = `def add(bit: list[int], index: int, delta: int) -> None:
    x = index + 1
    while x < len(bit):
        bit[x] += delta
        x += x & -x

def prefix(bit: list[int], index: int) -> int:
    total = 0
    x = index + 1
    while x > 0:
        total += bit[x]
        x -= x & -x
    return total

def range_sum(bit: list[int], left: int, right: int) -> int:
    before = prefix(bit, left - 1) if left > 0 else 0
    return prefix(bit, right) - before`;

const CODE_GO = `func add(bit []int, index, delta int) {
	for x := index + 1; x < len(bit); x += x & -x {
		bit[x] += delta
	}
}

func prefix(bit []int, index int) int {
	sum := 0
	for x := index + 1; x > 0; x -= x & -x {
		sum += bit[x]
	}
	return sum
}

func rangeSum(bit []int, left, right int) int {
	before := 0
	if left > 0 {
		before = prefix(bit, left-1)
	}
	return prefix(bit, right) - before
}`;

export const fenwickTree: Lesson = {
  id: 'fenwick-tree',
  plate: 49,
  title: 'Fenwick Tree（BIT）',
  pattern: '点更新 + 区間和',
  category: 'array-string',
  difficulty: 'advanced',
  summary: '配列を 2 進の区切りで担当分けした木を持ち、1 か所の更新と区間和をどちらも O(log n) でこなす。',
  tags: ['Fenwick Tree', 'BIT', '累積和', 'データ構造'],
  problem:
    '売上の記録 `nums` と、`add(i;v)`（i 日目の値を v だけ直す）と `sum(l;r)`（l 日目から r 日目までの合計）の列が与えられる。sum が来るたびに、その時点の合計を返そう。',
  inputSpec: '「配列 | 操作の列」。操作は `add(添字;増分)` と `sum(左;右)` をカンマ区切りで（例: 3, 2, -1, 6 | add(1;3), sum(0;2)）。',
  outputSpec: 'sum の答えを、操作の順に `[7]` の形で返す。',
  constraints: [
    '配列の長さは 1 〜 8。値は -9 〜 9',
    '操作は 1 〜 8 個',
    '添字は 0 始まり。sum の左は右以下',
  ],
  applicability: [
    '点の更新と区間の和が交互に来る',
    '更新のたびに配列全体を足し直したくない',
    '区間の和を何度も聞かれる',
  ],
  counterexamples: [
    '区間にまとめて加算したい → 差分配列や遅延セグメント木',
    '区間の最小値・最大値を聞かれる → セグメント木',
    '更新が無く、和だけなら → 累積和で十分',
  ],
  insight:
    '`x & -x` は x の最下位ビットだけを取り出す。bit[x] は「x から下に x & -x 個ぶん」の和を持つので、更新は上へ、prefix は下へ、それぞれビットの数だけ進めばよい。',
  pitfalls: [
    '添字を 0 始まりのまま bit に入れてしまう（bit は 1 始まり）',
    '区間和で左端の手前を引き忘れる',
    '`x & -x` の計算を「x のビット数」と混同する',
  ],
  complexity: { time: 'O((n + q) log n)', space: 'O(n)', note: '更新も prefix も bit の長さのビット数ぶん。' },
  defaultInput: '3, 2, -1, 6 | add(1;3), sum(0;2)',
  presets: [
    { label: '基本（更新してから合計）', input: '3, 2, -1, 6 | add(1;3), sum(0;2)' },
    { label: '複数の sum', input: '1, 2, 3, 4 | sum(0;3), add(2;5), sum(1;3)' },
    { label: '1 要素', input: '5 | sum(0;0)' },
    { label: '負の増分', input: '2, 1, 1, 3 | add(3;-2), sum(2;3)' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '3, 2, -1, 6 | add(1;3), sum(0;2)', expect: '[7]' },
    { label: '更新を挟む', input: '1, 2, 3, 4 | sum(0;3), add(2;5), sum(1;3)', expect: '[10, 14]' },
    { label: '1 要素', input: '5 | sum(0;0)', expect: '[5]' },
    { label: '負の増分', input: '2, 1, 1, 3 | add(3;-2), sum(2;3)', expect: '[2]' },
  ],
  related: ['segment-tree', 'range-sum-query', 'sparse-table'],
};

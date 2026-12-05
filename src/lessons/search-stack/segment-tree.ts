import type { Lesson } from '../../engine/lesson';
import { arr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Tone, Trace } from '../../engine/types';

interface SegmentInput {
  nums: number[];
  left: number;
  right: number;
}

function parse(raw: string): SegmentInput {
  const [numsPart, queryPart] = raw.split('|');
  if (queryPart === undefined) {
    throw new InputError('入力は「配列 | 左;右」の形式です（例: 2, 7, 3, 9, 1 | 1;3）。');
  }
  const nums = parseNumberList(numsPart, { name: '配列', min: 1, max: 8 });
  if (nums.some((v) => v < -20 || v > 20)) throw new InputError('値は -20 〜 20 にしてください。');
  const match = queryPart.trim().match(/^(\d+)\s*;\s*(\d+)$/);
  if (!match) throw new InputError('範囲は「左;右」の形で書いてください（例: 1;3）。');
  const left = Number(match[1]);
  const right = Number(match[2]);
  if (left > right) throw new InputError(`左端 ${left} は右端 ${right} 以下にしてください。`);
  if (right >= nums.length) throw new InputError(`右端 ${right} は 0 〜 ${nums.length - 1} にしてください。`);
  return { nums, left, right };
}

function run(raw: string): Trace {
  const { nums, left, right } = parse(raw);
  const t = new TraceBuilder();
  let size = 1;
  while (size < nums.length) size *= 2;
  const tree = new Array(2 * size).fill(-Infinity) as number[];

  const treeArr = (marks: { index: number; tone: Tone }[] = []) =>
    arr(tree, {
      label: 'segment tree（葉は右半分、上が親）',
      marks,
      subLabels: tree.map((_, i) => (i === 0 ? '' : `#${i}`)),
    });

  t.push(2, `葉の数が ${nums.length} 以上になる最小の 2 の累乗 ${size} を決める。`, {
    arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, undefined, 'compare')] }), treeArr()],
  }, { vars: vars(['要素数', nums.length], ['size', size]) });

  for (let i = 0; i < nums.length; i += 1) tree[size + i] = nums[i];
  t.push(5, `nums を葉（index ${size} 〜 ${size + nums.length - 1}）に置く。`, {
    arrays: [
      arr(nums, { label: 'nums', ranges: [range(left, right, undefined, 'compare')] }),
      treeArr(nums.map((_, i) => ({ index: size + i, tone: 'done' as Tone }))),
    ],
  }, { vars: vars(['葉の開始', size]) });

  for (let i = size - 1; i >= 1; i -= 1) {
    tree[i] = Math.max(tree[2 * i], tree[2 * i + 1]);
    if (i === size - 1 || i === 1) {
      t.push(6, `親 #${i} に子 2 つの最大値を入れる。`, {
        arrays: [
          arr(nums, { label: 'nums' }),
          treeArr([
            { index: i, tone: 'active' },
            { index: 2 * i, tone: 'compare' },
            { index: 2 * i + 1, tone: 'compare' },
          ]),
        ],
      }, { vars: vars(['max', tree[i], 'active']) });
    }
  }

  t.push(6, 'すべての親を埋め終えた。根 #1 が全体の最大値を持つ。', {
    arrays: [arr(nums, { label: 'nums' }), treeArr([{ index: 1, tone: 'done' }])],
  }, { vars: vars(['全体の最大', tree[1]]) });

  let l = left + size;
  let r = right + size;
  let best = -Infinity;
  while (l <= r) {
    if (l % 2 === 1) {
      best = Math.max(best, tree[l]);
      t.push(15, `左端が右の子。#${l} を候補に入れて 1 つ右へ。`, {
        arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, undefined, 'compare')] }), treeArr([{ index: l, tone: 'done' }])],
      }, { vars: vars(['best', best, 'active']) });
      l += 1;
    }
    if (r % 2 === 0) {
      best = Math.max(best, tree[r]);
      t.push(16, `右端が左の子。#${r} を候補に入れて 1 つ左へ。`, {
        arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, undefined, 'compare')] }), treeArr([{ index: r, tone: 'done' }])],
      }, { vars: vars(['best', best, 'active']) });
      r -= 1;
    }
    l = Math.floor(l / 2);
    r = Math.floor(r / 2);
    t.push(17, `1 つ上の階層へ移る（l=${l}, r=${r}）。`, {
      arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, undefined, 'compare')] }), treeArr()],
    }, { vars: vars(['l', l], ['r', r]) });
  }

  t.push(20, `範囲 [${left}, ${right}] の最大値は ${best}。`, {
    arrays: [arr(nums, { label: 'nums', ranges: [range(left, right, undefined, 'done')] }), treeArr()],
  }, { vars: vars(['答え', best, 'done']) });
  return t.done(String(best));
}

const CODE_TS = `function build(values: number[]): number[] {
  let size = 1;
  while (size < values.length) size *= 2;
  const tree = new Array(2 * size).fill(-Infinity);
  for (let i = 0; i < values.length; i += 1) tree[size + i] = values[i];
  for (let i = size - 1; i >= 1; i -= 1) tree[i] = Math.max(tree[2 * i], tree[2 * i + 1]);
  return tree;
}

function rangeMax(tree: number[], size: number, left: number, right: number): number {
  let l = left + size;
  let r = right + size;
  let best = -Infinity;
  while (l <= r) {
    if (l % 2 === 1) best = Math.max(best, tree[l++]);
    if (r % 2 === 0) best = Math.max(best, tree[r--]);
    l = Math.floor(l / 2);
    r = Math.floor(r / 2);
  }
  return best;
}`;

const CODE_PY = `def build(values: list[int]) -> list[int]:
    size = 1
    while size < len(values):
        size *= 2
    tree = [-float("inf")] * (2 * size)
    for i, value in enumerate(values):
        tree[size + i] = value
    for i in range(size - 1, 0, -1):
        tree[i] = max(tree[2 * i], tree[2 * i + 1])
    return tree

def range_max(tree: list[int], size: int, left: int, right: int) -> int:
    l, r = left + size, right + size
    best = -float("inf")
    while l <= r:
        if l % 2 == 1:
            best = max(best, tree[l])
            l += 1
        if r % 2 == 0:
            best = max(best, tree[r])
            r -= 1
        l //= 2
        r //= 2
    return int(best)`;

const CODE_GO = `func buildTree(values []int) []int {
	size := 1
	for size < len(values) {
		size *= 2
	}
	tree := make([]int, 2*size)
	for i := range tree {
		tree[i] = -1 << 30
	}
	for i, value := range values {
		tree[size+i] = value
	}
	for i := size - 1; i >= 1; i-- {
		tree[i] = max(tree[2*i], tree[2*i+1])
	}
	return tree
}

func rangeMax(tree []int, size, left, right int) int {
	l, r := left+size, right+size
	best := -1 << 30
	for l <= r {
		if l%2 == 1 {
			best = max(best, tree[l])
			l++
		}
		if r%2 == 0 {
			best = max(best, tree[r])
			r--
		}
		l /= 2
		r /= 2
	}
	return best
}`;

export const segmentTree: Lesson = {
  id: 'segment-tree',
  plate: 50,
  title: 'セグメント木（区間最大）',
  pattern: '木に区間を担当させる',
  category: 'search-stack',
  difficulty: 'advanced',
  summary: '区間を 2 分し続けた木を作り、各部分木が担当範囲の最大値を持つ。すると区間の最大値を O(log n) で答えられる。',
  tags: ['セグメント木', '区間クエリ', 'データ構造', '最大値'],
  problem:
    '数字の列と `l;r` という範囲が与えられる。`l` 番目から `r` 番目まで（両端を含む）の最大値を返そう。値は何度も変わることがあるため、毎回なめ直さない方法を考える。',
  inputSpec: '「配列 | 左;右」（例: 2, 7, 3, 9, 1 | 1;3）。添字は 0 始まり。',
  outputSpec: '範囲に含まれる値の最大値をそのまま返す。',
  constraints: ['配列の長さは 1 〜 8', '値は -20 〜 20', '0 ≤ 左 ≤ 右 < 配列の長さ'],
  applicability: [
    '区間の最大値・最小値・和を何度も聞かれる',
    '値の更新と問い合わせが混ざる',
    '区間の長さがばらばら',
  ],
  counterexamples: [
    '問い合わせが 1 回だけ → なめれば足りる',
    '区間の和だけで更新が無い → 累積和',
    '区間への一括加算が主 → 遅延評価つきセグメント木',
  ],
  insight:
    '親は子 2 つの最大値を持つ、と決めれば、任意の区間は「木の節点いくつか」の合併で表せる。葉から根へ登りながら、左端が右の子なら採用、右端が左の子なら採用、と拾っていくと O(log n) 個で済む。',
  pitfalls: [
    'size を「要素数」にしてしまい、2 の累乗でないときに添字がずれる',
    '区間の両端を含めるか含めないかを途中で混ぜる',
    '根を #1 にしたとき、子が #2i と #2i+1 であることを忘れる',
  ],
  complexity: { time: 'O(log n)', space: 'O(n)', note: '構築は O(n)。問い合わせは木の高さぶん。' },
  defaultInput: '2, 7, 3, 9, 1 | 1;3',
  presets: [
    { label: '真ん中', input: '2, 7, 3, 9, 1 | 1;3' },
    { label: '1 要素', input: '5 | 0;0' },
    { label: '先頭 2 つ', input: '4, -2, 7 | 0;1' },
    { label: '右半分', input: '2, 7, 3, 9, 1 | 2;4' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '真ん中', input: '2, 7, 3, 9, 1 | 1;3', expect: '9' },
    { label: '1 要素', input: '5 | 0;0', expect: '5' },
    { label: '先頭 2 つ', input: '4, -2, 7 | 0;1', expect: '4' },
    { label: '右半分', input: '2, 7, 3, 9, 1 | 2;4', expect: '9' },
  ],
  related: ['fenwick-tree', 'range-sum-query', 'sparse-table'],
};

import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function maxProduct(nums: number[]): number {
  let maxProd = nums[0];
  let minProd = nums[0];
  let ans = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    if (x < 0) {
      const tmp = maxProd;
      maxProd = minProd;
      minProd = tmp;
    }
    maxProd = Math.max(x, maxProd * x);
    minProd = Math.min(x, minProd * x);
    ans = Math.max(ans, maxProd);
  }
  return ans;
}`;

const CODE_PYTHON = `def max_product(nums: list[int]) -> int:
    max_prod = nums[0]
    min_prod = nums[0]
    ans = nums[0]
    for i in range(1, len(nums)):
        x = nums[i]
        if x < 0:
            max_prod, min_prod = min_prod, max_prod
        max_prod = max(x, max_prod * x)
        min_prod = min(x, min_prod * x)
        ans = max(ans, max_prod)
    return ans`;

const CODE_GO = `func maxProduct(nums []int) int {
	maxProd := nums[0]
	minProd := nums[0]
	ans := nums[0]
	for i := 1; i < len(nums); i++ {
		x := nums[i]
		if x < 0 {
			maxProd, minProd = minProd, maxProd
		}
		if x > maxProd*x { maxProd = x } else { maxProd = maxProd * x }
		if x < minProd*x { minProd = x } else { minProd = minProd * x }
		if maxProd > ans { ans = maxProd }
	}
	return ans
}`;

function parse(raw: string): number[] {
  const nums = parseNumberList(raw, { name: '配列', min: 1, max: 12 });
  for (const n of nums) {
    if (n < -10 || n > 10) throw new InputError('各値は -10〜10 の範囲にしてください。');
  }
  return nums;
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const builder = new TraceBuilder();

  let maxProd = nums[0];
  let minProd = nums[0];
  let ans = nums[0];

  builder.push(2, `先頭の値 ${nums[0]} で初期化する。最大積・最小積・答えをすべて ${nums[0]} にする。`, {
    arrays: [arr(nums, { label: 'nums', marks: [{ index: 0, tone: 'active' }] })],
  }, { vars: vars(['maxProd', maxProd, 'active'], ['minProd', minProd], ['ans', ans, 'done']) });

  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    const beforeMax = maxProd;
    const beforeMin = minProd;

    builder.push(6, `i=${i}、x=${x} を見る。ここで終わる連続部分配列の最大積/最小積を更新する。`, {
      arrays: [arr(nums, { label: 'nums', marks: [{ index: i, tone: 'active' }] })],
    }, { vars: vars(['i', i, 'active'], ['x', x], ['maxProd', beforeMax], ['minProd', beforeMin]) });

    if (x < 0) {
      const tmp = maxProd;
      maxProd = minProd;
      minProd = tmp;
      builder.push(7, `x が負なので最大と最小を入れ替える。負を掛けると大小が反転するため。`, {
        arrays: [arr(nums, { label: 'nums', marks: [{ index: i, tone: 'warn' }] })],
      }, { vars: vars(['x', x, 'warn'], ['maxProd(入替後)', maxProd], ['minProd(入替後)', minProd]) });
    }

    const candMax = maxProd * x;
    const candMin = minProd * x;
    maxProd = Math.max(x, candMax);
    minProd = Math.min(x, candMin);

    builder.push(12, `x だけで始め直すか、前の積に掛けるかを選ぶ。maxProd=${maxProd}, minProd=${minProd}。`, {
      arrays: [arr(nums, { label: 'nums', marks: [{ index: i, tone: 'compare' }] })],
    }, { vars: vars(['x', x], ['maxProd*x候補', candMax], ['minProd*x候補', candMin], ['maxProd', maxProd, 'active'], ['minProd', minProd]) });

    const prevAns = ans;
    ans = Math.max(ans, maxProd);
    builder.push(14, `答えを更新する。ans = max(${prevAns}, ${maxProd}) = ${ans}。`, {
      arrays: [arr(nums, { label: 'nums', marks: [{ index: i, tone: ans !== prevAns ? 'done' : 'muted' }] })],
    }, { vars: vars(['ans', ans, ans !== prevAns ? 'done' : 'muted'], ['maxProd', maxProd]) });
  }

  builder.push(16, `走査完了。連続部分配列の最大積は ${ans}。`, {
    arrays: [arr(nums, { label: 'nums', marks: nums.map((_, i) => ({ index: i, tone: 'done' as const })) })],
  }, { vars: vars(['答え', ans, 'done']) });

  return builder.done(String(ans));
}

export const maximumProductSubarray: Lesson = {
  id: 'maximum-product-subarray',
  plate: 164,
  title: 'Maximum Product Subarray',
  pattern: 'DP（1 次元）— 最大/最小を同時に保持',
  category: 'dp-backtracking',
  difficulty: 'intermediate',
  summary: '負の数で最大と最小が反転することを利用し、位置ごとの最大積と最小積を同時に更新する。',
  tags: ['動的計画法', '配列', '部分配列'],
  problem:
    '整数配列 nums が与えられる。要素が連続する部分配列（contiguous subarray）のうち、積が最大になるものの積を返せ。\n\n例: [2,3,-2,4] の最大積部分配列は [2,3] で、積は 6。',
  inputSpec: 'カンマ区切りの整数配列（例: 2, 3, -2, 4）。',
  outputSpec: '最大積を整数で返す。',
  constraints: ['1 <= nums.length <= 12（可視化のため）', '-10 <= nums[i] <= 10', '積は 32bit 整数に収まる'],
  applicability: [
    '連続部分配列の積を最大化したい。',
    '負の数があり、符号の反転を考慮する必要がある。',
    '各位置で「ここで終わる最適」を持ち回る DP が使える。',
  ],
  counterexamples: [
    '和の最大なら Kadane 法（最大だけ保持）で足りる。積では最小も必要。',
    '連続でなくてよい部分列なら問題がまったく別になる。',
  ],
  insight:
    '積は負数を掛けると最大と最小が入れ替わる。だから各位置 i で「i で終わる最大積」と「i で終わる最小積」の両方を持つ。負数に出会ったら2つを交換してから、(x, maxProd*x, minProd*x) の最大/最小で更新する。最小積が次の負数で最大積に化けるのが肝。',
  pitfalls: [
    '最大積だけを持つと、負×負で大きくなるケースを取り逃す。',
    '負数のときに交換してから更新しないと、同じ値を二重に使って壊れる。',
    '0 があると積が途切れる。x 単体を候補に含めることで自然にリセットされる。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: 'n は配列長。各位置で定数回の計算だけ。' },
  bruteForce: {
    name: '全区間を列挙して積を計算',
    time: 'O(n^2)',
    space: 'O(1)',
    description: 'すべての (l, r) について積を計算して最大を取る。二重ループで十分だが n が大きいと遅い。',
  },
  defaultInput: '2, 3, -2, 4',
  presets: [
    { label: '基本', input: '2, 3, -2, 4' },
    { label: '負で反転', input: '-2, 3, -4' },
    { label: '0 を含む', input: '-2, 0, -1' },
    { label: '全部負', input: '-2, -3, -1' },
  ],
  code: { ts: CODE_TS, python: CODE_PYTHON, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '2, 3, -2, 4', expect: '6' },
    { label: '負で反転', input: '-2, 3, -4', expect: '24' },
    { label: '0 を含む', input: '-2, 0, -1', expect: '0' },
    { label: '全部負', input: '-2, -3, -1', expect: '6' },
  ],
  related: ['coin-change', 'house-robber'],
};

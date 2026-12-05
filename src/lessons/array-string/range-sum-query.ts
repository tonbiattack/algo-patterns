import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface RangeSumInput {
  nums: number[];
  left: number;
  right: number;
}

function parse(raw: string): RangeSumInput {
  const parts = raw.split('|');
  if (parts.length !== 3) {
    throw new InputError('入力は「数列 | 左 | 右」の形式です（例: 3, 1, 4, 1, 5 | 1 | 3）。');
  }
  const nums = parseNumberList(parts[0], { min: 1, max: 12, name: '数列' });
  const left = parseInteger(parts[1], { name: '左' });
  const right = parseInteger(parts[2], { name: '右' });
  if (left < 0 || right < 0 || left >= nums.length || right >= nums.length) {
    throw new InputError('左と右は 0 以上 ' + String(nums.length - 1) + ' 以下にしてください（現在 left = ' + String(left) + ', right = ' + String(right) + '）。');
  }
  if (left > right) {
    throw new InputError('左は右以下にしてください（現在 left = ' + String(left) + ', right = ' + String(right) + '）。');
  }
  return { nums, left, right };
}

function run(raw: string): Trace {
  const { nums, left, right } = parse(raw);
  const t = new TraceBuilder();
  const prefix: number[] = [0];

  const numsFrame = (active: number | null, query = false) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: active === null ? [] : [ptr(active, 'i', 'active')],
        ranges: query ? [range(left, right, 'query', 'done')] : [],
        marks: [
          ...(active === null ? [] : [{ index: active, tone: 'active' as const }]),
          ...(query ? nums.map((_, index) => ({ index, tone: index >= left && index <= right ? 'done' as const : 'muted' as const })) : []),
        ],
      }),
      arr(prefix, {
        label: 'prefix（長さ n+1）',
        indexBase: 0,
        pointers:
          query
            ? [ptr(left, 'left', 'compare'), ptr(right + 1, 'right+1', 'compare')]
            : active === null
              ? []
              : [ptr(active + 1, 'i+1', 'active')],
        marks: query
          ? [
              { index: left, tone: 'compare' as const },
              { index: right + 1, tone: 'compare' as const },
            ]
          : active === null
            ? []
            : [{ index: active + 1, tone: 'active' as const }],
      }),
    ],
  });

  t.push(2, 'prefix[0] = 0 で累積和配列を始める。prefix[i] は先頭から i 個の和。', numsFrame(null), {
    vars: vars(['n', nums.length]),
  });

  for (let i = 0; i < nums.length; i++) {
    const next = prefix[i] + nums[i];
    prefix.push(next);
    t.push(
      5,
      'prefix[' + String(i + 1) + '] = prefix[' + String(i) + '] + nums[' + String(i) + '] = ' + String(prefix[i]) + ' + ' + String(nums[i]) + ' = ' + String(next) + '。',
      numsFrame(i),
      { vars: vars(['i', i], ['nums[i]', nums[i]], ['prefix[i+1]', next, 'compare']) },
    );
  }

  t.push(8, '累積和がそろった。区間 [left, right] の和を prefix から求める。', numsFrame(null, true), {
    vars: vars(['left', left], ['right', right]),
  });

  const result = prefix[right + 1] - prefix[left];
  t.push(
    8,
    '答えは prefix[' + String(right + 1) + '] - prefix[' + String(left) + '] = ' + String(prefix[right + 1]) + ' - ' + String(prefix[left]) + ' = ' + String(result) + '。',
    numsFrame(null, true),
    {
      vars: vars(
        ['prefix[right+1]', prefix[right + 1], 'compare'],
        ['prefix[left]', prefix[left], 'compare'],
        ['答え', result, 'done'],
      ),
    },
  );

  return t.done(String(result));
}

export const rangeSumQuery: Lesson = {
  id: 'range-sum-query',
  plate: 7,
  title: '累積和で区間の和を求める',
  pattern: 'Prefix Sum — 区間和',
  category: 'array-string',
  difficulty: 'basic',
  summary: '先頭からの累積和を先に作っておき、区間和を引き算 1 回で求める。',
  tags: ['Prefix Sum', '区間和', '前計算'],
  problem:
    '売上の記録から、ある期間の合計だけをすばやく知りたい。毎回その区間を足し直すのは面倒だ。\n\n整数列 nums と区間 [left, right]（0 始まり、両端を含む）が与えられたとき、区間内の要素の和を返せ。',
  inputSpec: '数列、左端、右端を「|」で区切って 1 行で与える。例: 3, 1, 4, 1, 5 | 1 | 3',
  outputSpec: '区間 [left, right] の和（整数）。',
  constraints: ['1 ≤ nums.length ≤ 10,000', '0 ≤ left ≤ right < nums.length'],
  applicability: [
    '同じ配列に対して区間和を何度も聞かれる、または区間和の計算を整理したい。',
    '配列の値が途中で変わらない（静的）。',
    '前計算を許せる。',
  ],
  counterexamples: [
    '配列の値が頻繁に更新されるなら、更新も扱える Fenwick Tree や Segment Tree を考える。',
    '区間和を 1 回だけ聞くなら、普通に足しても十分なことが多い。',
  ],
  insight:
    'prefix[i] を「先頭から i 個の和」とすると、[left, right] の和は「先頭から right+1 個」から「先頭から left 個」を引いた残りになる。重なっている前半がちょうど打ち消されるので、引き算 1 回で区間和が出る。',
  pitfalls: [
    'prefix の長さは nums より 1 つ多い。prefix[0] = 0 を置くと式がきれいになる。',
    '右端を含むので、引くのは prefix[right + 1] と prefix[left] の組み合わせになる。',
    'left や right が範囲外なら計算前に弾く。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: '前計算で累積和を作るのが O(n)。区間和の計算自体は O(1)。' },
  bruteForce: {
    name: '区間を毎回足し直す',
    time: 'O(n)',
    space: 'O(1)',
    description: '問い合わせごとに left から right まで足す。1 回なら簡単だが、回数が増えると同じ計算を繰り返す。',
  },
  defaultInput: '3, 1, 4, 1, 5 | 1 | 3',
  presets: [
    { label: '基本', input: '3, 1, 4, 1, 5 | 1 | 3' },
    { label: '先頭から', input: '2, 7, 1, 8 | 0 | 2' },
    { label: '1 要素だけ', input: '5, 4, 3 | 2 | 2' },
  ],
  code: {
    ts: `function rangeSum(nums: number[], left: number, right: number): number {
  const prefix: number[] = [0];

  for (let i = 0; i < nums.length; i++) {
    prefix.push(prefix[i] + nums[i]);
  }

  return prefix[right + 1] - prefix[left];
}`,
    python: `def range_sum(nums, left, right):
    prefix = [0]

    for num in nums:
        prefix.append(prefix[-1] + num)

    return prefix[right + 1] - prefix[left]`,
    go: `func rangeSum(nums []int, left int, right int) int {
	prefix := make([]int, len(nums)+1)

	for i := 0; i < len(nums); i++ {
		prefix[i+1] = prefix[i] + nums[i]
	}

	return prefix[right+1] - prefix[left]
}`,
  },
  run,
  cases: [
    { label: '基本', input: '3, 1, 4, 1, 5 | 1 | 3', expect: '6' },
    { label: '先頭から', input: '2, 7, 1, 8 | 0 | 2', expect: '10' },
    { label: '1 要素だけ', input: '5, 4, 3 | 2 | 2', expect: '3' },
    { label: '全体', input: '1, 2, 3 | 0 | 2', expect: '6' },
  ],
  related: ['subarray-sum-k', 'max-sum-fixed-window'],
};

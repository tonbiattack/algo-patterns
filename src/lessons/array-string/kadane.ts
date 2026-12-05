import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

const CODE_TS = `function maxSubArray(nums: number[]): number {
  let current = nums[0];
  let best = nums[0];
  let start = 0;
  let bestStart = 0;
  let bestEnd = 0;
  for (let i = 1; i < nums.length; i++) {
    if (current < 0) {
      current = nums[i];
      start = i;
    } else {
      current += nums[i];
    }
    if (current > best) {
      best = current;
      bestStart = start;
      bestEnd = i;
    }
  }
  return best;
}`;

const CODE_PY = `def max_sub_array(nums):
    current = nums[0]
    best = nums[0]
    start = 0
    best_start = 0
    best_end = 0
    for i in range(1, len(nums)):
        if current < 0:
            current = nums[i]
            start = i
        else:
            current += nums[i]
        if current > best:
            best = current
            best_start = start
            best_end = i
    return best`;

const CODE_GO = `func maxSubArray(nums []int) int {
	current := nums[0]
	best := nums[0]
	start := 0
	bestStart := 0
	bestEnd := 0
	for i := 1; i < len(nums); i++ {
		if current < 0 {
			current = nums[i]
			start = i
		} else {
			current += nums[i]
		}
		if current > best {
			best = current
			bestStart = start
			bestEnd = i
		}
	}
	_ = start
	_ = bestStart
	_ = bestEnd
	return best
}`;

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 1, max: 12, name: '数列' });
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  let current = nums[0];
  let best = nums[0];
  let start = 0;
  let bestStart = 0;
  let bestEnd = 0;

  const frame = (i: number, curStart: number, curEnd: number, bStart: number, bEnd: number) => ({
    arrays: [
      arr(nums, {
        label: 'nums',
        pointers: [ptr(i, 'i', 'active')],
        ranges: [range(curStart, curEnd, 'current', 'compare')],
        marks: nums.map((_, idx) => ({
          index: idx,
          tone:
            idx >= bStart && idx <= bEnd
              ? ('done' as const)
              : idx >= curStart && idx <= curEnd
                ? ('compare' as const)
                : ('muted' as const),
        })),
      }),
    ],
    caption: `current=[${curStart}, ${curEnd}] / best=[${bStart}, ${bEnd}]`,
  });

  t.push(2, `最初の要素 ${nums[0]} を現在の和・最大の和として始める。`, frame(0, 0, 0, 0, 0), {
    vars: vars(['nums[0]', nums[0]], ['current', current, 'compare'], ['best', best, 'done']),
  });

  for (let i = 1; i < nums.length; i++) {
    t.push(7, `i=${i}（値 ${nums[i]}）を見る。現在の区間に足すか、ここからやり直すか決める。`, frame(i, start, i - 1, bestStart, bestEnd), {
      vars: vars(['i', i], ['nums[i]', nums[i]], ['current', current]),
      detail: 'current が負なら、ここまでを引きずるより今の要素だけで始めた方が良い。',
    });

    if (current < 0) {
      current = nums[i];
      start = i;
      t.push(8, `current が負なので捨てて、${i} から新しく始める。current=${current}。`, frame(i, start, i, bestStart, bestEnd), {
        vars: vars(['current', current, 'warn'], ['start', start]),
      });
    } else {
      current += nums[i];
      t.push(11, `current は負ではないので nums[${i}] を足す。current=${current}。`, frame(i, start, i, bestStart, bestEnd), {
        vars: vars(['current', current, 'active']),
      });
    }

    if (current > best) {
      best = current;
      bestStart = start;
      bestEnd = i;
      t.push(15, `current が best を超えたので最大区間を更新。best=${best}（[${bestStart}, ${bestEnd}]）。`, frame(i, start, i, bestStart, bestEnd), {
        vars: vars(['best', best, 'done'], ['bestStart', bestStart], ['bestEnd', bestEnd]),
      });
    } else {
      t.push(15, `best=${best} の方が大きいので更新しない。`, frame(i, start, i, bestStart, bestEnd), {
        vars: vars(['best', best], ['current', current]),
      });
    }
  }

  t.push(21, `最大部分配列和は ${best}。区間 [${bestStart}, ${bestEnd}] が答えになる。`, frame(nums.length - 1, start, nums.length - 1, bestStart, bestEnd), {
    vars: vars(['答え', best, 'done']),
  });
  return t.done(String(best));
}

export const kadane: Lesson = {
  id: 'kadane',
  plate: 43,
  title: 'Kadane 法（最大部分配列和）',
  pattern: 'Kadane — 連続部分配列の最大和',
  category: 'array-string',
  difficulty: 'basic',
  summary: '負の累積和は捨てて、末尾を固定した最良区間を 1 回の走査で更新する。',
  tags: ['Kadane', 'DP', '部分配列'],
  problem:
    '日ごとの増減が整数列で与えられる。連続する区間を 1 つ選ぶとき、合計がもっとも大きくなる区間の和を返せ。少なくとも 1 要素は選ぶ。',
  inputSpec: 'カンマ区切りの整数列を入力する。例: -2, 1, -3, 4, -1, 2, 1, -5, 4',
  outputSpec: '最大部分配列和（整数）。',
  constraints: ['1 ≤ 要素数 ≤ 10^4（教材例は短い）', '各要素は整数（負数を含んでもよい）', '空の区間は選ばない'],
  applicability: [
    '連続する区間の和を最大化したい。',
    '「ここで切るべきか」を左から順に判断できる。',
    '区間を全部試すと重複計算が多い。',
  ],
  counterexamples: [
    '連続でない要素を選べるなら、部分配列ではなく部分集合の問題になる。',
    '区間の長さに上限や下限など別制約が強い場合は、その制約を別に扱う必要がある。',
    '最大和ではなく和がちょうど k の区間を数える問題は、別の手法が必要。',
  ],
  insight:
    '位置 i で終わる最良区間は「i だけで始める」か「i-1 で終わる最良区間に i を足す」のどちらか。直前までの和が負なら足す意味がないので捨てられる。',
  pitfalls: [
    'すべて負のとき、0 ではなく最大の要素（いちばん 0 に近い負数）が答えになる。',
    'current を捨てたら区間の開始位置も i に戻す。',
    'best の更新は current を更新した後に行う。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '走査は 1 回で、保持する状態は少数の変数だけ。' },
  bruteForce: {
    name: '全区間を試す',
    time: 'O(n^2)〜O(n^3)',
    space: 'O(1)',
    description: 'すべての始点と終点の組を試して和を比べる。正しいが同じ区間を繰り返し計算する。',
  },
  defaultInput: '-2, 1, -3, 4, -1, 2, 1, -5, 4',
  presets: [
    { label: '基本', input: '-2, 1, -3, 4, -1, 2, 1, -5, 4' },
    { label: '全部負', input: '-3, -4, -2, -8' },
    { label: '混在', input: '5, -1, 5, -10, 3' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '-2, 1, -3, 4, -1, 2, 1, -5, 4', expect: '6' },
    { label: '全部負', input: '-3, -4, -2, -8', expect: '-2' },
    { label: '1 要素', input: '7', expect: '7' },
    { label: '混在', input: '5, -1, 5, -10, 3', expect: '9' },
  ],
  related: ['max-sum-fixed-window', 'subarray-sum-k'],
};
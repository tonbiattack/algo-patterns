import type { Lesson } from '../../engine/lesson';
import { arr, range, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface FixedWindowInput {
  nums: number[];
  k: number;
}

function parse(raw: string): FixedWindowInput {
  const [listPart, kPart] = raw.split('|');
  if (kPart === undefined) {
    throw new InputError('入力は「数列 | 窓幅 k」の形式です（例: 2, 1, 5, 1, 3, 2 | 3）。');
  }
  const nums = parseNumberList(listPart, { min: 1, max: 12, name: '数列' });
  const k = parseInteger(kPart, { name: '窓幅 k' });
  if (k < 1 || k > nums.length) {
    throw new InputError('窓幅 k は 1 以上、数列の長さ以下にしてください（現在 k = ' + String(k) + '、長さ = ' + String(nums.length) + '）。');
  }
  return { nums, k };
}

function run(raw: string): Trace {
  const { nums, k } = parse(raw);
  const t = new TraceBuilder();

  const frame = (start: number | null, end: number | null, bestStart: number | null, bestEnd: number | null) => {
    const ranges = [];
    if (start !== null && end !== null) {
      ranges.push(range(start, end, 'window', 'active'));
    }
    const marks = [];
    if (bestStart !== null && bestEnd !== null) {
      for (let i = bestStart; i <= bestEnd; i++) {
        const inWindow = start !== null && end !== null && i >= start && i <= end;
        marks.push({ index: i, tone: inWindow ? 'active' as const : 'done' as const });
      }
    } else if (start !== null && end !== null) {
      for (let i = start; i <= end; i++) {
        marks.push({ index: i, tone: 'active' as const });
      }
    }
    return {
      arrays: [
        arr(nums, {
          label: 'nums',
          ranges,
          marks,
          subLabels: nums.map((_, index) => (index === start ? 'start' : index === end ? 'end' : undefined)),
        }),
      ],
    };
  };

  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += nums[i];
  }
  t.push(4, '最初の ' + String(k) + ' 個を足して、最初の窓の和を作る。windowSum = ' + String(windowSum) + '。', frame(0, k - 1, 0, k - 1), {
    vars: vars(['k', k], ['windowSum', windowSum, 'compare']),
  });

  let bestSum = windowSum;
  let bestStart = 0;
  t.push(7, 'bestSum を最初の窓の和 ' + String(bestSum) + ' にする。', frame(0, k - 1, 0, k - 1), {
    vars: vars(['bestSum', bestSum, 'done'], ['bestStart', bestStart]),
  });

  for (let i = k; i < nums.length; i++) {
    const add = nums[i];
    const remove = nums[i - k];
    t.push(
      8,
      '窓を 1 つ右へずらす。右端の ' + String(add) + ' を足し、左端の ' + String(remove) + ' を引く。',
      frame(i - k + 1, i, bestStart, bestStart + k - 1),
      { vars: vars(['i', i], ['add', add, 'compare'], ['remove', remove, 'warn']) },
    );

    windowSum = windowSum + add - remove;
    t.push(
      9,
      'windowSum = ' + String(windowSum - add + remove) + ' + ' + String(add) + ' - ' + String(remove) + ' = ' + String(windowSum) + '。',
      frame(i - k + 1, i, bestStart, bestStart + k - 1),
      { vars: vars(['windowSum', windowSum, 'compare'], ['bestSum', bestSum]) },
    );

    if (windowSum > bestSum) {
      bestSum = windowSum;
      bestStart = i - k + 1;
      t.push(
        11,
        '今の窓の和が最大を更新した。bestSum = ' + String(bestSum) + '。',
        frame(i - k + 1, i, bestStart, bestStart + k - 1),
        { vars: vars(['bestSum', bestSum, 'done'], ['bestStart', bestStart, 'done']) },
      );
    }
  }

  t.push(15, '最大の窓の和は ' + String(bestSum) + '。', frame(bestStart, bestStart + k - 1, bestStart, bestStart + k - 1), {
    vars: vars(['答え', bestSum, 'done']),
  });
  return t.done(String(bestSum));
}

export const maxSumFixedWindow: Lesson = {
  id: 'max-sum-fixed-window',
  plate: 5,
  title: '固定長ウィンドウの最大和',
  pattern: 'Sliding Window — 固定長',
  category: 'array-string',
  difficulty: 'basic',
  summary: '幅 k の窓を 1 つずつ右へずらし、「入る値を足す・出る値を引く」で和を更新する。',
  tags: ['Sliding Window', '固定長', '部分配列'],
  problem:
    '連続する k 日間の売上の合計が、もっとも大きい期間を知りたい。\n\n整数列 nums と窓幅 k が与えられたとき、連続する k 個の要素の和の最大値を返せ。',
  inputSpec: 'カンマ区切りの整数列と、区切り「|」の後に窓幅 k を書く。例: 2, 1, 5, 1, 3, 2 | 3',
  outputSpec: '連続する k 個の和の最大値（整数）。',
  constraints: ['1 ≤ k ≤ nums.length ≤ 10,000', '各要素は整数'],
  applicability: [
    '見たい区間の長さ k が固定されている。',
    '隣り合う区間が 1 要素だけ違う。',
    '区間を毎回ゼロから足し直したくない。',
  ],
  counterexamples: [
    '区間の長さが可変で条件を満たす範囲を伸縮させたいなら、可変長スライディングウィンドウを使う。',
    '連続ではない要素を選べるなら、窓の考え方は使えない。',
  ],
  insight:
    '長さ k の隣り合う 2 つの窓は、左端の 1 個が出て右端の 1 個が入るだけでほとんど同じ。だから和を毎回 k 個足し直さず、差分だけ更新すれば同じ結果が O(1) で得られる。',
  pitfalls: [
    '最初の窓の和を作り忘れると、2 個目以降の更新が成り立たない。',
    '引く要素は「今入れた要素の k 個前」。添字を 1 ずらすと別の値を引いてしまう。',
    'k が配列長と同じ場合も正しく動くように、ループの境界を確認する。',
  ],
  complexity: { time: 'O(n)', space: 'O(1)', note: '最初に k 個を足した後は、1 ステップあたり足し算と引き算を 1 回ずつ行う。' },
  bruteForce: {
    name: '各窓を毎回足し直す',
    time: 'O(nk)',
    space: 'O(1)',
    description: '窓ごとに k 個を合計する。正しいが、重なっている部分を何度も足している。',
  },
  defaultInput: '2, 1, 5, 1, 3, 2 | 3',
  presets: [
    { label: '基本', input: '2, 1, 5, 1, 3, 2 | 3' },
    { label: '窓幅 1', input: '4, 2, 9, 1 | 1' },
    { label: '全体が窓', input: '3, 5, 2 | 3' },
  ],
  code: {
    ts: `function maxSumFixedWindow(nums: number[], k: number): number {
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += nums[i];
  }

  let bestSum = windowSum;
  for (let i = k; i < nums.length; i++) {
    windowSum = windowSum + nums[i] - nums[i - k];
    if (windowSum > bestSum) {
      bestSum = windowSum;
    }
  }

  return bestSum;
}`,
    python: `def max_sum_fixed_window(nums, k):
    window_sum = sum(nums[:k])
    best_sum = window_sum

    for i in range(k, len(nums)):
        window_sum = window_sum + nums[i] - nums[i - k]
        if window_sum > best_sum:
            best_sum = window_sum

    return best_sum`,
    go: `func maxSumFixedWindow(nums []int, k int) int {
	windowSum := 0
	for i := 0; i < k; i++ {
		windowSum += nums[i]
	}

	bestSum := windowSum
	for i := k; i < len(nums); i++ {
		windowSum = windowSum + nums[i] - nums[i-k]
		if windowSum > bestSum {
			bestSum = windowSum
		}
	}

	return bestSum
}`,
  },
  run,
  cases: [
    { label: '基本', input: '2, 1, 5, 1, 3, 2 | 3', expect: '9' },
    { label: '窓幅 1', input: '4, 2, 9, 1 | 1', expect: '9' },
    { label: '全体が窓', input: '3, 5, 2 | 3', expect: '10' },
    { label: '負数を含む', input: '-1, -2, -3, -4 | 2', expect: '-3' },
  ],
  related: ['longest-unique-substring', 'range-sum-query'],
};

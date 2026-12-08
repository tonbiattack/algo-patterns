import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, table, TraceBuilder, vars } from '../../engine/kit';
import { parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): number[] {
  return parseNumberList(raw, { min: 1, max: 14, name: '配列' });
}

function run(raw: string): Trace {
  const nums = parse(raw);
  const t = new TraceBuilder();
  let lo = 0;
  let hi = nums.length - 1;

  const frame = (mid: number | null, note: string) => ({
    arrays: [
      arr(nums, {
        label: 'nums（回転済み昇順）',
        ranges: lo <= hi ? [range(lo, hi, '[lo,hi]', 'compare')] : [],
        pointers: [
          ...(lo <= hi ? [ptr(lo, 'lo', 'compare'), ptr(hi, 'hi', 'compare')] : []),
          ...(mid === null ? [] : [ptr(mid, 'mid', 'active')]),
        ],
        marks: nums.map((_, i) =>
          i < lo || i > hi ? { index: i, tone: 'muted' as const } : { index: i, tone: 'compare' as const },
        ),
      }),
    ],
    table: table([[lo, hi, mid === null ? '—' : mid, mid === null ? '—' : nums[mid], nums[hi]]], {
      label: '状態',
      colLabels: ['lo', 'hi', 'mid', 'nums[mid]', 'nums[hi]'],
      cellWidth: 84,
    }),
    caption: note,
  });

  t.push(2, `lo=0, hi=${hi}。回転した昇順配列の最小値（折れ目）を探す。`, frame(null, '初期状態'), {
    vars: vars(['lo', lo], ['hi', hi]),
  });

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    t.push(5, `mid=${mid}。nums[mid]=${nums[mid]} と nums[hi]=${nums[hi]} を比較する。`, frame(mid, '比較'), {
      vars: vars(['lo', lo], ['hi', hi], ['mid', mid]),
    });

    if (nums[mid] > nums[hi]) {
      t.push(
        7,
        `nums[mid] (${nums[mid]}) > nums[hi] (${nums[hi]})。最小値は右側（midの後ろ）にある。lo = mid + 1 = ${mid + 1}。`,
        frame(mid, '右半分へ'),
        { vars: vars(['判断', '右へ', 'warn'], ['lo', mid + 1]) },
      );
      lo = mid + 1;
    } else {
      t.push(
        9,
        `nums[mid] (${nums[mid]}) <= nums[hi] (${nums[hi]})。最小値は mid を含む左側にある。hi = mid = ${mid}。`,
        frame(mid, '左半分へ（mid含む）'),
        { vars: vars(['判断', '左へ（mid含む）', 'active'], ['hi', mid]) },
      );
      hi = mid;
    }
  }

  t.push(13, `lo == hi == ${lo}。ここが最小値。答えは ${nums[lo]}。`, frame(null, '完了'), {
    vars: vars(['index', lo], ['最小値', nums[lo], 'done']),
  });
  return t.done(String(nums[lo]));
}

const codeTs = `function findMin(nums: number[]): number {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] > nums[hi]) {
      // 最小値は右側にある
      lo = mid + 1;
    } else {
      // 最小値は mid を含む左側にある
      hi = mid;
    }
  }
  return nums[lo];
}

console.log(findMin([3, 4, 5, 1, 2]));`;

const codePython = `def find_min(nums: list[int]) -> int:
    lo, hi = 0, len(nums) - 1

    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            # 最小値は右側にある
            lo = mid + 1
        else:
            # 最小値は mid を含む左側にある
            hi = mid
    return nums[lo]

print(find_min([3, 4, 5, 1, 2]))`;

const codeGo = `package main

import "fmt"

func findMin(nums []int) int {
	lo, hi := 0, len(nums)-1

	for lo < hi {
		mid := (lo + hi) / 2
		if nums[mid] > nums[hi] {
			// 最小値は右側にある
			lo = mid + 1
		} else {
			// 最小値は mid を含む左側にある
			hi = mid
		}
	}
	return nums[lo]
}

func main() {
	fmt.Println(findMin([]int{3, 4, 5, 1, 2}))
}`;

export const findMinRotated: Lesson = {
  id: 'find-minimum-in-rotated-sorted-array',
  plate: 116,
  title: 'Find Minimum In Rotated Sorted Array',
  pattern: 'Binary Search — 回転配列の最小値',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '回転した昇順配列では、mid と hi の大小で「折れ目（最小値）」が左右どちらにあるかを判定できる。',
  tags: ['二分探索', '回転配列', '境界'],
  problem:
    'もともと昇順だった配列が、ある地点で回転されている（例: [0,1,2,4,5,6,7] → [4,5,6,7,0,1,2]）。この配列の最小値を返せ。要素は重複しないものとする。',
  inputSpec: 'カンマ区切りの整数列。例: 3,4,5,1,2',
  outputSpec: '最小値（整数）',
  constraints: [
    '1 ≤ 配列長 ≤ 14',
    '-1000 ≤ nums[i] ≤ 1000',
    '要素は重複しない',
    '配列は昇順を回転させたもの',
  ],
  applicability: [
    '昇順配列が回転しており、最小値の位置（折れ目）だけを知りたい',
    'mid と端の比較で、最小値がどちら側にあるか単調に判定できる',
    '全探索 O(n) を O(log n) にしたい',
  ],
  counterexamples: [
    '重複要素があると nums[mid] == nums[hi] の場合に範囲を安全に絞れず、別処理が必要',
    '回転していない普通の昇順配列でも動くが、最小値は先頭要素',
    '「特定の値を探す」問題は、回転境界を考慮した別の二分探索になる',
  ],
  insight:
    'nums[mid] > nums[hi] なら、mid は左側の大きい並びにいて最小値は右側にある。そうでなければ mid は最小値を含む左側（または最小値自身）にいる。hi を mid に寄せることで候補を壊さず半減できる。',
  pitfalls: [
    '比較相手は nums[hi]。nums[lo] と比べると回転していないケースで判定が崩れやすい',
    'nums[mid] <= nums[hi] のとき hi = mid（mid を捨てない）。mid-1 にすると最小値を落とす可能性がある',
    'ループ条件は lo < hi。lo <= hi にして更新を誤ると無限ループになりやすい',
  ],
  complexity: { time: 'O(log n)', space: 'O(1)', note: '毎回探索範囲を半分にする。' },
  bruteForce: {
    name: '線形探索',
    time: 'O(n)',
    space: 'O(1)',
    description: '先頭から最小値を探す。正しいが回転配列の単調性を使っていない。',
  },
  defaultInput: '3, 4, 5, 1, 2',
  presets: [
    { label: '基本', input: '3, 4, 5, 1, 2' },
    { label: '回転なし', input: '1, 2, 3, 4, 5' },
    { label: '2要素', input: '2, 1' },
  ],
  code: { ts: codeTs, python: codePython, go: codeGo },
  run,
  cases: [
    { label: '基本', input: '3, 4, 5, 1, 2', expect: '1' },
    { label: '回転なし', input: '1, 2, 3, 4, 5', expect: '1' },
    { label: '2要素', input: '2, 1', expect: '1' },
    { label: '1要素', input: '7', expect: '7' },
  ],
  related: ['search-rotated', 'binary-search-bound'],
};

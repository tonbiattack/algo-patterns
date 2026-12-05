import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface SearchRotatedInput {
  nums: number[];
  target: number;
}

function parse(raw: string): SearchRotatedInput {
  const [listPart, targetPart] = raw.split('|');
  if (targetPart === undefined) {
    throw new InputError('入力は「回転した配列 | 目標値」の形式です（例: 4, 5, 6, 7, 0, 1, 2 | 0）。');
  }
  const nums = parseNumberList(listPart, { min: 1, max: 14, name: '配列' });
  const target = parseInteger(targetPart, { name: '目標値' });
  return { nums, target };
}

function run(raw: string): Trace {
  const { nums, target } = parse(raw);
  const t = new TraceBuilder();
  let lo = 0;
  let hi = nums.length - 1;

  const frameState = (mid: number | null, found: number | null = null, sortedSide: string | null = null) => ({
    arrays: [
      arr(nums, {
        label: '回転した配列 nums',
        ranges: lo <= hi ? [range(lo, hi, '探索範囲 [lo, hi]', 'compare')] : [],
        pointers: [
          ...(lo <= hi ? [ptr(lo, 'lo', 'compare'), ptr(hi, 'hi', 'compare')] : []),
          ...(mid === null ? [] : [ptr(mid, 'mid', 'active')]),
        ],
        marks: [
          ...(lo > hi
            ? nums.map((_, index) => ({ index, tone: 'muted' as const }))
            : nums.map((_, index) =>
                index < lo || index > hi ? { index, tone: 'muted' as const } : { index, tone: 'compare' as const },
              )),
          ...(found === null ? [] : [{ index: found, tone: 'done' as const }]),
        ],
      }),
    ],
    table: table([[lo, hi, mid === null ? '—' : mid, sortedSide ?? '—']], {
      label: '探索の状態',
      colLabels: ['lo', 'hi', 'mid', '整列側'],
      cellWidth: 90,
    }),
  });

  t.push(
    2,
    'lo = 0、hi = 配列の末尾から開始する。探索範囲内には必ず片側が整列している性質を使う。',
    frameState(null),
    { vars: vars(['lo', lo], ['hi', hi], ['target', target]) },
  );

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    t.push(
      5,
      `mid = ⌊(${lo} + ${hi}) / 2⌋ = ${mid}。nums[${mid}] = ${nums[mid]} を確認する。`,
      frameState(mid),
      { vars: vars(['lo', lo], ['hi', hi], ['mid', mid], ['nums[mid]', nums[mid]]) },
    );

    if (nums[mid] === target) {
      t.push(
        6,
        `nums[${mid}] = ${target}。目標値が見つかったので添字 ${mid} を返す。`,
        frameState(mid, mid, '一致'),
        { vars: vars(['lo', lo], ['hi', hi], ['mid', mid], ['答え', mid, 'done']) },
      );
      return t.done(String(mid));
    }

    const leftSorted = nums[lo] <= nums[mid];
    if (leftSorted) {
      t.push(
        7,
        `左側 [${lo}..${mid}] は nums[${lo}]=${nums[lo]} ≤ nums[${mid}]=${nums[mid]} なので整列している。`,
        frameState(mid, null, '左側が整列'),
        { vars: vars(['lo', lo], ['mid', mid], ['左端', nums[lo]], ['中間', nums[mid]], ['整列側', '左側', 'compare']) },
      );
      if (nums[lo] <= target && target < nums[mid]) {
        t.push(
          9,
          `target=${target} は左側の整列区間 [${nums[lo]}, ${nums[mid]}) に含まれるため、右半分を捨てて hi = ${mid - 1} にする。`,
          frameState(mid, null, '左側が整列'),
          { vars: vars(['target', target], ['範囲', `${nums[lo]} ≤ target < ${nums[mid]}`, 'compare'], ['hi', mid - 1, 'warn']) },
        );
        hi = mid - 1;
      } else {
        t.push(
          11,
          `target=${target} は左側の整列区間に含まれないため、左半分を捨てて lo = ${mid + 1} にする。`,
          frameState(mid, null, '左側が整列'),
          { vars: vars(['target', target], ['範囲外', `${nums[lo]}..${nums[mid]}`, 'warn'], ['lo', mid + 1, 'warn']) },
        );
        lo = mid + 1;
      }
    } else {
      t.push(
        14,
        `左側は乱れているため右側 [${mid}..${hi}] は nums[${mid}]=${nums[mid]} ≤ nums[${hi}]=${nums[hi]} で整列している。`,
        frameState(mid, null, '右側が整列'),
        { vars: vars(['mid', mid], ['hi', hi], ['中間', nums[mid]], ['右端', nums[hi]], ['整列側', '右側', 'compare']) },
      );
      if (nums[mid] < target && target <= nums[hi]) {
        t.push(
          15,
          `target=${target} は右側の整列区間 (${nums[mid]}, ${nums[hi]}] に含まれるため、左半分を捨てて lo = ${mid + 1} にする。`,
          frameState(mid, null, '右側が整列'),
          { vars: vars(['target', target], ['範囲', `${nums[mid]} < target ≤ ${nums[hi]}`, 'compare'], ['lo', mid + 1, 'warn']) },
        );
        lo = mid + 1;
      } else {
        t.push(
          17,
          `target=${target} は右側の整列区間に含まれないため、右半分を捨てて hi = ${mid - 1} にする。`,
          frameState(mid, null, '右側が整列'),
          { vars: vars(['target', target], ['範囲外', `${nums[mid]}..${nums[hi]}`, 'warn'], ['hi', mid - 1, 'warn']) },
        );
        hi = mid - 1;
      }
    }

    t.push(
      20,
      lo <= hi
        ? `探索範囲を [${lo}, ${hi}] に更新した。`
        : `lo = ${lo}、hi = ${hi} となり探索範囲が空になった。`,
      {
        arrays: [
          arr(nums, {
            label: '回転した配列 nums',
            ranges: lo <= hi ? [range(lo, hi, '探索範囲 [lo, hi]', 'compare')] : [],
            pointers: lo <= hi ? [ptr(lo, 'lo', 'compare'), ptr(hi, 'hi', 'compare')] : [],
            marks: nums.map((_, index) =>
              index < lo || index > hi ? { index, tone: 'muted' as const } : { index, tone: 'compare' as const },
            ),
          }),
        ],
      },
      { vars: vars(['lo', lo], ['hi', hi]) },
    );
  }

  t.push(
    21,
    `探索範囲が空になったため、目標値 ${target} は配列に存在しない。`,
    {
      arrays: [
        arr(nums, {
          label: '回転した配列 nums',
          marks: nums.map((_, index) => ({ index, tone: 'muted' as const })),
        }),
      ],
    },
    { vars: vars(['答え', '-1', 'warn']) },
  );
  return t.done('-1');
}

export const searchRotated: Lesson = {
  id: 'search-rotated',
  plate: 10,
  title: '回転した配列の探索',
  pattern: 'Binary Search（変形）',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '回転していても片側は常に整列している。どちら側が整列しているかを見分け、候補を半分に絞る。',
  tags: ['Binary Search', '回転配列', '探索範囲'],
  problem:
    '昇順に並んだ配列がある地点で回転させられ、たとえば [0,1,2,4,5,6,7] が [4,5,6,7,0,1,2] のようになった。重複はない。目標値があれば添字を、無ければ -1 を返したい。',
  inputSpec: 'カンマ区切りの整数列と、区切り「|」の後に目標値を書く。例: 4, 5, 6, 7, 0, 1, 2 | 0',
  outputSpec: '目標値の添字（0 始まり）。存在しなければ -1。',
  constraints: ['1 ≤ nums.length ≤ 10^4', '−10^4 ≤ nums[i], target ≤ 10^4', '回転前は昇順で重複なし（想定）'],
  applicability: [
    '配列が回転されていても、常に片側の半区間は整列している。',
    'mid の値と端の値を比べることで「整列している側」を判定できる。',
    '探索を毎回半分に減らしたい。',
  ],
  counterexamples: [
    '重複が多い場合、nums[lo] == nums[mid] == nums[hi] だとどちら側が整列か判定できず工夫が要る。',
    '配列が回転していない単純な昇順なら通常の二分探索で十分。',
  ],
  insight:
    'lo..mid が nums[lo] <= nums[mid] なら左側は整列している。target がその範囲に入れば右側を捨て、入らなければ左側を捨てる。逆に左側が乱れていれば右側が整列しているので同様に判定する。毎回どちらか一方の半分を確実に除外できる。',
  pitfalls: [
    '境界は lo <= hi（両端を含む）で統一する。target の範囲判定で「< mid」や「<= hi」を間違えると取りこぼす。',
    '回転点の扱いで nums[lo] <= nums[mid] の等号の意味を誤らない（同じ値のときは左側にある扱いになる）。',
    '見つからないときは -1 を返す。挿入位置ではない。',
  ],
  complexity: { time: 'O(log n)', space: 'O(1)', note: '重複が無い場合は毎回探索範囲が半分になる。' },
  bruteForce: {
    name: '先頭から線形探索',
    time: 'O(n)',
    space: 'O(1)',
    description: '先頭から順に比較する。回転の性質を使わないため配列が大きいと遅い。',
  },
  defaultInput: '4, 5, 6, 7, 0, 1, 2 | 0',
  presets: [
    { label: '基本（存在）', input: '4, 5, 6, 7, 0, 1, 2 | 0' },
    { label: '存在しない', input: '4, 5, 6, 7, 0, 1, 2 | 3' },
    { label: '要素1個', input: '1 | 1' },
    { label: '回転例', input: '3, 4, 5, 6, 1, 2 | 6' },
  ],
  code: {
    ts: `function search(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) {
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    } else {
      if (nums[mid] < target && target <= nums[hi]) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
  }
  return -1;
}`,
    python: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
    go: `func search(nums []int, target int) int {
	lo, hi := 0, len(nums)-1
	for lo <= hi {
		mid := (lo + hi) / 2
		if nums[mid] == target {
			return mid
		}
		if nums[lo] <= nums[mid] {
			if nums[lo] <= target && target < nums[mid] {
				hi = mid - 1
			} else {
				lo = mid + 1
			}
		} else {
			if nums[mid] < target && target <= nums[hi] {
				lo = mid + 1
			} else {
				hi = mid - 1
			}
		}
	}
	return -1
}`,
  },
  run,
  cases: [
    { label: '基本（存在）', input: '4, 5, 6, 7, 0, 1, 2 | 0', expect: '4' },
    { label: '存在しない', input: '4, 5, 6, 7, 0, 1, 2 | 3', expect: '-1' },
    { label: '要素1個（存在）', input: '1 | 1', expect: '0' },
    { label: '要素1個（不存在）', input: '1 | 0', expect: '-1' },
    { label: '回転例（存在）', input: '3, 4, 5, 6, 1, 2 | 6', expect: '3' },
  ],
  related: ['binary-search-bound', 'binary-search-answer'],
};
import type { Lesson } from '../../engine/lesson';
import { arr, ptr, range, table, TraceBuilder, vars } from '../../engine/kit';
import { parseInteger, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface BinarySearchInput {
  nums: number[];
  target: number;
}

function parse(raw: string): BinarySearchInput {
  const [listPart, targetPart] = raw.split('|');
  if (targetPart === undefined) {
    throw new Error('入力は「ソート済み配列 | 目標値」の形式です（例: 1, 3, 5, 7, 9 | 6）。');
  }
  return {
    nums: parseNumberList(listPart, { min: 1, max: 14, name: '配列' }).slice().sort((a, b) => a - b),
    target: parseInteger(targetPart, { name: '目標値' }),
  };
}

function run(raw: string): Trace {
  const input = parse(raw);
  const { nums, target } = input;
  const t = new TraceBuilder();
  let lo = 0;
  let hi = nums.length - 1;

  const frame = (mid: number | null, found: number | null = null) => ({
    arrays: [
      arr(nums, {
        label: 'ソート済み nums',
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
    table: table([[lo, hi, mid === null ? '—' : mid]], { label: '探索の状態', colLabels: ['lo', 'hi', 'mid'], cellWidth: 64 }),
  });

  t.push(
    3,
    `lo = 0、hi = ${nums.length - 1} から始める。範囲 [lo, hi] は「答えがまだ残っている可能性がある区間」。`,
    frame(null),
    { vars: vars(['lo', lo], ['hi', hi]) },
  );

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    t.push(
      5,
      `mid = ⌊(${lo} + ${hi}) / 2⌋ = ${mid}。中央の値 nums[${mid}] = ${nums[mid]} を見る。`,
      frame(mid),
      { vars: vars(['lo', lo], ['hi', hi], ['mid', mid]) },
    );

    if (nums[mid] === target) {
      t.push(
        8,
        `nums[${mid}] = ${target}。目標値と一致したので、答えの位置は ${mid}。`,
        frame(mid, mid),
        { vars: vars(['lo', lo], ['hi', hi], ['mid', mid], ['答え', mid, 'done']) },
      );
      return t.done(String(mid));
    }

    if (nums[mid] < target) {
      t.push(
        10,
        `nums[${mid}] = ${nums[mid]} は ${target} より小さい。mid 以下はすべて目標値より小さいので、範囲を右半分 [${mid + 1}, ${hi}] に狭める。`,
        frame(mid),
        { vars: vars(['lo', lo], ['hi', hi], ['mid', mid], ['比較', `${nums[mid]} < ${target}`, 'warn']) },
      );
      lo = mid + 1;
    } else {
      t.push(
        12,
        `nums[${mid}] = ${nums[mid]} は ${target} より大きい。mid 以上はすべて目標値より大きいので、範囲を左半分 [${lo}, ${mid - 1}] に狭める。`,
        frame(mid),
        { vars: vars(['lo', lo], ['hi', hi], ['mid', mid], ['比較', `${nums[mid]} > ${target}`, 'warn']) },
      );
      hi = mid - 1;
    }

    t.push(
      15,
      lo <= hi
        ? `新しい探索範囲は [${lo}, ${hi}]。候補は ${hi - lo + 1} 個に減った。`
        : `lo = ${lo}、hi = ${hi} となり、lo > hi。候補は空になった。`,
      { arrays: [arr(nums, {
        label: 'ソート済み nums',
        ranges: lo <= hi ? [range(lo, hi, '探索範囲 [lo, hi]', 'compare')] : [],
        pointers: lo <= hi ? [ptr(lo, 'lo', 'compare'), ptr(hi, 'hi', 'compare')] : [],
        marks: nums.map((_, index) =>
          index < lo || index > hi ? { index, tone: 'muted' as const } : { index, tone: 'compare' as const },
        ),
      })] },
      { vars: vars(['lo', lo], ['hi', hi]) },
    );
  }

  t.push(
    17,
    `lo = ${lo} > hi = ${hi}。探索範囲が空になったので、目標値は配列に存在しない。`,
    {
      arrays: [arr(nums, {
        label: 'ソート済み nums',
        marks: nums.map((_, index) => ({ index, tone: 'muted' as const })),
      })],
    },
    { vars: vars(['答え', '-1', 'warn']) },
  );
  return t.done('-1');
}

export const binarySearchBound: Lesson = {
  id: 'binary-search-bound',
  plate: 9,
  title: 'ソート済み配列から目標値を探す',
  pattern: 'Binary Search — 範囲の半減',
  category: 'search-stack',
  difficulty: 'basic',
  summary: '中央と比較して候補を半分に捨てる。境界の持ち方だけで探索範囲を正確に保つ。',
  tags: ['Binary Search', 'ソート', '探索範囲', '境界'],
  problem:
    '背表紙に番号が振られた本棚が、番号の小さい順に並んでいる。目的の番号の本があるかどうかを、端から順に確かめずに判定したい。\n\n昇順にソートされた整数列 nums と目標値 target が与えられたとき、target が存在すればその添字を、存在しなければ −1 を返せ。',
  inputSpec: 'カンマ区切りの整数列と、区切り「|」の後に目標値を書く。入力は自動で昇順に並べ替える。例: 1, 3, 5, 7, 9 | 6',
  outputSpec: 'target の添字（0 始まり）。存在しなければ −1。',
  constraints: ['1 ≤ nums.length ≤ 10,000', '−10,000 ≤ nums[i], target ≤ 10,000', 'nums は昇順（重複可）'],
  applicability: [
    '探索対象がソート済み、または単調な性質を持つ。',
    '「中央を見て、候補の半分を確実に捨てられる」という判定ができる。',
    '要素数が大きく、線形探索の O(n) では足りない。',
  ],
  counterexamples: [
    '配列がソートされていない → 中央比較で半分を捨てる根拠が無い。まずソートするか線形探索にする。',
    '重複があり「最初の位置」が必要 → 一致で止めず、左側を探索し続ける lower_bound の形にする。',
    '判定に単調性が無い（例: 大小が交互に現れる）→ 二分探索は使えない。',
  ],
  insight:
    '昇順に並んでいるなら、nums[mid] < target のとき mid より左側はすべて target より小さい。したがって左半分には答えが無いと断定できる。1 回の比較で候補がおよそ半分になるため、n 個の候補は ⌈log₂ n⌉ 回で 1 個以下になる。',
  pitfalls: [
    '`hi` を「含む」か「含まない」かで、更新式とループ条件が変わる。この実装は両端を含むので `lo <= hi`、更新は `mid ± 1`。',
    '`mid = (lo + hi) / 2` を整数にしないと添字にならない。',
    '見つからないときに `lo` を返すと「挿入位置」になる。存在判定と挿入位置は別の問いなので、返す値を混同しない。',
  ],
  complexity: { time: 'O(log n)', space: 'O(1)', note: '反復ごとに探索範囲がおよそ半分になる。' },
  bruteForce: {
    name: '先頭から線形探索',
    time: 'O(n)',
    space: 'O(1)',
    description: '先頭から順に比較する。ソートされている情報を使っていないため、n = 10,000 では最悪 10,000 回の比較になる。',
  },
  defaultInput: '1, 3, 5, 7, 9, 11 | 6',
  presets: [
    { label: '基本（無い）', input: '1, 3, 5, 7, 9, 11 | 6' },
    { label: '先頭', input: '1, 3, 5, 7, 9 | 1' },
    { label: '末尾', input: '1, 3, 5, 7, 9 | 9' },
    { label: '要素 1 個', input: '42 | 42' },
  ],
  code: {
    ts: `function binarySearch(nums: number[], target: number): number {
  let lo = 0;
  let hi = nums.length - 1;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);

    if (nums[mid] === target) {
      return mid;
    } else if (nums[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return -1;
}`,
    python: `def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1

    while lo <= hi:
        mid = (lo + hi) // 2

        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1

    return -1`,
    go: `func binarySearch(nums []int, target int) int {
	lo, hi := 0, len(nums)-1

	for lo <= hi {
		mid := (lo + hi) / 2

		if nums[mid] == target {
			return mid
		} else if nums[mid] < target {
			lo = mid + 1
		} else {
			hi = mid - 1
		}
	}

	return -1
}`,
  },
  run,
  cases: [
    { label: '見つからない', input: '1, 3, 5, 7, 9, 11 | 6', expect: '-1' },
    { label: '先頭', input: '1, 3, 5, 7, 9 | 1', expect: '0' },
    { label: '末尾', input: '1, 3, 5, 7, 9 | 9', expect: '4' },
    { label: '要素 1 個', input: '42 | 42', expect: '0' },
    { label: '要素 1 個（無い）', input: '42 | 7', expect: '-1' },
  ],
  related: ['search-rotated', 'binary-search-answer'],
};

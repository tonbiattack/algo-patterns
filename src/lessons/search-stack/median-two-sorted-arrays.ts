import type { Lesson } from '../../engine/lesson';
import { arr, ptr, table, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface MedianInput {
  a: number[];
  b: number[];
}

function parse(raw: string): MedianInput {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    throw new InputError('入力は「配列A | 配列B」の形式です（例: 1, 3 | 2）。');
  }
  const a = parseNumberList(parts[0], { min: 0, max: 10, name: '配列A' }).slice().sort((x, y) => x - y);
  const b = parseNumberList(parts[1], { min: 1, max: 10, name: '配列B' }).slice().sort((x, y) => x - y);
  if (a.length + b.length === 0) {
    throw new InputError('少なくとも 1 つの要素が必要です。');
  }
  return { a, b };
}

function fmt(v: number): string {
  return v === Number.NEGATIVE_INFINITY ? '-∞' : v === Number.POSITIVE_INFINITY ? '+∞' : String(v);
}

function run(raw: string): Trace {
  let { a, b } = parse(raw);
  // binary search on smaller array
  let swapped = false;
  if (a.length > b.length) {
    [a, b] = [b, a];
    swapped = true;
  }
  const t = new TraceBuilder();
  const m = a.length;
  const n = b.length;
  const totalLeft = Math.floor((m + n + 1) / 2);
  let lo = 0;
  let hi = m;

  const frameState = (i: number | null, j: number | null, noteVals?: { maxLeftA: number; minRightA: number; maxLeftB: number; minRightB: number }) => {
    const aMarks = a.map((_, idx) => {
      if (i === null) return { index: idx, tone: 'muted' as const };
      return { index: idx, tone: (idx < i ? 'done' : 'compare') as 'done' | 'compare' };
    });
    const bMarks = b.map((_, idx) => {
      if (j === null) return { index: idx, tone: 'muted' as const };
      return { index: idx, tone: (idx < j ? 'done' : 'compare') as 'done' | 'compare' };
    });
    const aPtrs = i === null ? [] : [ptr(Math.min(i, m - 1), i >= m ? 'i=end' : `i=${i}`, 'active')];
    const bPtrs = j === null ? [] : [ptr(Math.min(j, n - 1), j >= n ? 'j=end' : `j=${j}`, 'active')];
    return {
      arrays: [
        arr(a, { label: swapped ? '配列B(短い方)' : '配列A(短い方)', pointers: aPtrs, marks: aMarks }),
        arr(b, { label: swapped ? '配列A' : '配列B', pointers: bPtrs, marks: bMarks }),
      ],
      table: table(
        [[
          lo,
          hi,
          i === null ? '—' : i,
          j === null ? '—' : j,
          noteVals ? fmt(noteVals.maxLeftA) : '—',
          noteVals ? fmt(noteVals.minRightA) : '—',
          noteVals ? fmt(noteVals.maxLeftB) : '—',
          noteVals ? fmt(noteVals.minRightB) : '—',
        ]],
        {
          label: '分割の状態',
          colLabels: ['lo', 'hi', 'i', 'j', 'maxL(A)', 'minR(A)', 'maxL(B)', 'minR(B)'],
          cellWidth: 62,
        },
      ),
    };
  };

  t.push(
    6,
    `短い方の配列（長さ ${m}）を A、もう一方（長さ ${n}）を B とする。A の分割位置 i を二分探索する。`,
    frameState(null, null),
    { vars: vars(['|A|', m], ['|B|', n], ['totalLeft', totalLeft]) },
  );

  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2);
    const j = totalLeft - i;
    const maxLeftA = i === 0 ? Number.NEGATIVE_INFINITY : a[i - 1];
    const minRightA = i === m ? Number.POSITIVE_INFINITY : a[i];
    const maxLeftB = j === 0 ? Number.NEGATIVE_INFINITY : b[j - 1];
    const minRightB = j === n ? Number.POSITIVE_INFINITY : b[j];
    const vals = { maxLeftA, minRightA, maxLeftB, minRightB };

    t.push(
      10,
      `i=${i}, j=totalLeft-i=${j} で分割。左側は A[0..${i - 1}] と B[0..${j - 1}]。`,
      frameState(i, j, vals),
      { vars: vars(['i', i, 'active'], ['j', j, 'active'], ['lo', lo], ['hi', hi]) },
    );

    if (maxLeftA <= minRightB && maxLeftB <= minRightA) {
      let median: number;
      let out: string;
      if ((m + n) % 2 === 1) {
        median = Math.max(maxLeftA, maxLeftB);
        out = String(median);
        t.push(
          18,
          `条件 maxL(A) <= minR(B) かつ maxL(B) <= minR(A) を満たす。奇数個なので中央値は max(maxL(A),maxL(B))=${out}。`,
          frameState(i, j, vals),
          { vars: vars(['maxL(A)', fmt(maxLeftA)], ['maxL(B)', fmt(maxLeftB)], ['中央値', out, 'done']) },
        );
      } else {
        const leftMax = Math.max(maxLeftA, maxLeftB);
        const rightMin = Math.min(minRightA, minRightB);
        median = (leftMax + rightMin) / 2;
        out = Number.isInteger(median) ? String(median) : String(median);
        t.push(
          18,
          `条件を満たす。偶数個なので中央値は (max(maxL(A),maxL(B)) + min(minR(A),minR(B))) / 2 = (${leftMax}+${rightMin})/2 = ${out}。`,
          frameState(i, j, vals),
          { vars: vars(['leftMax', leftMax], ['rightMin', rightMin], ['中央値', out, 'done']) },
        );
      }
      return t.done(out);
    }

    if (maxLeftA > minRightB) {
      t.push(
        21,
        `maxL(A)=${fmt(maxLeftA)} > minR(B)=${fmt(minRightB)}。A の左側が大きすぎるので i を左へ（hi=${i - 1}）。`,
        frameState(i, j, vals),
        { vars: vars(['maxL(A)', fmt(maxLeftA), 'warn'], ['minR(B)', fmt(minRightB)], ['hi', i - 1]) },
      );
      hi = i - 1;
    } else {
      t.push(
        23,
        `maxL(B)=${fmt(maxLeftB)} > minR(A)=${fmt(minRightA)}。A の左側が小さすぎるので i を右へ（lo=${i + 1}）。`,
        frameState(i, j, vals),
        { vars: vars(['maxL(B)', fmt(maxLeftB), 'warn'], ['minR(A)', fmt(minRightA)], ['lo', i + 1]) },
      );
      lo = i + 1;
    }
  }

  t.push(26, '分割が見つからなかった（入力不正）。', frameState(null, null), { vars: vars(['エラー', 'not found', 'warn']) });
  return t.done('error');
}

export const medianTwoSortedArrays: Lesson = {
  id: 'median-of-two-sorted-arrays',
  plate: 118,
  title: '2つのソート済み配列の中央値',
  pattern: '二分探索 — 分割位置',
  category: 'search-stack',
  difficulty: 'advanced',
  summary: '短い配列の分割位置 i を二分探索し、左側最大 <= 右側最小となる境界を見つけて中央値を求める。',
  tags: ['Binary Search', '配列', '分割', '中央値'],
  problem:
    '2つのソート済み配列 A, B が与えられる。2つを合わせた全体の中央値を返せ。全体を実際にマージせず、O(log(min(m,n))) で求めたい。\n\n短い方の配列に対して「左側にいくつ取るか（分割位置 i）」を二分探索する。',
  inputSpec: '「配列A | 配列B」の形式。各配列はカンマ区切りの整数（自動で昇順ソート）。例: 1, 3 | 2',
  outputSpec: '中央値（整数なら整数、そうでなければ小数）。例: 2',
  constraints: ['0 ≤ m, n ≤ 10', 'm + n >= 1', '要素は整数'],
  applicability: [
    '2つのソート済み列を統合したときの中央値・k 番目を求めたい。',
    'マージ O(m+n) ではなく O(log(min(m,n))) が必要。',
    '分割位置に関する条件に単調性がある（左を増やすと左側最大は増える）。',
  ],
  counterexamples: [
    '配列がソートされていない → まずソートが必要（この実装は入力をソートする）。',
    '中央値ではなく k 番目一般なら、同じ分割アイデアを k 向けに調整する。',
  ],
  insight:
    '短い配列 A の分割位置 i を決めると、全体の左側に入るべき個数から B の分割位置 j = totalLeft - i が自動で決まる。正しい分割は maxLeftA <= minRightB かつ maxLeftB <= minRightA。maxLeftA が大きすぎれば i を減らし、maxLeftB が大きすぎれば i を増やす。これが単調なので二分探索できる。',
  pitfalls: [
    '必ず短い方の配列を二分探索する。長い方だと j が範囲外になりやすい。',
    '端（i==0, i==m, j==0, j==n）では存在しない側を -∞ / +∞ として扱う。',
    '偶数個のときは左側最大と右側最小の平均。整数同士でも 2.5 のような小数になりうる。',
    'lo/hi の更新は i+1 / i-1（mid を再度含めない）。',
  ],
  complexity: { time: 'O(log(min(m,n)))', space: 'O(1)', note: '短い方の配列にだけ二分探索する。' },
  bruteForce: {
    name: 'マージして中央を取る',
    time: 'O(m+n)',
    space: 'O(m+n)',
    description: '2配列をマージして真ん中の要素を返す。簡単だが線形時間・線形メモリが必要。',
  },
  defaultInput: '1, 3 | 2',
  presets: [
    { label: '基本（奇数）', input: '1, 3 | 2' },
    { label: '偶数個', input: '1, 2 | 3, 4' },
    { label: '非対称', input: '1, 3, 8, 9, 15 | 7, 11, 18, 19, 21, 25' },
  ],
  code: {
    ts: `function findMedianSortedArrays(nums1: number[], nums2: number[]): number {
  let a = nums1, b = nums2;
  if (a.length > b.length) [a, b] = [b, a];
  const m = a.length, n = b.length;
  const totalLeft = Math.floor((m + n + 1) / 2);
  let lo = 0, hi = m;

  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2);
    const j = totalLeft - i;
    const maxLeftA = i === 0 ? -Infinity : a[i - 1];
    const minRightA = i === m ? Infinity : a[i];
    const maxLeftB = j === 0 ? -Infinity : b[j - 1];
    const minRightB = j === n ? Infinity : b[j];

    if (maxLeftA <= minRightB && maxLeftB <= minRightA) {
      if ((m + n) % 2 === 1) return Math.max(maxLeftA, maxLeftB);
      return (Math.max(maxLeftA, maxLeftB) + Math.min(minRightA, minRightB)) / 2;
    } else if (maxLeftA > minRightB) {
      hi = i - 1;
    } else {
      lo = i + 1;
    }
  }
  throw new Error('not found');
}`,
    python: `def find_median_sorted_arrays(nums1, nums2):
    a, b = nums1, nums2
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    total_left = (m + n + 1) // 2
    lo, hi = 0, m

    while lo <= hi:
        i = (lo + hi) // 2
        j = total_left - i
        max_left_a = float('-inf') if i == 0 else a[i - 1]
        min_right_a = float('inf') if i == m else a[i]
        max_left_b = float('-inf') if j == 0 else b[j - 1]
        min_right_b = float('inf') if j == n else b[j]

        if max_left_a <= min_right_b and max_left_b <= min_right_a:
            if (m + n) % 2 == 1:
                return max(max_left_a, max_left_b)
            return (max(max_left_a, max_left_b) + min(min_right_a, min_right_b)) / 2
        elif max_left_a > min_right_b:
            hi = i - 1
        else:
            lo = i + 1
    raise ValueError('not found')`,
    go: `func findMedianSortedArrays(nums1 []int, nums2 []int) float64 {
	a, b := nums1, nums2
	if len(a) > len(b) {
		a, b = b, a
	}
	m, n := len(a), len(b)
	totalLeft := (m + n + 1) / 2
	lo, hi := 0, m
	for lo <= hi {
		i := (lo + hi) / 2
		j := totalLeft - i
		maxLeftA := math.Inf(-1)
		if i > 0 { maxLeftA = float64(a[i-1]) }
		minRightA := math.Inf(1)
		if i < m { minRightA = float64(a[i]) }
		maxLeftB := math.Inf(-1)
		if j > 0 { maxLeftB = float64(b[j-1]) }
		minRightB := math.Inf(1)
		if j < n { minRightB = float64(b[j]) }
		if maxLeftA <= minRightB && maxLeftB <= minRightA {
			if (m+n)%2 == 1 { return math.Max(maxLeftA, maxLeftB) }
			return (math.Max(maxLeftA, maxLeftB) + math.Min(minRightA, minRightB)) / 2
		} else if maxLeftA > minRightB {
			hi = i - 1
		} else {
			lo = i + 1
		}
	}
	return 0
}`,
  },
  run,
  cases: [
    { label: '基本（奇数）', input: '1, 3 | 2', expect: '2' },
    { label: '偶数個', input: '1, 2 | 3, 4', expect: '2.5' },
    { label: '非対称', input: '1, 3, 8, 9, 15 | 7, 11, 18, 19, 21, 25', expect: '11' },
    { label: '片方が1要素', input: '2 | 1, 3, 4', expect: '2.5' },
  ],
  related: ['binary-search-bound', 'binary-search-answer'],
};

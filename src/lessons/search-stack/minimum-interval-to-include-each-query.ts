import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals, parseNumberList } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Interval {
  start: number;
  end: number;
}

function parse(raw: string): { intervals: Interval[]; queries: number[] } {
  const parts = raw
    .split(/\r?\n|;/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length !== 2) {
    throw new InputError('1行目に区間リスト、2行目にクエリ列を入力してください（例: 1-4, 2-4, 3-6, 4-4 改行 2,3,4,5）。');
  }
  const intervals = parseIntervals(parts[0]);
  if (intervals.length === 0) throw new InputError('区間を1つ以上入力してください。');
  if (intervals.length > 8) throw new InputError('区間は 8 個までにしてください（可視化のため）。');
  const queries = parseNumberList(parts[1], { name: 'クエリ列', min: 1, max: 8 });
  for (const it of intervals) {
    if (it.start < 0 || it.end > 50) throw new InputError('区間の値は 0〜50 の範囲にしてください。');
  }
  for (const q of queries) {
    if (q < 0 || q > 50) throw new InputError('クエリは 0〜50 の範囲にしてください。');
  }
  return { intervals, queries };
}

function formatAns(ans: number[]): string {
  return ans.join(' ');
}

function intervalSize(it: Interval): number {
  return it.end - it.start + 1;
}

function run(raw: string): Trace {
  const { intervals: inputIntervals, queries } = parse(raw);
  const builder = new TraceBuilder();

  const sortedIntervals = inputIntervals
    .slice()
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const sortedQueries = queries
    .map((q, idx) => ({ q, idx }))
    .sort((a, b) => a.q - b.q);

  builder.push(3, '区間を開始位置でソートし、クエリも小さい順に処理する。', {
    arrays: [
      arr(sortedIntervals.map((it) => `${it.start}-${it.end}`), { label: '区間（開始順）' }),
      arr(sortedQueries.map((x) => x.q), { label: 'クエリ（昇順）' }),
    ],
  }, { vars: vars(['区間数', sortedIntervals.length], ['クエリ数', sortedQueries.length]) });

  const ans = new Array<number>(queries.length).fill(-1);
  // active intervals: those with start <= q, kept as [size, end]
  const active: { size: number; end: number; label: string }[] = [];
  let i = 0;

  for (let qi = 0; qi < sortedQueries.length; qi++) {
    const { q, idx } = sortedQueries[qi];

    builder.push(9, `クエリ q=${q} を処理する。開始が q 以下の区間を候補に入れる。`, {
      arrays: [
        arr(sortedQueries.map((x) => x.q), {
          label: 'クエリ（昇順）',
          marks: [{ index: qi, tone: 'active' as const }],
        }),
        arr(active.map((a) => `${a.size}@${a.end}`), { label: '候補 [サイズ@end]' }),
      ],
    }, { vars: vars(['q', q, 'active'], ['候補数', active.length]) });

    while (i < sortedIntervals.length && sortedIntervals[i].start <= q) {
      const it = sortedIntervals[i];
      const size = intervalSize(it);
      active.push({ size, end: it.end, label: `${it.start}-${it.end}` });
      active.sort((a, b) => a.size - b.size || a.end - b.end);
      builder.push(11, `区間 [${it.start},${it.end}]（サイズ ${size}）を候補に追加する。`, {
        arrays: [
          arr(sortedIntervals.map((x) => `${x.start}-${x.end}`), {
            label: '区間（開始順）',
            marks: [{ index: i, tone: 'done' as const }],
          }),
          arr(active.map((a) => `${a.size}@${a.end}`), { label: '候補 [サイズ@end]' }),
        ],
      }, { vars: vars(['追加', `[${it.start},${it.end}]`], ['size', size, 'active']) });
      i++;
    }

    while (active.length > 0 && active[0].end < q) {
      const removed = active.shift() as { size: number; end: number; label: string };
      builder.push(16, `候補 [${removed.label}] は end=${removed.end} < q=${q} なので外れる。捨てる。`, {
        arrays: [
          arr(active.map((a) => `${a.size}@${a.end}`), { label: '候補 [サイズ@end]' }),
        ],
      }, { vars: vars(['捨てる', removed.label, 'warn'], ['end', removed.end], ['q', q]) });
    }

    if (active.length > 0) {
      ans[idx] = active[0].size;
      builder.push(20, `残った候補のうち最小サイズは ${active[0].size}（区間 [${active[0].label}]）。q=${q} の答えは ${active[0].size}。`, {
        arrays: [
          arr(sortedQueries.map((x) => x.q), {
            label: 'クエリ（昇順）',
            marks: [{ index: qi, tone: 'done' as const }],
          }),
          arr(active.map((a) => `${a.size}@${a.end}`), {
            label: '候補 [サイズ@end]',
            marks: [{ index: 0, tone: 'done' as const }],
          }),
        ],
      }, { vars: vars(['q', q], ['答え', active[0].size, 'done']) });
    } else {
      ans[idx] = -1;
      builder.push(20, `q=${q} を含む区間が残っていない。答えは -1。`, {
        arrays: [
          arr(sortedQueries.map((x) => x.q), {
            label: 'クエリ（昇順）',
            marks: [{ index: qi, tone: 'warn' as const }],
          }),
          arr([], { label: '候補 [サイズ@end]' }),
        ],
      }, { vars: vars(['q', q], ['答え', -1, 'warn']) });
    }
  }

  const out = formatAns(ans);
  builder.push(20, `全クエリ処理完了。答えは ${out}。`, {
    arrays: [
      arr(queries, { label: '元のクエリ順' }),
      arr(ans, { label: '答え（元の順）', marks: ans.map((_, k) => ({ index: k, tone: 'done' as const })) }),
    ],
  }, { vars: vars(['出力', out, 'done']) });

  return builder.done(out);
}

export const minimumIntervalToIncludeEachQuery: Lesson = {
  id: 'minimum-interval-to-include-each-query',
  plate: 167,
  title: 'Minimum Interval to Include Each Query',
  pattern: 'ソート＋最小ヒープ（候補管理）',
  category: 'search-stack',
  difficulty: 'advanced',
  summary: 'クエリを昇順に処理し、開始済み区間を候補に入れつつ期限切れを捨て、最小サイズの区間を選ぶ。',
  tags: ['区間', 'ヒープ', 'ソート', 'オフラインクエリ'],
  problem:
    '区間の配列 intervals（各要素は [left, right]）とクエリ配列 queries が与えられる。各クエリ q について、q を含む区間（left <= q <= right）のうちサイズ（right - left + 1）が最小のもののサイズを答えよ。該当する区間がなければ -1 とする。\n\n入力は 2 行: 1 行目が区間リスト、2 行目がクエリ列。出力は元のクエリ順でスペース区切り。',
  inputSpec: '1行目: 区間リスト（例: 1-4, 2-4, 3-6, 4-4）。2行目: クエリ列（例: 2, 3, 4, 5）。',
  outputSpec: '各クエリに対する最小区間サイズを、元のクエリ順でスペース区切りで返す。無ければ -1（例: 3 3 1 4）。',
  constraints: ['1 <= intervals.length <= 8（可視化のため）', '1 <= queries.length <= 8', '0 <= left <= right <= 50', '0 <= query <= 50'],
  applicability: [
    'クエリを順不同に答えてよく、オフライン処理にできる。',
    '「区間が有効になる（start <= q）」と「無効になる（end < q）」を分けて管理できる。',
    '有効な候補の中から最小サイズを素早く取りたい。',
  ],
  counterexamples: [
    'クエリがオンラインで順番固定・変更不可なら、この並べ替え戦略はそのまま使えない。',
    '区間が1つも重ならない単純判定だけなら、より軽い方法で足りる。',
  ],
  insight:
    'クエリを昇順にすると、「これから有効になる区間」は start が小さい順に一度だけ追加すればよい。追加済み候補のうち end < q のものは二度と使えないので捨てる。残った候補の最小サイズが答え。候補をサイズ最小のヒープで持つと全体で効率よく処理できる。',
  pitfalls: [
    'クエリの答えをソート後の順のまま返してしまう（元の順に戻す）。',
    'end < q の期限切れ候補を捨てずに残すと、含まない区間を答えてしまう。',
    'サイズは right-left+1（両端含む）であることを忘れる。',
  ],
  complexity: { time: 'O((n + q) log n)', space: 'O(n)', note: 'n は区間数、q はクエリ数。各区間は高々1回追加・1回削除される。' },
  bruteForce: {
    name: '各クエリごとに全区間を走査',
    time: 'O(n * q)',
    space: 'O(1)',
    description: 'クエリごとに全区間を見て、含むものの最小サイズを探す。単純だがクエリが多いと遅い。',
  },
  defaultInput: '1-4, 2-4, 3-6, 4-4\n2, 3, 4, 5',
  presets: [
    { label: '基本', input: '1-4, 2-4, 3-6, 4-4\n2, 3, 4, 5' },
    { label: '含まれない', input: '2-3, 2-5, 1-8, 20-25\n2, 19, 5, 22' },
    { label: '単一', input: '1-5\n3' },
  ],
  code: {
    ts: `function minInterval(intervals: number[][], queries: number[]): number[] {
  intervals.sort((a, b) => a[0] - b[0]);
  const sortedQueries = queries.map((q, i) => [q, i] as const).sort((a, b) => a[0] - b[0]);
  const ans = new Array<number>(queries.length).fill(-1);
  // 候補: [size, end] をサイズ最小で取り出す（ここでは簡易に配列で管理）
  const active: [number, number][] = [];
  let i = 0;
  for (const [q, idx] of sortedQueries) {
    while (i < intervals.length && intervals[i][0] <= q) {
      const [l, r] = intervals[i];
      active.push([r - l + 1, r]);
      active.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      i++;
    }
    while (active.length > 0 && active[0][1] < q) {
      active.shift();
    }
    ans[idx] = active.length > 0 ? active[0][0] : -1;
  }
  return ans;
}`,
    python: `import heapq

def min_interval(intervals, queries):
    intervals.sort()
    sorted_queries = sorted((q, i) for i, q in enumerate(queries))
    ans = [-1] * len(queries)
    active = []  # (size, end)
    i = 0
    for q, idx in sorted_queries:
        while i < len(intervals) and intervals[i][0] <= q:
            l, r = intervals[i]
            heapq.heappush(active, (r - l + 1, r))
            i += 1
        while active and active[0][1] < q:
            heapq.heappop(active)
        ans[idx] = active[0][0] if active else -1
    return ans`,
    go: `func minInterval(intervals [][]int, queries []int) []int {
	sort.Slice(intervals, func(i, j int) bool { return intervals[i][0] < intervals[j][0] })
	type pair struct{ q, idx int }
	sortedQueries := make([]pair, len(queries))
	for i, q := range queries {
		sortedQueries[i] = pair{q, i}
	}
	sort.Slice(sortedQueries, func(i, j int) bool { return sortedQueries[i].q < sortedQueries[j].q })
	ans := make([]int, len(queries))
	for i := range ans {
		ans[i] = -1
	}
	active := []pair{} // q = 区間の長さ, idx = 右端
	next := 0
	for _, item := range sortedQueries {
		for next < len(intervals) && intervals[next][0] <= item.q {
			left, right := intervals[next][0], intervals[next][1]
			active = append(active, pair{right - left + 1, right})
			next++
		}
		best := -1
		kept := active[:0]
		for _, a := range active {
			if a.idx >= item.q {
				kept = append(kept, a)
				if best == -1 || a.q < best {
					best = a.q
				}
			}
		}
		active = kept
		ans[item.idx] = best
	}
	return ans
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1-4, 2-4, 3-6, 4-4\n2, 3, 4, 5', expect: '3 3 1 4' },
    { label: '含まれないあり', input: '2-3, 2-5, 1-8, 20-25\n2, 19, 5, 22', expect: '2 -1 4 6' },
    { label: '単一', input: '1-5\n3', expect: '5' },
  ],
  related: ['merge-intervals', 'insert-interval'],
};

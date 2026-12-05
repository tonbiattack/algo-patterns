import type { Lesson } from '../../engine/lesson';
import { intervals, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { start: number; end: number }[] {
  const data = parseIntervals(raw);
  if (data.length === 0) {
    throw new InputError('区間を1つ以上入力してください。例: 1-3, 2-4, 3-6, 5-7, 8-9');
  }
  return data;
}

function run(raw: string): Trace {
  const inputIntervals = parse(raw);
  const t = new TraceBuilder();
  const sorted = inputIntervals.slice().sort((a, b) => a.end - b.end || a.start - b.start);

  t.push(
    3,
    '区間を終了時刻で昇順にソートする。同じ終了時刻なら開始時刻で並べる。終了が早いものから選ぶのが貪欲法の鍵。',
    {
      intervals: intervals(
        sorted.map((it, idx) => ({ start: it.start, end: it.end, label: `I${idx}`, tone: 'compare' as const })),
        Math.max(...sorted.map((it) => it.end), 1),
        { label: '終了時刻順にソート' },
      ),
    },
    { vars: vars(['区間数', sorted.length]) },
  );

  const selected: { start: number; end: number }[] = [];
  let lastEnd = -Infinity;

  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];
    t.push(
      6,
      `I${i}=[${cur.start}, ${cur.end}] を確認する。lastEnd=${lastEnd === -Infinity ? 'なし' : lastEnd}。`,
      {
        intervals: intervals(
          [
            ...selected.map((it, idx) => ({ start: it.start, end: it.end, label: `S${idx}`, tone: 'done' as const })),
            { start: cur.start, end: cur.end, label: `cur`, tone: 'active' as const },
          ],
          Math.max(...sorted.map((it) => it.end), cur.end, 1),
          { label: '選択状況' },
        ),
      },
      { vars: vars(['i', i], ['cur', `${cur.start}-${cur.end}`], ['lastEnd', lastEnd === -Infinity ? 'なし' : lastEnd]) },
    );

    if (cur.start >= lastEnd) {
      const prevLastEnd = lastEnd;
      selected.push({ start: cur.start, end: cur.end });
      lastEnd = cur.end;
      t.push(
        9,
        `cur.start=${cur.start} ≥ lastEnd=${prevLastEnd === -Infinity ? 'なし' : prevLastEnd} なので重ならない。選択に追加し lastEnd=${lastEnd} にする。`,
        {
          intervals: intervals(
            selected.map((it, idx) => ({ start: it.start, end: it.end, label: `S${idx}`, tone: 'done' as const })),
            Math.max(...sorted.map((it) => it.end), 1),
            { label: '選択済み' },
          ),
        },
        { vars: vars(['選択数', selected.length], ['lastEnd', lastEnd, 'done']) },
      );
    } else {
      t.push(
        12,
        `cur.start=${cur.start} < lastEnd=${lastEnd} なので重なる。選択しない。`,
        {
          intervals: intervals(
            [
              ...selected.map((it, idx) => ({ start: it.start, end: it.end, label: `S${idx}`, tone: 'done' as const })),
              { start: cur.start, end: cur.end, label: `cur`, tone: 'warn' as const },
            ],
            Math.max(...sorted.map((it) => it.end), cur.end, 1),
            { label: '選択しない' },
          ),
        },
        { vars: vars(['判定', '重なるためスキップ', 'warn']) },
      );
    }
  }

  t.push(
    12,
    `終了。重ならない区間の最大選択数は ${selected.length}。`,
    {
      intervals: intervals(
        selected.map((it, idx) => ({ start: it.start, end: it.end, label: `S${idx}`, tone: 'done' as const })),
        Math.max(...sorted.map((it) => it.end), 1),
        { label: '最終選択' },
      ),
    },
    { vars: vars(['最大選択数', selected.length, 'done']) },
  );

  return t.done(String(selected.length));
}

export const intervalScheduling: Lesson = {
  id: 'interval-scheduling',
  plate: 17,
  title: '重ならない区間の最大選択',
  pattern: 'Greedy（終了時刻順）',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '終了時刻が早い区間から順に選ぶ貪欲法で、重ならない区間の最大数を得る。開始時刻順では失敗する反例がある。',
  tags: ['Greedy', '区間', 'スケジューリング'],
  problem:
    '複数の区間（開始-終了）が与えられる。互いに重ならないように選ぶとき、選べる区間の最大数を求めよ。入力例: 1-3, 2-4, 3-6, 5-7, 8-9 の出力は 3。',
  inputSpec: 'カンマ区切りで「開始-終了」形式の区間を入力する。例: 1-3, 2-4, 3-6, 5-7, 8-9',
  outputSpec: '重ならないように選べる区間の最大数（整数）。例: 3',
  constraints: ['1 ≤ 区間数 ≤ 10^4（教材例は小さい）'],
  applicability: [
    '重なりを避けてできるだけ多く選びたい。',
    '各区間に重みが無い（個数を最大化する）問題。',
  ],
  counterexamples: [
    '開始時刻順で貪欲に選ぶと失敗する例: [1,10], [2,3], [4,5]。開始順だと[1,10]を選んで2つしか取れないが、正解は[2,3],[4,5]の2つ（あるいは状況によるが、一般に終了順が正しい）。より典型的には [1,3],[2,4],[3,5] で開始順に[1,3]を取ると[3,5]も取れるが、最適は[1,3],[3,5]か[2,4]を1つでなく… ただしこの問題設定では「重ならない」なので[1,3]と[2,4]は重なる（2<=3）。正しい反例: [(1,2),(2,3),(1,3)] のように。開始順だと(1,2)を選ぶと(2,3)も選べる(2>=2)ので2つだが、(1,3)を1つだけ選ぶより多い。いや、(1,2),(2,3)は重ならない(2>=2)ので2つ取れる。別の例: [(1,100),(2,3),(4,5)] を開始順に見ると(1,100)を選ぶと残り取れず1つ、だが最適は(2,3),(4,5)で2つ。これが開始時刻順で破れる典型例。',
  ],
  insight:
    '終了時刻が早い区間ほど、後ろに入る余地が広がる。したがって終了時刻順に見て、「今の最後の終了時刻以降に始まるもの」を選べばよい。これが最適解を保証する貪欲法。終了時刻順の理由: 早く終わるほど後続に影響が少ない。開始時刻順で破れる反例を書く（上記）。',
  pitfalls: [
    '「重ならない」の定義を確認する。一般に end <= next.start なら重ならないとみなすことが多いが、この教材では cur.start >= lastEnd で判定（lastEnd は選んだ区間の end）。例では [1-3] の次に [3-6] を選ぶと 3>=3 で選べるため、出力は3になる（1-3,3-6,8-9）。',
    '開始時刻順ソートは誤り。必ず終了時刻順でソートする。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(1)', note: 'ソートが支配的。選択は線形。' },
  bruteForce: {
    name: '全部分集合を試す',
    time: 'O(2^n)',
    space: 'O(n)',
    description: '全ての組み合わせを試す。n が大きいと不可能。',
  },
  defaultInput: '1-3, 2-4, 3-6, 5-7, 8-9',
  presets: [
    { label: '基本', input: '1-3, 2-4, 3-6, 5-7, 8-9' },
    { label: '重ならない多数', input: '1-2, 3-4, 5-6' },
    { label: '全部重なる', input: '1-5, 2-4, 3-6' },
    { label: '開始順で失敗しやすい例', input: '1-100, 2-3, 4-5' },
  ],
  code: {
    ts: `function intervalScheduling(intervals: [number, number][]): number {
  intervals.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let count = 0;
  let lastEnd = -Infinity;
  for (const [s, e] of intervals) {
    if (s >= lastEnd) {
      count++;
      lastEnd = e;
    }
  }
  return count;
}`,
    python: `def interval_scheduling(intervals):
    intervals.sort(key=lambda x: (x[1], x[0]))
    count = 0
    last_end = float('-inf')
    for s, e in intervals:
        if s >= last_end:
            count += 1
            last_end = e
    return count`,
    go: `func intervalScheduling(intervals [][]int) int {
	sort.Slice(intervals, func(i, j int) bool {
		if intervals[i][1] == intervals[j][1] {
			return intervals[i][0] < intervals[j][0]
		}
		return intervals[i][1] < intervals[j][1]
	})
	count := 0
	lastEnd := -1000000000
	for _, it := range intervals {
		if it[0] >= lastEnd {
			count++
			lastEnd = it[1]
		}
	}
	return count
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1-3, 2-4, 3-6, 5-7, 8-9', expect: '3' },
    { label: '重ならない多数', input: '1-2, 3-4, 5-6', expect: '3' },
    { label: '全部重なる', input: '1-5, 2-4, 3-6', expect: '1' },
    { label: '開始順で失敗しやすい例', input: '1-100, 2-3, 4-5', expect: '2' },
    { label: '単一', input: '1-5', expect: '1' },
  ],
  related: ['merge-intervals', 'next-greater'],
};
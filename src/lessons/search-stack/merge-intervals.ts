import type { Lesson } from '../../engine/lesson';
import { intervals, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { start: number; end: number }[] {
  const data = parseIntervals(raw);
  if (data.length === 0) {
    throw new InputError('区間を1つ以上入力してください。例: 1-3, 2-6, 8-10');
  }
  return data;
}

function run(raw: string): Trace {
  const inputIntervals = parse(raw);
  const t = new TraceBuilder();
  const sorted = inputIntervals.slice().sort((a, b) => a.start - b.start || a.end - b.end);

  t.push(
    3,
    '区間を開始時刻で昇順にソートする。開始時刻が同じなら終了時刻で並べる。',
    {
      intervals: intervals(
        sorted.map((it, idx) => ({ start: it.start, end: it.end, label: `I${idx}`, tone: 'compare' as const })),
        Math.max(...sorted.map((it) => it.end), 1),
        { label: 'ソート後の区間' },
      ),
    },
    { vars: vars(['区間数', sorted.length]) },
  );

  const merged: { start: number; end: number }[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];
    if (merged.length === 0) {
      merged.push({ start: cur.start, end: cur.end });
      t.push(
        6,
        `最初の区間 [${cur.start}, ${cur.end}] を結果に追加する。`,
        {
          intervals: intervals(
            merged.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: 'done' as const })),
            Math.max(...merged.map((it) => it.end), cur.end, 1),
            { label: '併合結果' },
          ),
        },
        { vars: vars(['i', i], ['cur', `${cur.start}-${cur.end}`]) },
      );
      continue;
    }

    const last = merged[merged.length - 1];
    t.push(
      8,
      `cur=[${cur.start}, ${cur.end}] と最後の併合区間 [${last.start}, ${last.end}] を比較する。`,
      {
        intervals: intervals(
          [
            ...merged.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: idx === merged.length - 1 ? 'active' as const : 'done' as const })),
            { start: cur.start, end: cur.end, label: `cur`, tone: 'compare' as const },
          ],
          Math.max(...merged.map((it) => it.end), cur.end, 1),
          { label: '比較中' },
        ),
      },
      { vars: vars(['i', i], ['last', `${last.start}-${last.end}`], ['cur', `${cur.start}-${cur.end}`]) },
    );

    if (cur.start <= last.end) {
      const newEnd = Math.max(last.end, cur.end);
      last.end = newEnd;
      t.push(
        10,
        `cur.start=${cur.start} ≤ last.end=${last.end} なので重なる。last.end を ${newEnd} に更新する。`,
        {
          intervals: intervals(
            merged.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: idx === merged.length - 1 ? 'done' as const : 'done' as const })),
            Math.max(...merged.map((it) => it.end), 1),
            { label: '併合後' },
          ),
        },
        { vars: vars(['重なり', 'あり'], ['更新後', `${last.start}-${last.end}`, 'done']) },
      );
    } else {
      merged.push({ start: cur.start, end: cur.end });
      t.push(
        12,
        `cur.start=${cur.start} > last.end=${last.end} なので重ならない。新しい区間として追加する。`,
        {
          intervals: intervals(
            merged.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: idx === merged.length - 1 ? 'done' as const : 'done' as const })),
            Math.max(...merged.map((it) => it.end), cur.end, 1),
            { label: '追加後' },
          ),
        },
        { vars: vars(['重なり', 'なし'], ['追加', `${cur.start}-${cur.end}`, 'done']) },
      );
    }
  }

  const output = merged.map((it) => `${it.start}-${it.end}`).join(', ');
  t.push(
    15,
    `すべての区間を処理した。併合結果は ${output}。`,
    {
      intervals: intervals(
        merged.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: 'done' as const })),
        Math.max(...merged.map((it) => it.end), 1),
        { label: '最終結果' },
      ),
    },
    { vars: vars(['出力', output, 'done']) },
  );

  return t.done(output);
}

export const mergeIntervals: Lesson = {
  id: 'merge-intervals',
  plate: 16,
  title: '区間の併合',
  pattern: 'Sort + Sweep',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '区間を開始時刻でソートし、前の区間と重なればマージ、重ならなければ新しく追加する。',
  tags: ['Sort', '区間', 'Sweep'],
  problem:
    '複数の区間が与えられる。重なり合う区間は併合せよ。入力は「1-3, 2-6, 8-10, 15-18」のように書く。出力は「1-6, 8-10, 15-18」。',
  inputSpec: 'カンマ区切りで「開始-終了」形式の区間を入力する。例: 1-3, 2-6, 8-10, 15-18',
  outputSpec: '併合後の区間を「開始-終了」のカンマ区切りで返す。例: 1-6, 8-10, 15-18',
  constraints: ['1 ≤ 区間数 ≤ 10^4（教材例は小さい）'],
  applicability: [
    '重なり合う範囲をまとめたい。',
    '開始時刻でソートすれば前後の関係が単純になる。',
  ],
  counterexamples: [
    '終了時刻でしかソートしないと、開始が小さい区間を見落とす。',
    '区間が点（開始==終了）の場合も扱える。',
  ],
  insight:
    '開始時刻でソートすると、重なり判定は「cur.start ≤ last.end」だけでよい。重なれば last.end を max(last.end, cur.end) に更新、重ならなければ新しい区間として追加する。intervals レイヤーで可視化する。',
  pitfalls: [
    'ソートを忘れると正しく併合できない。',
    '重なりの条件は「≤」（接する場合も併合するか問題によるが、この教材は重なり合うとして併合する）。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: 'ソートが支配的。' },
  bruteForce: {
    name: '全ペアを比較',
    time: 'O(n^2)',
    space: 'O(n)',
    description: '全ての区間ペアを見て重なりを統合する。非効率。',
  },
  defaultInput: '1-3, 2-6, 8-10, 15-18',
  presets: [
    { label: '基本', input: '1-3, 2-6, 8-10, 15-18' },
    { label: '全て重なる', input: '1-4, 2-5, 7-8, 3-6' },
    { label: '重ならない', input: '1-2, 3-4, 5-6' },
    { label: '接する', input: '1-2, 2-3, 4-5' },
  ],
  code: {
    ts: `function merge(intervals: [number, number][]): [number, number][] {
  if (intervals.length === 0) return [];
  intervals.sort((a, b) => a[0] - b[0]);
  const result: [number, number][] = [intervals[0].slice() as [number, number]];
  for (let i = 1; i < intervals.length; i++) {
    const cur = intervals[i];
    const last = result[result.length - 1];
    if (cur[0] <= last[1]) {
      last[1] = Math.max(last[1], cur[1]);
    } else {
      result.push([cur[0], cur[1]]);
    }
  }
  return result;
}`,
    python: `def merge(intervals):
    if not intervals:
        return []
    intervals.sort(key=lambda x: x[0])
    result = [intervals[0][:]]
    for cur in intervals[1:]:
        if cur[0] <= result[-1][1]:
            result[-1][1] = max(result[-1][1], cur[1])
        else:
            result.append(cur[:])
    return result`,
    go: `func merge(intervals [][]int) [][]int {
	if len(intervals) == 0 {
		return nil
	}
	sort.Slice(intervals, func(i, j int) bool { return intervals[i][0] < intervals[j][0] })
	res := [][]int{{intervals[0][0], intervals[0][1]}}
	for i := 1; i < len(intervals); i++ {
		cur := intervals[i]
		last := res[len(res)-1]
		if cur[0] <= last[1] {
			if cur[1] > last[1] {
				last[1] = cur[1]
			}
		} else {
			res = append(res, []int{cur[0], cur[1]})
		}
	}
	return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1-3, 2-6, 8-10, 15-18', expect: '1-6, 8-10, 15-18' },
    { label: '全て重なる', input: '1-4, 2-5, 7-8, 3-6', expect: '1-6, 7-8' },
    { label: '重ならない', input: '1-2, 3-4, 5-6', expect: '1-2, 3-4, 5-6' },
    { label: '接する', input: '1-2, 2-3, 4-5', expect: '1-3, 4-5' },
    { label: '単一', input: '1-5', expect: '1-5' },
  ],
  related: ['interval-scheduling', 'next-greater'],
};
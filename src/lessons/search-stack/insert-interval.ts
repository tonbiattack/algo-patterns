import type { Lesson } from '../../engine/lesson';
import { intervals, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Interval {
  start: number;
  end: number;
}

function parse(raw: string): { list: Interval[]; next: Interval } {
  const parts = raw
    .split(/\r?\n|;/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length !== 2) {
    throw new InputError('1行目に既存の区間リスト、2行目に挿入する区間を入力してください（例: 1-3, 6-9 改行 2-5）。');
  }
  const list = parts[0] === '[]' || parts[0] === '空' ? [] : parseIntervals(parts[0]);
  const nextParts = parseIntervals(parts[1]);
  if (nextParts.length !== 1) {
    throw new InputError('2行目には挿入する区間を1つだけ入力してください（例: 2-5）。');
  }
  for (const it of [...list, nextParts[0]]) {
    if (it.start < 0 || it.end > 50) throw new InputError('区間の値は 0〜50 の範囲にしてください。');
  }
  if (list.length > 10) throw new InputError('既存の区間は 10 個までにしてください。');
  return { list, next: nextParts[0] };
}

function formatIntervals(list: Interval[]): string {
  if (list.length === 0) return '[]';
  return list.map((it) => `[${it.start},${it.end}]`).join(',');
}

function run(raw: string): Trace {
  const { list, next } = parse(raw);
  const builder = new TraceBuilder();

  // Validate non-overlapping sorted input (as stated in problem)
  for (let i = 1; i < list.length; i++) {
    if (list[i - 1].start > list[i].start) {
      throw new InputError('既存の区間リストは開始時刻の昇順に並べてください。');
    }
    if (list[i - 1].end >= list[i].start) {
      throw new InputError('既存の区間リストは重ならない（非重複）ようにしてください。');
    }
  }

  const maxVal = Math.max(1, next.end, ...list.map((it) => it.end));

  builder.push(2, `結果配列を用意する。新区間 [${next.start},${next.end}] を既存の昇順・非重複リストに挿入する。`, {
    intervals: intervals(
      [
        ...list.map((it, idx) => ({ start: it.start, end: it.end, label: `I${idx}`, tone: 'muted' as const })),
        { start: next.start, end: next.end, label: 'new', tone: 'active' as const },
      ],
      maxVal,
      { label: '入力' },
    ),
  }, { vars: vars(['新区間', `[${next.start},${next.end}]`, 'active'], ['既存数', list.length]) });

  const res: Interval[] = [];
  let i = 0;

  builder.push(5, 'フェーズ1: new.start より完全に前にある区間（end < new.start）をそのまま結果へ送る。', {
    intervals: intervals(
      [
        ...list.map((it, idx) => ({ start: it.start, end: it.end, label: `I${idx}`, tone: 'muted' as const })),
        { start: next.start, end: next.end, label: 'new', tone: 'active' as const },
      ],
      maxVal,
      { label: 'フェーズ1' },
    ),
  }, { vars: vars(['i', i], ['new.start', next.start]) });

  // 1) before
  while (i < list.length && list[i].end < next.start) {
    res.push({ ...list[i] });
    builder.push(6, `I${i}=[${list[i].start},${list[i].end}] は end < new.start なので前半として追加。`, {
      intervals: intervals(
        [
          ...res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
          ...list.slice(i + 1).map((it, idx) => ({ start: it.start, end: it.end, label: `I${i + 1 + idx}`, tone: 'muted' as const })),
          { start: next.start, end: next.end, label: 'new', tone: 'active' as const },
        ],
        maxVal,
        { label: '前半を追加' },
      ),
    }, { vars: vars(['i', i], ['追加', `[${list[i].start},${list[i].end}]`, 'done']) });
    i++;
  }

  if (res.length === 0) {
    builder.push(5, '前半に入る区間はなかった（先頭から重なるか、後ろに来る）。', {
      intervals: intervals(
        [
          { start: next.start, end: next.end, label: 'new', tone: 'active' as const },
          ...list.map((it, idx) => ({ start: it.start, end: it.end, label: `I${idx}`, tone: 'muted' as const })),
        ],
        maxVal,
        { label: '前半なし' },
      ),
    }, { vars: vars(['i', i], ['res', '空']) });
  }

  // 2) overlap
  let mergedStart = next.start;
  let mergedEnd = next.end;
  const overlapStartIndex = i;
  builder.push(10, `フェーズ2: new と重なる区間（start <= mergedEnd）を併合して1つにまとめる。`, {
    intervals: intervals(
      [
        ...res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
        { start: mergedStart, end: mergedEnd, label: 'new', tone: 'active' as const },
        ...list.slice(i).map((it, idx) => ({ start: it.start, end: it.end, label: `I${i + idx}`, tone: 'muted' as const })),
      ],
      maxVal,
      { label: 'フェーズ2' },
    ),
  }, { vars: vars(['merged', `[${mergedStart},${mergedEnd}]`, 'active'], ['i', i]) });

  while (i < list.length && list[i].start <= mergedEnd) {
    mergedStart = Math.min(mergedStart, list[i].start);
    mergedEnd = Math.max(mergedEnd, list[i].end);
    builder.push(11, `I${i}=[${list[i].start},${list[i].end}] が重なるので併合。merged=[${mergedStart},${mergedEnd}]。`, {
      intervals: intervals(
        [
          ...res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
          { start: mergedStart, end: mergedEnd, label: 'merged', tone: 'active' as const },
          ...list.slice(i + 1).map((it, idx) => ({ start: it.start, end: it.end, label: `I${i + 1 + idx}`, tone: 'muted' as const })),
        ],
        Math.max(maxVal, mergedEnd),
        { label: '併合中' },
      ),
    }, { vars: vars(['併合', `[${mergedStart},${mergedEnd}]`, 'active'], ['i', i]) });
    i++;
  }

  if (i === overlapStartIndex) {
    builder.push(10, '重なる区間はなかった。new をそのまま挿入できる。', {
      intervals: intervals(
        [
          ...res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
          { start: mergedStart, end: mergedEnd, label: 'new', tone: 'active' as const },
          ...list.slice(i).map((it, idx) => ({ start: it.start, end: it.end, label: `I${i + idx}`, tone: 'muted' as const })),
        ],
        Math.max(maxVal, mergedEnd),
        { label: '重なりなし' },
      ),
    }, { vars: vars(['merged', `[${mergedStart},${mergedEnd}]`]) });
  }

  res.push({ start: mergedStart, end: mergedEnd });
  builder.push(15, `併合区間 [${mergedStart},${mergedEnd}] を結果に追加する。`, {
    intervals: intervals(
      res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: idx === res.length - 1 ? 'active' as const : 'done' as const })),
      Math.max(maxVal, mergedEnd),
      { label: '併合区間を追加' },
    ),
  }, { vars: vars(['追加', `[${mergedStart},${mergedEnd}]`, 'done']) });

  builder.push(17, 'フェーズ3: 残りの区間はすべて new より後ろ。順番どおり追加する。', {
    intervals: intervals(
      [
        ...res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
        ...list.slice(i).map((it, idx) => ({ start: it.start, end: it.end, label: `I${i + idx}`, tone: 'muted' as const })),
      ],
      Math.max(maxVal, mergedEnd),
      { label: 'フェーズ3' },
    ),
  }, { vars: vars(['残り', list.length - i]) });

  // 3) after
  while (i < list.length) {
    res.push({ ...list[i] });
    builder.push(18, `I${i}=[${list[i].start},${list[i].end}] をそのまま追加。`, {
      intervals: intervals(
        res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
        Math.max(maxVal, mergedEnd),
        { label: '後半を追加' },
      ),
    }, { vars: vars(['i', i], ['追加', `[${list[i].start},${list[i].end}]`, 'done']) });
    i++;
  }

  const out = formatIntervals(res);
  builder.push(21, `完了。挿入後の区間リストは ${out}。`, {
    intervals: intervals(
      res.map((it, idx) => ({ start: it.start, end: it.end, label: `R${idx}`, tone: 'done' as const })),
      Math.max(maxVal, mergedEnd),
      { label: '最終結果' },
    ),
  }, { vars: vars(['出力', out, 'done']) });

  return builder.done(out);
}

export const insertInterval: Lesson = {
  id: 'insert-interval',
  plate: 165,
  title: 'Insert Interval',
  pattern: '区間走査（3 フェーズ）',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '昇順・非重複の区間リストに新区間を挿入し、前半・重なり・後半の3段階で併合する。',
  tags: ['区間', '配列', 'Sweep'],
  problem:
    '重ならない区間が開始時刻の昇順で並んだリスト intervals と、新しい区間 newInterval が与えられる。newInterval を挿入し、必要なら重なる区間を併合して、重ならない昇順の区間リストを返せ。\n\n入力は 2 行: 1 行目が既存リスト、2 行目が挿入する区間。',
  inputSpec: '1行目: 既存の区間リスト（例: 1-3, 6-9）。2行目: 挿入する区間（例: 2-5）。',
  outputSpec: '挿入・併合後の区間リストを [開始,終了] のカンマ区切りで返す。例: [1,5],[6,9]',
  constraints: ['0 <= start <= end <= 50', '既存区間は昇順・非重複', '既存区間数は 0〜10（可視化のため）'],
  applicability: [
    'ソート済み・非重複の区間列に1つだけ差し込みたい。',
    '重なり判定を前から1回走査で済ませたい。',
    'マージ結果を新しいリストとして組み立てられる。',
  ],
  counterexamples: [
    '既存リストがソートされていないなら、先にソートが必要（または Merge Intervals の形）。',
    '区間が多数あり挿入位置だけ知りたい場合は二分探索も併用できるが、併合自体は線形。',
  ],
  insight:
    'リストは既に昇順・非重複なので、走査は3フェーズに分かれる。(1) new.start より完全に前の区間はそのまま出力。(2) new と重なる区間は start/end を広げながら1つに併合。(3) 残りはそのまま出力。全体で1回の走査 O(n)。',
  pitfalls: [
    '重なり条件を end < new.start / start > new.end と取り違える（境界の接触も併合する）。',
    '併合中に newInterval 自体の start/end も更新対象に含め忘れる。',
    '既存リストが空のときも動くことを確認する。',
  ],
  complexity: { time: 'O(n)', space: 'O(n)', note: 'n は既存区間数。ソート済みなので1回の走査で済む。' },
  bruteForce: {
    name: '追加してから全体をマージ',
    time: 'O(n log n)',
    space: 'O(n)',
    description: '新区間を配列に足してソートし、Merge Intervals を最初からやり直す。正しいがソートが余分。',
  },
  defaultInput: '1-3, 6-9\n2-5',
  presets: [
    { label: '基本', input: '1-3, 6-9\n2-5' },
    { label: '複数併合', input: '1-2, 3-5, 6-7, 8-10, 12-16\n4-8' },
    { label: '先頭に挿入', input: '2-5, 6-7\n0-1' },
  ],
  code: {
    ts: `function insert(intervals: number[][], newInterval: number[]): number[][] {
  const res: number[][] = [];
  let i = 0;
  // newInterval より前で重ならない区間
  while (i < intervals.length && intervals[i][1] < newInterval[0]) {
    res.push(intervals[i]);
    i++;
  }
  // 重なる区間を併合する
  while (i < intervals.length && intervals[i][0] <= newInterval[1]) {
    newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
    newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
    i++;
  }
  res.push(newInterval);
  // 残りを追加する
  while (i < intervals.length) {
    res.push(intervals[i]);
    i++;
  }
  return res;
}`,
    python: `def insert(intervals, new_interval):
    res = []
    i = 0
    # new_interval より前で重ならない区間
    while i < len(intervals) and intervals[i][1] < new_interval[0]:
        res.append(intervals[i])
        i += 1
    # 重なる区間を併合する
    while i < len(intervals) and intervals[i][0] <= new_interval[1]:
        new_interval[0] = min(new_interval[0], intervals[i][0])
        new_interval[1] = max(new_interval[1], intervals[i][1])
        i += 1
    res.append(new_interval)
    # 残りを追加する
    while i < len(intervals):
        res.append(intervals[i])
        i += 1
    return res`,
    go: `func insert(intervals [][]int, newInterval []int) [][]int {
	res := [][]int{}
	i := 0
	// newInterval より前で重ならない区間
	for i < len(intervals) && intervals[i][1] < newInterval[0] {
		res = append(res, intervals[i])
		i++
	}
	// 重なる区間を併合する
	for i < len(intervals) && intervals[i][0] <= newInterval[1] {
		if intervals[i][0] < newInterval[0] { newInterval[0] = intervals[i][0] }
		if intervals[i][1] > newInterval[1] { newInterval[1] = intervals[i][1] }
		i++
	}
	res = append(res, newInterval)
	// 残りを追加する
	for i < len(intervals) {
		res = append(res, intervals[i])
		i++
	}
	return res
}`,
  },
  run,
  cases: [
    { label: '基本', input: '1-3, 6-9\n2-5', expect: '[1,5],[6,9]' },
    { label: '複数併合', input: '1-2, 3-5, 6-7, 8-10, 12-16\n4-8', expect: '[1,2],[3,10],[12,16]' },
    { label: '先頭に挿入', input: '2-5, 6-7\n0-1', expect: '[0,1],[2,5],[6,7]' },
  ],
  related: ['merge-intervals', 'interval-scheduling'],
};

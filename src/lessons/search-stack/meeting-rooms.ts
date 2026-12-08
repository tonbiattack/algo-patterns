import type { Lesson } from '../../engine/lesson';
import { intervals, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { start: number; end: number }[] {
  const list = parseIntervals(raw);
  if (list.length === 0) throw new InputError('区間を1つ以上入力してください（例: 0-30, 5-10, 15-20）。');
  if (list.length > 10) throw new InputError('区間は 10 個までにしてください。');
  for (const it of list) {
    if (it.start < 0 || it.end > 100) throw new InputError('時刻は 0〜100 の範囲にしてください。');
  }
  return list;
}

function run(raw: string): Trace {
  const list = parse(raw);
  const builder = new TraceBuilder();

  const maxVal = Math.max(1, ...list.map((it) => it.end));

  builder.push(1, '会議リストを受け取る。1人で全て出席できるか（重なりがないか）を判定する。', {
    intervals: intervals(
      list.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: 'muted' as const })),
      maxVal,
      { label: '入力' },
    ),
  }, { vars: vars(['会議数', list.length]) });

  const sorted = list.slice().sort((a, b) => a.start - b.start || a.end - b.end);

  builder.push(2, '開始時刻でソートする。隣り合う会議だけ比べれば重なりが分かる。', {
    intervals: intervals(
      sorted.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: 'compare' as const })),
      maxVal,
      { label: 'ソート後' },
    ),
  }, { vars: vars(['会議数', sorted.length]) });

  builder.push(3, '先頭から順に、前の会議と次の会議のペアを確認していく。', {
    intervals: intervals(
      sorted.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: idx === 0 ? 'active' as const : 'muted' as const })),
      maxVal,
      { label: '走査の準備' },
    ),
  }, { vars: vars(['i', 1], ['会議数', sorted.length]) });

  if (sorted.length === 1) {
    builder.push(8, '会議が1つだけなので重なりは起きない。true を返す。', {
      intervals: intervals([{ start: sorted[0].start, end: sorted[0].end, label: 'M0', tone: 'done' as const }], maxVal, { label: '結果' }),
    }, { vars: vars(['答え', 'true', 'done']) });
    return builder.done('true');
  }

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const cur = sorted[i];
    const overlap = cur.start < prev.end;

    builder.push(4, `M${i - 1}=[${prev.start},${prev.end}] の終了時刻 prevEnd=${prev.end} を確認する。`, {
      intervals: intervals(
        sorted.map((it, idx) => ({
          start: it.start,
          end: it.end,
          label: `M${idx}`,
          tone: (idx === i - 1 ? 'active' : idx < i - 1 ? 'done' : 'muted') as 'active' | 'done' | 'muted',
        })),
        maxVal,
        { label: 'prev を確認' },
      ),
    }, { vars: vars(['i', i], ['prevEnd', prev.end, 'active']) });

    builder.push(5, `M${i}=[${cur.start},${cur.end}] の開始時刻 curStart=${cur.start} を確認する。`, {
      intervals: intervals(
        sorted.map((it, idx) => ({
          start: it.start,
          end: it.end,
          label: `M${idx}`,
          tone: (idx === i ? 'active' : idx === i - 1 ? 'compare' : idx < i - 1 ? 'done' : 'muted') as 'active' | 'compare' | 'done' | 'muted',
        })),
        maxVal,
        { label: 'cur を確認' },
      ),
    }, { vars: vars(['i', i], ['curStart', cur.start, 'active']) });

    builder.push(6, `curStart(${cur.start}) < prevEnd(${prev.end}) か判定する。重なりは${overlap ? 'あり' : 'なし'}。`, {
      intervals: intervals(
        sorted.map((it, idx) => ({
          start: it.start,
          end: it.end,
          label: `M${idx}`,
          tone: (idx === i - 1 || idx === i ? (overlap ? 'warn' : 'compare') : idx < i - 1 ? 'done' : 'muted') as 'warn' | 'compare' | 'done' | 'muted',
        })),
        maxVal,
        { label: '重なり判定' },
      ),
    }, { vars: vars(['prevEnd', prev.end], ['curStart', cur.start], ['重なり', overlap ? 'あり' : 'なし', overlap ? 'warn' : 'done']) });

    if (overlap) {
      builder.push(6, `重なっているので false を返す。1人では全て出席できない。`, {
        intervals: intervals(
          sorted.map((it, idx) => ({
            start: it.start,
            end: it.end,
            label: `M${idx}`,
            tone: (idx === i - 1 || idx === i ? 'warn' : 'muted') as 'warn' | 'muted',
          })),
          maxVal,
          { label: '衝突' },
        ),
      }, { vars: vars(['衝突ペア', `M${i - 1} と M${i}`, 'warn']) });
      builder.push(6, `結果は false。重なりが1つでもあれば全員出席は不可能。`, {
        intervals: intervals(
          sorted.map((it, idx) => ({
            start: it.start,
            end: it.end,
            label: `M${idx}`,
            tone: (idx === i - 1 || idx === i ? 'warn' : 'muted') as 'warn' | 'muted',
          })),
          maxVal,
          { label: '判定結果' },
        ),
      }, { vars: vars(['答え', 'false', 'warn']) });
      return builder.done('false');
    }

    builder.push(3, `重なりがないので次のペアへ進む。`, {
      intervals: intervals(
        sorted.map((it, idx) => ({
          start: it.start,
          end: it.end,
          label: `M${idx}`,
          tone: (idx <= i ? 'done' : 'muted') as 'done' | 'muted',
        })),
        maxVal,
        { label: '次へ' },
      ),
    }, { vars: vars(['次のi', i + 1]) });
  }

  builder.push(8, '最後まで重なりがなかった。1人で全ての会議に出席できる。', {
    intervals: intervals(
      sorted.map((it, idx) => ({ start: it.start, end: it.end, label: `M${idx}`, tone: 'done' as const })),
      maxVal,
      { label: '全て参加可能' },
    ),
  }, { vars: vars(['答え', 'true', 'done']) });

  return builder.done('true');
}

export const meetingRooms: Lesson = {
  id: 'meeting-rooms',
  plate: 166,
  title: 'Meeting Rooms',
  pattern: 'ソート＋隣接比較',
  category: 'search-stack',
  difficulty: 'basic',
  summary: '会議を開始時刻でソートし、隣り合う会議が重なるかを調べて1人で全て出席できるか判定する。',
  tags: ['区間', 'ソート', '配列'],
  problem:
    '会議時間の区間リスト intervals が与えられる。ある1人がすべての会議に出席できるなら true、どこか重なるなら false を返せ。\n\n入力は区間の列（例: 0-30, 5-10, 15-20）。',
  inputSpec: 'カンマ区切りで「開始-終了」形式の区間を入力する（例: 0-30, 5-10, 15-20）。',
  outputSpec: "全て出席できれば 'true'、重なりがあれば 'false'。",
  constraints: ['1 <= intervals.length <= 10（可視化のため）', '0 <= start < end <= 100'],
  applicability: [
    '重なりが1つでもあれば不可能と分かる判定問題。',
    'ソート後に隣接ペアだけ見れば十分なとき。',
  ],
  counterexamples: [
    '必要な会議室の「数」を求めるなら Meeting Rooms II（最小ヒープ等）が必要。',
    '区間がソートされていない前提で隣接比較だけすると見落とす。',
  ],
  insight:
    '開始時刻でソートすると、ある会議と重なる可能性があるのは直前の会議だけになる（直前より前はさらに早く終わる）。だから prev.end > cur.start なら衝突、そうでなければ次へ進むだけで判定できる。',
  pitfalls: [
    'ソートを忘れると離れた位置の重なりを見落とす。',
    '境界の扱いを誤る。end == start は重なりではなく連続（出席可能）として扱う。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(1)', note: 'ソートが支配的。比較自体は線形。' },
  bruteForce: {
    name: '全ペアを比較',
    time: 'O(n^2)',
    space: 'O(1)',
    description: 'すべての会議ペアについて重なりを確認する。小さい入力では十分だが無駄が多い。',
  },
  defaultInput: '0-30, 5-10, 15-20',
  presets: [
    { label: '重なりあり', input: '0-30, 5-10, 15-20' },
    { label: '出席可能', input: '7-10, 2-4' },
    { label: '境界で接する', input: '0-5, 5-10, 10-15' },
  ],
  code: {
    ts: `function canAttendMeetings(intervals: number[][]): boolean {
  intervals.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < intervals.length; i++) {
    const prevEnd = intervals[i - 1][1];
    const curStart = intervals[i][0];
    if (curStart < prevEnd) return false;
  }
  return true;
}`,
    python: `def can_attend_meetings(intervals):
    intervals.sort(key=lambda x: x[0])
    for i in range(1, len(intervals)):
        prev_end = intervals[i - 1][1]
        cur_start = intervals[i][0]
        if cur_start < prev_end:
            return False
    return True`,
    go: `func canAttendMeetings(intervals [][]int) bool {
	sort.Slice(intervals, func(i, j int) bool { return intervals[i][0] < intervals[j][0] })
	for i := 1; i < len(intervals); i++ {
		prevEnd := intervals[i-1][1]
		curStart := intervals[i][0]
		if curStart < prevEnd {
			return false
		}
	}
	return true
}`,
  },
  run,
  cases: [
    { label: '重なりあり', input: '0-30, 5-10, 15-20', expect: 'false' },
    { label: '出席可能', input: '7-10, 2-4', expect: 'true' },
    { label: '境界で接する', input: '0-5, 5-10, 10-15', expect: 'true' },
  ],
  related: ['interval-scheduling', 'merge-intervals'],
};

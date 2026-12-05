import type { Lesson } from '../../engine/lesson';
import { arr, intervals, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals } from '../../engine/parse';
import type { Trace } from '../../engine/types';

function parse(raw: string): { start: number; end: number }[] {
  const data = parseIntervals(raw);
  if (data.length === 0) throw new InputError('区間を 1 つ以上入力してください。例: 1-4, 2-5, 7-8');
  if (data.length > 12) throw new InputError('図で追えるように、区間は 12 個以下にしてください。');
  for (const it of data) {
    if (it.start < 0 || it.end > 30) throw new InputError('区間の端点は 0 以上 30 以下にしてください。');
  }
  return data;
}

function run(raw: string): Trace {
  const input = parse(raw);
  const t = new TraceBuilder();
  const events: { x: number; delta: number; label: string }[] = [];
  for (const it of input) {
    events.push({ x: it.start, delta: +1, label: `[${it.start},${it.end}] 開始` });
    events.push({ x: it.end, delta: -1, label: `[${it.start},${it.end}] 終了` });
  }
  // end (-1) before start (+1) at same coordinate so touching intervals don't count as overlap
  events.sort((a, b) => a.x - b.x || a.delta - b.delta);

  const maxX = Math.max(...input.map((it) => it.end), 1);
  t.push(
    4,
    '各区間を「開始 +1」「終了 -1」のイベントに分解し、座標順（同点なら終了を先）に並べる。',
    {
      intervals: intervals(
        input.map((it, i) => ({ start: it.start, end: it.end, label: `I${i}`, tone: 'compare' as const })),
        maxX,
        { label: '入力区間' },
      ),
      arrays: [arr(events.map((e) => `${e.x}:${e.delta > 0 ? '+1' : '-1'}`), { label: 'イベント (x:delta)' })],
    },
    { vars: vars(['区間数', input.length], ['イベント数', events.length]) },
  );

  let active = 0;
  let best = 0;
  let bestX = events.length > 0 ? events[0].x : 0;

  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    active += e.delta;
    t.push(12, `x=${e.x} のイベント ${e.delta > 0 ? '+1（開始）' : '-1（終了）'} を適用する。active = ${active}。`, {
      intervals: intervals(
        input.map((it, idx) => ({
          start: it.start,
          end: it.end,
          label: `I${idx}`,
          tone: (it.start <= e.x && e.x < it.end ? 'active' : 'muted') as 'active' | 'muted',
        })),
        maxX,
        { label: `x=${e.x} の時点`, cursor: e.x },
      ),
      arrays: [
        arr(events.map((ev) => `${ev.x}:${ev.delta > 0 ? '+1' : '-1'}`), {
          label: 'イベント',
          pointers: [{ index: i, label: 'i', tone: 'active' as const }],
          marks: events.map((_, j) => ({ index: j, tone: (j < i ? 'done' : j === i ? 'active' : 'muted') as 'done' | 'active' | 'muted' })),
        }),
      ],
    }, { vars: vars(['x', e.x], ['delta', e.delta, e.delta > 0 ? 'active' : 'compare'], ['active', active], ['best', best]) });

    if (active > best) {
      best = active;
      bestX = e.x;
      t.push(15, `active が最大を更新した。best = ${best}（x=${bestX}）。`, {
        intervals: intervals(
          input.map((it, idx) => ({
            start: it.start,
            end: it.end,
            label: `I${idx}`,
            tone: (it.start <= e.x && e.x < it.end ? 'active' : 'muted') as 'active' | 'muted',
          })),
          maxX,
          { label: `最大重なり地点 x=${bestX}`, cursor: bestX },
        ),
      }, { vars: vars(['best', best, 'done'], ['x', bestX, 'done']) });
    }
  }

  t.push(17, `全イベントを処理した。重なりの最大数は ${best}。`, {
    intervals: intervals(
      input.map((it, idx) => ({ start: it.start, end: it.end, label: `I${idx}`, tone: 'done' as const })),
      maxX,
      { label: '完了', cursor: bestX },
    ),
  }, { vars: vars(['答え', best, 'done']) });

  return t.done(String(best));
}

const CODE_TS = `function maxOverlap(intervals: [number, number][]): number {
  const events: [number, number][] = [];
  for (const [s, e] of intervals) {
    events.push([s, 1]);   // 開始
    events.push([e, -1]);  // 終了
  }
  // 同じ座標では終了(-1)を先に処理する
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  let active = 0;
  let best = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active > best) best = active;
  }
  return best;
}`;

const CODE_PY = `def max_overlap(intervals):
    events = []
    for s, e in intervals:
        events.append((s, 1))    # 開始
        events.append((e, -1))   # 終了
    # 同じ座標では終了(-1)を先に処理する
    events.sort(key=lambda x: (x[0], x[1]))

    active = 0
    best = 0
    for _, delta in events:
        active += delta
        if active > best:
            best = active
    return best`;

const CODE_GO = `func maxOverlap(intervals [][2]int) int {
	events := [][2]int{}
	for _, it := range intervals {
		events = append(events, [2]int{it[0], 1})  // 開始
		events = append(events, [2]int{it[1], -1}) // 終了
	}
	// 同じ座標では終了(-1)を先に処理する
	sort.Slice(events, func(i, j int) bool {
		if events[i][0] != events[j][0] {
			return events[i][0] < events[j][0]
		}
		return events[i][1] < events[j][1]
	})

	active := 0
	best := 0
	for _, ev := range events {
		active += ev[1]
		if active > best {
			best = active
		}
	}
	return best
}`;

export const sweepLine: Lesson = {
  id: 'sweep-line',
  plate: 73,
  title: 'スイープラインで重なりの最大数を求める',
  pattern: 'スイープライン — イベント走査',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '開始と終了をイベントにして座標順に走査し、同時に重なっている区間の最大数を求める。',
  tags: ['スイープライン', '区間', 'イベント'],
  problem:
    '会議室の予約が複数ある。同じ時刻に最も多く重なっている予約は何件かを知りたい。\n\n区間の列が与えられる。各区間 [s, e) は s 以上 e 未満の時間を使う（e ちょうどで終わり、同じ時刻に次が始まるなら重ならない）。同時に重なる最大個数を返せ。',
  inputSpec: 'カンマ区切りで「開始-終了」形式の区間を入力する。例: 1-4, 2-5, 7-8',
  outputSpec: '同時に重なる最大個数を整数で返す。',
  constraints: ['1 ≤ 区間数 ≤ 12', '0 ≤ start < end ≤ 30', '区間は [start, end)（終点は含まない）'],
  applicability: [
    '重なりの「最大本数」や「ピーク時刻」を知りたい。',
    '区間を個別に全比較するより、境界だけを見ればよい。',
    '開始/終了イベントに分解できる。',
  ],
  counterexamples: [
    '重なり区間そのものを併合して一覧化したいなら merge-intervals の形が向く。',
    '終点を含む定義 [s, e] だと、同点時のイベント順序（開始を先にするか）が変わる。',
    '区間の更新が動的に大量に入る場合はセグメント木などが必要。',
  ],
  insight:
    '区間の中身を全部見る必要はなく、境界だけで重なり数は変わる。開始で +1、終了で -1 として座標順に足し込めば、各地点の同時利用数が分かる。同点では終了を先に処理すると [s,e) の「接するだけ」を重なりと数えない。',
  pitfalls: [
    '同じ座標で開始を先にすると、接する区間を重なりと誤カウントする（[s,e) の定義の場合）。',
    'イベントをソートし忘れると active の値が意味を持たない。',
    'delta の符号を逆にすると重なり数が壊れる。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(n)', note: 'イベント 2n 個のソートが支配的。走査自体は O(n)。' },
  bruteForce: {
    name: '各時刻ごとに全区間を数える',
    time: 'O(n * R)',
    space: 'O(1)',
    description: '座標範囲 R を 1 ずつ調べて毎回全区間を確認すると、範囲が広いと無駄が大きい。',
  },
  defaultInput: '1-4, 2-5, 7-8',
  presets: [
    { label: '基本', input: '1-4, 2-5, 7-8' },
    { label: '全部重なる', input: '1-5, 2-6, 3-7' },
    { label: '接するだけ', input: '1-2, 2-3, 3-4' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '1-4, 2-5, 7-8', expect: '2' },
    { label: '全部重なる', input: '1-5, 2-6, 3-7', expect: '3' },
    { label: '接するだけ', input: '1-2, 2-3, 3-4', expect: '1' },
    { label: '重ならない', input: '1-2, 3-4, 5-6', expect: '1' },
  ],
  related: ['merge-intervals', 'interval-scheduling'],
};




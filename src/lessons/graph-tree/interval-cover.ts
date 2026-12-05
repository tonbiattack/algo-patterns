import type { Lesson } from '../../engine/lesson';
import { arr, intervals, TraceBuilder, vars } from '../../engine/kit';
import { InputError, parseIntervals } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface CoverInput {
  target: { start: number; end: number };
  clips: { start: number; end: number }[];
}

function parse(raw: string): CoverInput {
  const [targetPart, clipsPart] = raw.split('|');
  if (clipsPart === undefined) {
    throw new InputError('入力は「目標区間 | 候補区間の列」の形式です（例: 0-10 | 0-3, 2-7, 6-10）。');
  }
  const targets = parseIntervals(targetPart);
  if (targets.length !== 1) throw new InputError('目標区間は 1 つだけ指定してください（例: 0-10）。');
  const target = targets[0];
  if (target.start < 0 || target.end > 30) throw new InputError('目標区間の端点は 0 以上 30 以下にしてください。');
  if (target.end <= target.start) throw new InputError('目標区間は start < end にしてください。');

  const clips = clipsPart.trim() === '' ? [] : parseIntervals(clipsPart);
  if (clips.length > 12) throw new InputError('候補区間は 12 個以下にしてください。');
  for (const c of clips) {
    if (c.start < 0 || c.end > 30) throw new InputError('候補区間の端点は 0 以上 30 以下にしてください。');
  }
  return { target, clips };
}

function run(raw: string): Trace {
  const { target, clips } = parse(raw);
  const t = new TraceBuilder();
  const sorted = clips.slice().sort((a, b) => a.start - b.start || b.end - a.end);
  const maxX = Math.max(target.end, ...sorted.map((c) => c.end), 1);

  t.push(4, '候補区間を開始位置でソートする。開始が同じなら長く伸びる方を先に置く。', {
    intervals: intervals(
      [
        { start: target.start, end: target.end, label: 'target', tone: 'active' as const },
        ...sorted.map((c, i) => ({ start: c.start, end: c.end, label: `C${i}`, tone: 'compare' as const })),
      ],
      maxX,
      { label: '目標と候補' },
    ),
  }, { vars: vars(['目標', `${target.start}-${target.end}`], ['候補数', sorted.length]) });

  let covered = target.start;
  let i = 0;
  let count = 0;
  const chosen: { start: number; end: number }[] = [];

  while (covered < target.end) {
    let bestEnd = covered;
    let best: { start: number; end: number } | null = null;
    t.push(10, `今 covered=${covered}。covered 以下から始まる候補のうち、最も右まで伸びるものを探す。`, {
      intervals: intervals(
        [
          { start: target.start, end: target.end, label: 'target', tone: 'muted' as const },
          { start: target.start, end: covered, label: 'covered', tone: 'done' as const },
          ...sorted.map((c, idx) => ({ start: c.start, end: c.end, label: `C${idx}`, tone: (idx === i ? 'active' : 'muted') as 'active' | 'muted' })),
        ],
        maxX,
        { label: '探索', cursor: covered },
      ),
      arrays: [arr(sorted.map((c) => `${c.start}-${c.end}`), { label: '候補', pointers: i < sorted.length ? [{ index: i, label: 'i', tone: 'active' as const }] : [] })],
    }, { vars: vars(['covered', covered], ['count', count]) });

    while (i < sorted.length && sorted[i].start <= covered) {
      const c = sorted[i];
      t.push(13, `候補 C${i}=[${c.start},${c.end}] は covered=${covered} 以下から始まる。end=${c.end} を確認。`, {
        intervals: intervals(
          [
            { start: target.start, end: target.end, label: 'target', tone: 'muted' as const },
            { start: target.start, end: covered, label: 'covered', tone: 'done' as const },
            { start: c.start, end: c.end, label: `C${i}`, tone: 'active' as const },
          ],
          maxX,
          { label: '候補を確認', cursor: covered },
        ),
      }, { vars: vars(['候補', `${c.start}-${c.end}`], ['bestEnd', bestEnd]) });
      if (c.end > bestEnd) {
        bestEnd = c.end;
        best = c;
        t.push(15, `より右に伸びるので best を [${c.start},${c.end}] に更新。bestEnd=${bestEnd}。`, {
          intervals: intervals(
            [
              { start: target.start, end: target.end, label: 'target', tone: 'muted' as const },
              { start: target.start, end: covered, label: 'covered', tone: 'done' as const },
              { start: c.start, end: c.end, label: 'best', tone: 'compare' as const },
            ],
            maxX,
            { label: 'best 更新' },
          ),
        }, { vars: vars(['bestEnd', bestEnd, 'active']) });
      }
      i++;
    }

    if (best === null || bestEnd === covered) {
      t.push(18, `covered=${covered} から先を伸ばせる候補がない。目標を覆えないので -1。`, {
        intervals: intervals(
          [
            { start: target.start, end: target.end, label: 'target', tone: 'warn' as const },
            { start: target.start, end: covered, label: 'covered', tone: 'done' as const },
          ],
          maxX,
          { label: '失敗', cursor: covered },
        ),
      }, { vars: vars(['答え', -1, 'warn']) });
      return t.done('-1');
    }

    chosen.push(best);
    covered = bestEnd;
    count++;
    t.push(19, `best=[${best.start},${best.end}] を採用。covered を ${covered} に進める（${count} 本目）。`, {
      intervals: intervals(
        [
          { start: target.start, end: target.end, label: 'target', tone: 'muted' as const },
          ...chosen.map((c, idx) => ({ start: c.start, end: c.end, label: `pick${idx + 1}`, tone: 'done' as const })),
        ],
        maxX,
        { label: '採用済み', cursor: Math.min(covered, target.end) },
      ),
    }, { vars: vars(['採用', `${best.start}-${best.end}`, 'done'], ['covered', covered], ['count', count, 'active']) });
  }

  t.push(19, `covered が目標終点 ${target.end} に到達した。必要な本数は ${count}。`, {
    intervals: intervals(
      [
        { start: target.start, end: target.end, label: 'target', tone: 'compare' as const },
        ...chosen.map((c, idx) => ({ start: c.start, end: c.end, label: `pick${idx + 1}`, tone: 'done' as const })),
      ],
      maxX,
      { label: '完了' },
    ),
  }, { vars: vars(['答え', count, 'done']) });

  return t.done(String(count));
}

const CODE_TS = `function minIntervalCover(target: [number, number], clips: [number, number][]): number {
  const [start, end] = target;
  clips.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let covered = start;
  let i = 0;
  let count = 0;

  while (covered < end) {
    let bestEnd = covered;
    while (i < clips.length && clips[i][0] <= covered) {
      if (clips[i][1] > bestEnd) bestEnd = clips[i][1];
      i++;
    }
    if (bestEnd === covered) return -1; // 伸ばせない
    covered = bestEnd;
    count++;
  }
  return count;
}`;

const CODE_PY = `def min_interval_cover(target, clips):
    start, end = target
    clips.sort(key=lambda x: (x[0], -x[1]))
    covered = start
    i = 0
    count = 0

    while covered < end:
        best_end = covered
        while i < len(clips) and clips[i][0] <= covered:
            if clips[i][1] > best_end:
                best_end = clips[i][1]
            i += 1
        if best_end == covered:
            return -1  # 伸ばせない
        covered = best_end
        count += 1
    return count`;

const CODE_GO = `func minIntervalCover(target [2]int, clips [][2]int) int {
	start, end := target[0], target[1]
	sort.Slice(clips, func(i, j int) bool {
		if clips[i][0] != clips[j][0] {
			return clips[i][0] < clips[j][0]
		}
		return clips[i][1] > clips[j][1]
	})

	covered := start
	i := 0
	count := 0
	for covered < end {
		bestEnd := covered
		for i < len(clips) && clips[i][0] <= covered {
			if clips[i][1] > bestEnd {
				bestEnd = clips[i][1]
			}
			i++
		}
		if bestEnd == covered {
			return -1 // 伸ばせない
		}
		covered = bestEnd
		count++
	}
	return count
}`;

export const intervalCover: Lesson = {
  id: 'interval-cover',
  plate: 74,
  title: '区間被覆（最小本数）',
  pattern: '貪欲法 — 区間被覆',
  category: 'graph-tree',
  difficulty: 'intermediate',
  summary: '目標区間を覆うため、今の到達点から始められる候補の中で最も右へ伸びるものを貪欲に選ぶ。',
  tags: ['区間', '貪欲法', 'スイープ'],
  problem:
    '長さ L の通路をいくつかの照明で照らしたい。各照明は [s, e] の範囲を照らす。通路 [0, L] をすべて覆うために必要な照明の最小本数を求めよ。覆えないなら -1 を返せ。\n\n入力は「目標区間 | 候補区間の列」。例: 0-10 | 0-3, 2-7, 6-10',
  inputSpec: '「目標区間 | 候補区間の列」の形式。候補はカンマ区切りの start-end。例: 0-10 | 0-3, 2-7, 6-10',
  outputSpec: '目標を覆う最小本数。覆えなければ -1。',
  constraints: ['0 ≤ start < end ≤ 30', '候補は 0〜12 個', '候補の端点は 0 以上 30 以下'],
  applicability: [
    '区間 [L, R] を他の区間の和集合で覆いたい。',
    '候補は固定で、何本選ぶか（本数）を最小化したい。',
    '今の到達点から届く候補のうち最も先へ伸びるものを選ぶ貪欲が効く。',
  ],
  counterexamples: [
    '候補にコストがあり最小コスト被覆を求めたいなら、単純な貪欲では足りず DP が要ることがある。',
    '目標が離散点の集合なら「集合被覆」になり一般には難しい。',
    '区間を重ねずに詰める問題（スケジューリング）とは目的が逆。',
  ],
  insight:
    'covered まで覆えた状態で、covered 以下から始まる候補だけが隙間なくつながる。その中で最も右に伸びる候補を選ばないと、残り区間が狭くならず得をしない。これを繰り返せば最小本数になる。',
  pitfalls: [
    '「開始が早いもの」を選ぶと短い区間を掴んで失敗する。伸びる長さ（end）で選ぶ。',
    'covered を超えて隙間がある候補は使えない。start <= covered の条件を守る。',
    'どの候補でも covered を伸ばせないときは無限ループせず -1 を返す。',
  ],
  complexity: { time: 'O(n log n)', space: 'O(1)（ソート除く）', note: 'ソート後は各候補を高々 1 回見る。' },
  bruteForce: {
    name: '候補の部分集合を全探索',
    time: 'O(2^n * n)',
    space: 'O(n)',
    description: 'すべての選び方を試して覆える最小本数を探す。候補数が増えると爆発する。',
  },
  defaultInput: '0-10 | 0-3, 2-7, 6-10, 7-11',
  presets: [
    { label: '基本', input: '0-10 | 0-3, 2-7, 6-10, 7-11' },
    { label: '覆えない', input: '0-10 | 0-3, 4-7, 8-10' },
    { label: '1 本で十分', input: '0-5 | 0-5, 1-2' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: '0-10 | 0-3, 2-7, 6-10, 7-11', expect: '3' },
    { label: '覆えない', input: '0-10 | 0-3, 4-7, 8-10', expect: '-1' },
    { label: '1 本で十分', input: '0-5 | 0-5, 1-2', expect: '1' },
    { label: 'ぴったり継ぎ', input: '0-6 | 0-2, 2-4, 4-6', expect: '3' },
  ],
  related: ['sweep-line', 'merge-intervals'],
};




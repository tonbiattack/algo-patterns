import type { Lesson } from '../../engine/lesson';
import { arr, queue, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

interface Input {
  tasks: string[];
  n: number;
}

function parse(raw: string): Input {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) throw new InputError('入力が空です。');
  let taskPart = normalized;
  let nPart = '';
  if (normalized.includes('|')) {
    const parts = normalized.split('|').map((s) => s.trim());
    if (parts.length !== 2) throw new InputError('「タスク列 | n」の形式にしてください。');
    [taskPart, nPart] = parts;
  } else {
    const lines = normalized.split('\n').map((s) => s.trim()).filter(Boolean);
    if (lines.length >= 2 && /^n\s*=\s*\d+$/i.test(lines[lines.length - 1])) {
      nPart = lines[lines.length - 1].split('=')[1];
      taskPart = lines.slice(0, -1).join(' ');
    } else {
      const m = normalized.match(/^(.*)\s+(\d+)$/s);
      if (!m) throw new InputError('「A,A,A,B,B,B | 2」の形式にしてください。');
      taskPart = m[1];
      nPart = m[2];
    }
  }
  const n = Number(nPart.trim().replace(/^n\s*=\s*/i, ''));
  if (!Number.isInteger(n) || n < 0 || n > 10) throw new InputError('n は 0〜10 の整数にしてください。');
  const tasks = taskPart.split(/[\s,]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
  if (tasks.length === 0) throw new InputError('タスクが空です。');
  if (tasks.length > 20) throw new InputError('タスクは 20 個以下にしてください。');
  for (const t of tasks) {
    if (!/^[A-Z]$/.test(t)) throw new InputError(`タスクは英大文字1文字にしてください: "${t}"`);
  }
  return { tasks, n };
}

function pushMax(h: number[], v: number): void {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (h[p] >= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
function popMax(h: number[]): number {
  const top = h[0];
  const last = h.pop()!;
  if (h.length > 0) {
    h[0] = last;
    let i = 0;
    for (;;) {
      let s = i;
      const l = i * 2 + 1;
      const r = l + 1;
      if (l < h.length && h[l] > h[s]) s = l;
      if (r < h.length && h[r] > h[s]) s = r;
      if (s === i) break;
      [h[i], h[s]] = [h[s], h[i]];
      i = s;
    }
  }
  return top;
}

function run(raw: string): Trace {
  const { tasks, n } = parse(raw);
  const t = new TraceBuilder();

  const freq = new Map<string, number>();
  for (const task of tasks) freq.set(task, (freq.get(task) ?? 0) + 1);
  const maxHeap: number[] = [];
  for (const count of freq.values()) pushMax(maxHeap, count);
  const cooldown: Array<{ count: number; readyAt: number }> = [];

  const frame = () => ({
    arrays: [
      arr(tasks, { label: 'tasks' }),
      arr([...maxHeap].sort((a, b) => b - a), { label: '残り回数（最大ヒープ中身）' }),
    ],
    lists: [queue(cooldown.map((c) => `${c.count}@t=${c.readyAt}`), { label: 'クールダウン待ち (count@readyAt)' })],
  });

  t.push(3, `各タスクの頻度を数え、残り回数を最大ヒープに入れる。n=${n}（同じタスクは ${n} 間隔空ける）。`, frame(), {
    vars: vars(['n', n], ['種類数', freq.size], ['総タスク', tasks.length]),
  });

  let time = 0;
  let steps = 0;
  while ((maxHeap.length > 0 || cooldown.length > 0) && steps < 60) {
    time++;
    steps++;

    // release ready
    for (let i = cooldown.length - 1; i >= 0; i--) {
      if (cooldown[i].readyAt === time) {
        const item = cooldown.splice(i, 1)[0];
        pushMax(maxHeap, item.count);
      }
    }

    if (maxHeap.length > 0) {
      const count = popMax(maxHeap);
      const remain = count - 1;
      if (remain > 0) {
        cooldown.push({ count: remain, readyAt: time + n + 1 });
        t.push(11, `t=${time}: 最も残り回数が多いタスク（残り ${count}）を実行。残り ${remain} は t=${time + n + 1} まで待機。`, frame(), {
          vars: vars(['time', time, 'active'], ['実行した残り回数', count], ['次に可能', time + n + 1]),
        });
      } else {
        t.push(11, `t=${time}: 残り回数 ${count} のタスクを実行して完了（この種類はもう無い）。`, frame(), {
          vars: vars(['time', time, 'active'], ['実行した残り回数', count], ['状態', '完了', 'done']),
        });
      }
    } else {
      t.push(14, `t=${time}: 実行できるタスクがないので idle。クールダウン待ち。`, frame(), {
        vars: vars(['time', time, 'warn'], ['状態', 'idle', 'warn']),
      });
    }
  }

  t.push(18, `全タスク完了。かかった時間は ${time}。`, frame(), {
    vars: vars(['答え', time, 'done']),
  });
  return t.done(String(time));
}

const CODE_TS = `function leastInterval(tasks: string[], n: number): number {
  // 頻度を数える
  const freq = new Map<string, number>();
  for (const t of tasks) freq.set(t, (freq.get(t) ?? 0) + 1);

  // 最大ヒープ（残り回数）
  const maxHeap: number[] = [];
  for (const c of freq.values()) push(maxHeap, c);

  // クールダウン待ち: [残り回数, 解放時刻]
  const cooldown: Array<[number, number]> = [];
  let time = 0;

  while (maxHeap.length > 0 || cooldown.length > 0) {
    time++;
    // 解放時刻になったものをヒープに戻す
    while (cooldown.length > 0 && cooldown[0][1] === time) {
      push(maxHeap, cooldown.shift()![0]);
    }
    if (maxHeap.length > 0) {
      const count = pop(maxHeap) - 1; // 1回実行
      if (count > 0) cooldown.push([count, time + n + 1]);
      // readyAt 順に保つ
      cooldown.sort((a, b) => a[1] - b[1]);
    }
    // else: idle
  }
  return time;
}

function push(h: number[], v: number) {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (h[p] >= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}
function pop(h: number[]): number {
  const top = h[0];
  const last = h.pop()!;
  if (h.length > 0) {
    h[0] = last;
    let i = 0;
    for (;;) {
      const l = i * 2 + 1;
      const r = l + 1;
      let best = i;
      if (l < h.length && h[l] > h[best]) best = l;
      if (r < h.length && h[r] > h[best]) best = r;
      if (best === i) break;
      [h[best], h[i]] = [h[i], h[best]];
      i = best;
    }
  }
  return top;
}`;

const CODE_PY = `import heapq
from collections import Counter, deque

def least_interval(tasks, n):
    # 頻度を数える
    freq = Counter(tasks)
    # 最大ヒープ（残り回数）: Python は最小ヒープなので負値
    max_heap = [-c for c in freq.values()]
    heapq.heapify(max_heap)
    # クールダウン待ち: (解放時刻, 残り回数の負値)
    cooldown = deque()
    time = 0

    while max_heap or cooldown:
        time += 1
        # 解放時刻になったものをヒープに戻す
        if cooldown and cooldown[0][0] == time:
            _, count = cooldown.popleft()
            heapq.heappush(max_heap, count)
        if max_heap:
            count = heapq.heappop(max_heap) + 1  # 1回実行（負値なので+1）
            if count != 0:
                cooldown.append((time + n + 1, count))
        # else: idle
    return time`;

const CODE_GO = `func leastInterval(tasks []string, n int) int {
	freq := map[string]int{}
	maxFreq := 0
	for _, task := range tasks {
		freq[task]++
		if freq[task] > maxFreq {
			maxFreq = freq[task]
		}
	}
	numMax := 0
	for _, count := range freq {
		if count == maxFreq {
			numMax++
		}
	}
	idle := (maxFreq-1)*(n+1) + numMax
	if idle > len(tasks) {
		return idle
	}
	return len(tasks)
}`;

export const taskScheduler: Lesson = {
  id: 'task-scheduler',
  plate: 147,
  title: 'Task Scheduler',
  pattern: '頻度と空き時間',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: '同じタスク間に n のクールダウンが必要。残り回数が多いタスクを優先し、待ちはキューで管理する。',
  tags: ['ヒープ', 'グリーディ', 'キュー', 'スケジューリング'],
  problem:
    'タスクの配列 tasks（各要素は A-Z）とクールダウン n が与えられる。同じ種類のタスクは間に n 個の別タスクまたは idle を挟む必要がある。全タスク完了に必要な最小時間を返せ。',
  inputSpec: '「A,A,A,B,B,B | n」の形式。例: A,A,A,B,B,B | 2',
  outputSpec: '最小時間（整数）。',
  constraints: ['1 ≤ tasks.length ≤ 20（教材例）', '0 ≤ n ≤ 10', 'タスクは英大文字 A-Z'],
  applicability: [
    '同種作業の間隔制約があるスケジューリング。',
    '残り回数が多いものを優先すると idle が減る（グリーディ）。',
    'ヒープで最大頻度、キューでクールダウン管理。',
  ],
  counterexamples: [
    'n = 0 ならクールダウン不要で答えは tasks.length。',
    'タスク種類が多く n が小さいと idle が発生しないことがある。',
  ],
  insight:
    '最も残り回数が多いタスクを優先して実行すると、同じタスクの衝突による idle を最小化しやすい。実行したタスクは残り回数を減らし、time+n+1 までクールダウン待ちに入れる。待ちが解けたらヒープに戻す。',
  pitfalls: [
    'クールダウンは「同じタスク間に n 個挟む」なので次に実行可能なのは time+n+1。',
    'ヒープが空でもクールダウン待ちがあれば idle が必要。',
    '頻度だけの数式解もあるが、シミュレーションは挙動が分かりやすい。',
  ],
  complexity: { time: 'O(T log U)', space: 'O(U)', note: 'T は総時間、U はタスク種類数。' },
  bruteForce: {
    name: '全並べ替え探索',
    time: '指数時間',
    space: 'O(T)',
    description: '有効なスケジュールを全探索すると爆発する。頻度グリーディで十分。',
  },
  defaultInput: 'A,A,A,B,B,B | 2',
  presets: [
    { label: '基本', input: 'A,A,A,B,B,B | 2' },
    { label: 'idle なし', input: 'A,A,B,B,C,C | 1' },
    { label: 'n=0', input: 'A,B,C,A,B | 0' },
  ],
  code: { ts: CODE_TS, python: CODE_PY, go: CODE_GO },
  run,
  cases: [
    { label: '基本', input: 'A,A,A,B,B,B | 2', expect: '8' },
    { label: 'idle なし', input: 'A,A,B,B,C,C | 1', expect: '6' },
    { label: 'n=0', input: 'A,B,C,A,B | 0', expect: '5' },
    { label: '1種類', input: 'A,A,A | 2', expect: '7' },
  ],
  related: ['top-k-frequent', 'kth-largest-element-in-a-stream'],
};
